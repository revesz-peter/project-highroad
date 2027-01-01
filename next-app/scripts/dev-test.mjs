// Runs the app on the separate test database. These values win over .env.local.
import { spawn } from "node:child_process"

process.loadEnvFile(new URL("../.env.test.local", import.meta.url))
if (process.env.NEON_BRANCH !== "test")
  throw Error("Expected the Neon branch named test in .env.test.local")
console.log("Using the test database")
spawn("next", ["dev", ...process.argv.slice(2)], { stdio: "inherit" }).on(
  "exit",
  (code) => process.exit(code ?? 0)
)
