import { Pool } from "pg"

const globalDB = globalThis as typeof globalThis & { highroadPool?: Pool }
function connect() {
  const url = new URL(process.env.DATABASE_URL!)
  url.searchParams.set("sslmode", "verify-full")
  const pool = new Pool({
    connectionString: url.href,
    max: 5,
    connectionTimeoutMillis: 12000,
    idleTimeoutMillis: 15000,
    allowExitOnIdle: true,
  })
  pool.on("error", (e) =>
    console.error("Postgres idle connection error", e.name)
  )
  return pool
}
export function db() {
  return (globalDB.highroadPool ??= connect())
}
