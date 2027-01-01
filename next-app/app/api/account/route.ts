import { z } from "zod"
import { auth } from "@/lib/auth/server"
import { localHost } from "@/lib/auth/local-http"
import { db } from "@/lib/db"
import { json, refusal } from "@/lib/request"

const body = z.strictObject({ password: z.string().min(1).max(128) })

// Neon Auth has no endpoint for this, so the account is removed here. Its
// sessions, password and progress go with it through ON DELETE CASCADE.
export async function DELETE(request: Request) {
  const refused = refusal(request)
  if (refused) return refused
  try {
    const { data, error } = await auth.getSession({
      query: { disableCookieCache: "true" },
    })
    if (error && error.status !== 401) throw Error("Session unavailable")
    const user = data?.user
    if (!user) return json({ error: "Sign in required" }, 401)
    const parsed = body.safeParse(await request.json().catch(() => null))
    if (!parsed.success) return json({ code: "INVALID_PASSWORD" }, 400)
    // An open phone isn't enough: the password has to be right.
    const check = await fetch(
      process.env.NEON_AUTH_BASE_URL + "/sign-in/email",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: localHost(request)
            ? "http://localhost:3000"
            : request.headers.get("origin")!,
        },
        body: JSON.stringify({
          email: user.email,
          password: parsed.data.password,
        }),
        signal: AbortSignal.timeout(12000),
      }
    )
    if (check.status === 401) return json({ code: "INVALID_PASSWORD" }, 400)
    if (check.status === 429) return json({ code: "TOO_MANY_ATTEMPTS" }, 429)
    if (!check.ok) throw Error("Password check unavailable")
    const { rowCount } = await db().query(
      'DELETE FROM neon_auth."user" WHERE id=$1',
      [user.id]
    )
    if (!rowCount) throw Error("Account not found")
    return json({ deleted: true })
  } catch {
    return json({ error: "Could not delete your account" }, 503)
  }
}
