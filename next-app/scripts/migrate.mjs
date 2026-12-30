import pg from "pg"
import { readFile } from "node:fs/promises"

const url = new URL(process.env.DATABASE_URL_UNPOOLED)
if (url.hostname.includes("-pooler."))
  throw Error("Use a direct connection for migrations")
url.searchParams.set("sslmode", "verify-full")
const db = new pg.Client({
  connectionString: url.href,
  connectionTimeoutMillis: 15000,
})
try {
  await db.connect()
  await db.query(
    await readFile(
      new URL("../migrations/001_progress.sql", import.meta.url),
      "utf8"
    )
  )
  const { rows } = await db.query(
    "SELECT user_id,progress,revision,updated_at FROM public.highroad_progress LIMIT 0"
  )
  console.log(
    "Migration 001 verified · highroad_progress ready",
    rows.length === 0
  )
} catch (error) {
  console.error("Migration failed", error.code, error.message.slice(0, 160))
  process.exitCode = 1
} finally {
  await db.end()
}
