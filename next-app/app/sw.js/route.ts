import { readdirSync } from "node:fs"
import { join, relative } from "node:path"

// Written once per build, so every release brings its own copy of the app.
export const dynamic = "force-static"

const root = join(process.cwd(), "public")
const pictures = readdirSync(root, { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && /\.(webp|avif|png)$/.test(f.name))
  .map((f) => "/" + relative(root, join(f.parentPath, f.name)))

const script = (version: string) => `// Opens Highroad without a connection.
const name = "highroad-${version}"
const pictures = ${JSON.stringify(pictures)}

// The page and everything it can open. All or nothing, so the page kept here
// never asks for a file that isn't.
async function keepApp(cache) {
  const page = await fetch("/", { cache: "no-store" })
  if (!page.ok || page.redirected) throw Error("No page to keep")
  const found = new Set()
  async function follow(text) {
    // Parts loaded on demand are named inside the scripts, without the folder.
    const names = text.match(/static\\/(?:chunks|media)\\/[\\w~.-]+\\.(?:js|css)(?:\\?[\\w=&.-]+)?/g)
    const fresh = [...new Set(names)].filter((n) => !found.has(n))
    fresh.forEach((n) => found.add(n))
    await Promise.all(fresh.map(async (n) => {
      const file = "/_next/" + n
      const got = await fetch(file)
      if (!got.ok) throw Error(file)
      const inside = await got.clone().text()
      await cache.put(file, got)
      if (n.includes(".js")) return follow(inside)
      // Latin letters and signs. Other alphabets load when they are needed.
      const fonts = inside.match(/[\\w./-]+-(?:latin|extra)[\\w~.-]*\\.woff2/g) ?? []
      const base = new URL(file, location.origin)
      await cache.addAll([...new Set(fonts.map((f) => new URL(f, base).href))])
    }))
  }
  await follow(await page.clone().text())
  await cache.put("/", page)
}
// A picture never changes under the same name, so an older copy is reused.
async function keepPictures(cache) {
  for (const file of pictures) {
    try {
      const old = await caches.match(file)
      if (old) await cache.put(file, old)
      else await cache.add(file)
    } catch {}
  }
}
self.addEventListener("install", (event) => {
  self.skipWaiting()
  event.waitUntil(caches.open(name).then(keepApp))
})
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      await self.clients.claim()
      const cache = await caches.open(name)
      await keepPictures(cache)
      for (const key of await caches.keys())
        if (key.startsWith("highroad-") && key !== name) await caches.delete(key)
    })()
  )
})
async function page(request) {
  const kept = async () => (await caches.open(name)).match("/")
  // A weak signal is worse than none: after three seconds the kept page opens.
  const late = new Promise((done) => setTimeout(done, 3000)).then(kept)
  const live = fetch(request)
  live.catch(() => {})
  try {
    return (await Promise.race([live, late])) ?? (await live)
  } catch (error) {
    const copy = await kept()
    if (copy) return copy
    throw error
  }
}
async function file(request) {
  const kept = await caches.match(request)
  if (kept) return kept
  const got = await fetch(request)
  if (got.status === 200) {
    const copy = got.clone()
    caches.open(name).then((cache) => cache.put(request, copy)).catch(() => {})
  }
  return got
}
self.addEventListener("fetch", (event) => {
  const { request } = event
  const url = new URL(request.url)
  // Accounts and progress always go to the server.
  if (request.method !== "GET" || url.origin !== location.origin) return
  if (request.mode === "navigate") {
    if (url.pathname === "/") event.respondWith(page(request))
  } else if (url.pathname.startsWith("/_next/static/") || pictures.includes(url.pathname))
    event.respondWith(file(request))
})
`

export function GET() {
  return new Response(script(Date.now().toString(36)), {
    headers: {
      "Content-Type": "text/javascript; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  })
}
