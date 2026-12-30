// This opt-in integration check creates one disposable user on the linked
// branch. Run only on a project with registration emails disabled.
import { strict as assert } from "node:assert"
import { randomUUID, randomBytes } from "node:crypto"
import { execFileSync } from "node:child_process"
import pg from "pg"

if (process.env.HIGHROAD_TEST_ACCOUNT !== "temporary")
  throw Error("Set HIGHROAD_TEST_ACCOUNT=temporary to run this live check")
const origin =
  process.env.HIGHROAD_DEV === "1"
    ? "http://127.0.0.1:3000"
    : "http://127.0.0.1:32716"
const email = "highroad-check-" + randomUUID() + "@example.com"
const password = randomBytes(24).toString("base64url")
const jar = new Map()
async function call(method, path, body, status = 200) {
  const response = await fetch(origin + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      Origin: origin,
      Cookie: [...jar].map(([key, v]) => key + "=" + v).join("; "),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await response.json().catch(() => null)
  if (response.status !== status)
    throw Error(
      method +
        " " +
        path +
        " expected " +
        status +
        " got " +
        response.status +
        " " +
        (data?.code || data?.error?.code || "")
    )
  for (const raw of response.headers.getSetCookie()) {
    const pair = raw.split(";")[0]
    const key = pair.slice(0, pair.indexOf("=")),
      value = pair.slice(pair.indexOf("=") + 1)
    if (!value || raw.toLowerCase().includes("max-age=0")) jar.delete(key)
    else jar.set(key, value)
  }
  console.log(method, path, response.status)
  return data
}
const url = new URL(process.env.DATABASE_URL)
url.searchParams.set("sslmode", "verify-full")
const db = new pg.Client({
  connectionString: url.href,
  connectionTimeoutMillis: 15000,
})
const api = "/api/progress"
const session = "/api/auth/get-session"
let id
try {
  await db.connect()
  await call("GET", api, undefined, 401)
  await call("PUT", api, {}, 401)
  const created = await call("POST", "/api/auth/sign-up/email", {
    email,
    password,
    name: "Temporary integration check",
  })
  assert.ok(created.user?.email === email)
  id = created.user.id
  assert.ok((await call("GET", session)).user.id === id)
  const first = await call("GET", api)
  assert.ok(first.account.id === id && first.progress === null)
  const order = [
    "Strength",
    "Yoga",
    "Strength",
    "Yoga",
    "Strength",
    "Yoga",
    "Books",
  ]
  const progress = {
    level: { Strength: 3, Yoga: 0, Books: 0 },
    strengthMode: "Kettlebell",
    maxTests: [
      {
        level: 2,
        exercise: "Pull-ups",
        date: "2026-12-27",
        reps: 7,
        practice: false,
      },
    ],
    read: [],
    schedule: order,
    finished: false,
    weeks: {
      "2026-12-28": {
        order,
        entries: {
          4: {
            done: true,
            level: 3,
            mode: "Dumbbell",
            note: "",
            checked: [0, 1, 2, 3],
          },
        },
      },
    },
  }
  const save = { account: id, revision: 0, progress }
  await call("PUT", api, { ...save, account: randomUUID() }, 403)
  await call("PUT", api, { ...save, progress: {} }, 400)
  const row = await call("PUT", api, save)
  assert.equal(row.revision, 1)
  await call("PUT", api, save, 409)
  progress.weeks["2026-12-28"].entries[0] = {
    done: false,
    level: 3,
    mode: "Kettlebell",
    bellVersion: 2,
    training: {
      Kettlebell: {
        updated: Date.now(),
        restUntil: Date.now() + 90000,
        active: "kpress",
        sets: { kpress: [{ side: "Right", reps: 5, kg: 12.5 }] },
      },
    },
    otherChecks: { Dumbbell: [1] },
    checked: [],
    note: "",
  }
  assert.equal((await call("PUT", api, { ...save, revision: 1 })).revision, 2)
  const result = await db.query(
    "SELECT revision,progress FROM public.highroad_progress WHERE user_id=$1",
    [id]
  )
  assert.equal(result.rows[0].revision, 2)
  assert.deepEqual(result.rows[0].progress, progress)
  console.log("Postgres revision 2 verified against the API payload")
  await call("POST", "/api/auth/sign-out", {})
  await call("GET", api, undefined, 401)
  jar.clear()
  await call("POST", "/api/auth/sign-in/email", { email, password })
  assert.ok((await call("GET", session)).user.id === id)
  assert.deepEqual((await call("GET", api)).progress, progress)
  console.log(
    "PASS restored program, MAX record, completed session, sets, rest deadline and per-mode checks after fresh sign-in"
  )
  await call("POST", "/api/auth/sign-out", {})
} catch (e) {
  console.error(e.name, e.code ?? "", e.message.slice(0, 125))
  process.exitCode = 1
} finally {
  try {
    if (id) {
      const result = await db.query(
        'SELECT id FROM neon_auth."user" WHERE email=$1 AND id=$2',
        [email, id]
      )
      if (result.rowCount === 1) {
        execFileSync(
          "neon",
          [
            "neon-auth",
            "user",
            "delete",
            id,
            "--branch",
            process.env.NEON_BRANCH,
          ],
          { stdio: "pipe", timeout: 20000 }
        )
        assert.equal(
          (
            await db.query(
              "SELECT 1 FROM public.highroad_progress WHERE user_id=$1",
              [id]
            )
          ).rowCount,
          0
        )
        console.log(
          "Temporary test account removed and progress cleanup verified"
        )
      }
    }
  } catch (e) {
    console.error(
      "Cleanup needs attention for temporary test ID",
      id,
      e.code ?? e.status
    )
    process.exitCode = 1
  }
  await db.end()
}
