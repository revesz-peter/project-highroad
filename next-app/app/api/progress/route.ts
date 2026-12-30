import { auth } from "@/lib/auth/server"
import { db } from "@/lib/db"
import { updateSchema } from "@/lib/progress-schema"

const json = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  })
async function user() {
  const { data, error } = await auth.getSession()
  if (error && error.status !== 401) throw Error("Session unavailable")
  return data?.user
}
export async function GET() {
  try {
    const account = await user()
    if (!account) return json({ error: "Sign in required" }, 401)
    const {
      rows: [row],
    } = await db().query(
      "SELECT progress,revision FROM public.highroad_progress WHERE user_id=$1",
      [account.id]
    )
    return json({
      account: {
        id: account.id,
        email: account.email,
        name: account.name || account.email.split("@")[0],
      },
      progress: row?.progress ?? null,
      revision: row?.revision ?? 0,
    })
  } catch {
    return json({ error: "Could not load your account" }, 503)
  }
}
export async function PUT(request: Request) {
  // Next normalizes loopback IPs to localhost in request.url. Compare the
  // browser origin to the actual HTTP Host, including its non-default port.
  const origin = request.headers.get("origin")
  const host = request.headers.get("host")
  const protocol =
    request.headers.get("x-forwarded-proto") ??
    new URL(request.url).protocol.slice(0, -1)
  if (!host || !origin || origin !== protocol + "://" + host)
    return json({ error: "Invalid origin" }, 403)
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
    return json({ error: "Expected JSON" }, 415)
  if (Number(request.headers.get("content-length")) > 2_000_000)
    return json({ error: "Save too large" }, 413)
  try {
    const account = await user()
    if (!account) return json({ error: "Sign in required" }, 401)
    const body = await request.text()
    if (body.length > 2_000_000) return json({ error: "Save too large" }, 413)
    const parsed = updateSchema.safeParse(JSON.parse(body))
    if (!parsed.success) return json({ error: "Invalid progress" }, 400)
    const { account: expected, revision, progress } = parsed.data
    // Derive the owner from the server session. The client ID only detects a tab that switched accounts.
    if (expected !== account.id) return json({ error: "Account changed" }, 403)
    const result =
      revision === 0
        ? await db().query(
            "INSERT INTO public.highroad_progress (user_id,progress) VALUES ($1,$2) ON CONFLICT DO NOTHING RETURNING revision",
            [account.id, progress]
          )
        : await db().query(
            "UPDATE public.highroad_progress SET progress=$2,revision=revision+1,updated_at=now() WHERE user_id=$1 AND revision=$3 RETURNING revision",
            [account.id, progress, revision]
          )
    if (!result.rowCount)
      return json({ error: "Another device saved changes" }, 409)
    return json({ revision: result.rows[0].revision })
  } catch (e) {
    if (e instanceof SyntaxError) return json({ error: "Invalid JSON" }, 400)
    return json({ error: "Could not save your progress" }, 503)
  }
}
