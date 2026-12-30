// Neon Auth only issues `__Secure-` cookies and only trusts localhost or a
// registered domain. Over plain http on your own machine or Wi-Fi, Safari drops
// those cookies and Neon rejects the origin. These helpers bridge that case.
// Any https request, or any public host, passes through untouched.
const secure = "__Secure-neon-auth."
const local = "http-neon-auth."

export function privateHost(host: string) {
  const name = host.replace(/:\d+$/, "")
  return (
    name === "localhost" ||
    name === "[::1]" ||
    /^[a-z0-9-]+\.local$/i.test(name) ||
    /^(127|10)\.\d+\.\d+\.\d+$/.test(name) ||
    /^192\.168\.\d+\.\d+$/.test(name) ||
    /^172\.(1[6-9]|2\d|3[01])\.\d+\.\d+$/.test(name)
  )
}

// The host when a request arrived over plain http on a private network.
export function localHost(request: Request) {
  const host = request.headers.get("host")
  const protocol =
    request.headers.get("x-forwarded-proto") ??
    new URL(request.url).protocol.slice(0, -1)
  return host && protocol === "http" && privateHost(host) ? host : null
}

export function localRequestHeaders(source: Headers, host: string) {
  const headers = new Headers(source)
  const jar = new Map<string, string>()
  const pairs = (source.get("cookie") ?? "").split(/;\s*/).filter(Boolean)
  // A bridged cookie wins over a leftover secure one.
  for (const bridged of [false, true]) {
    for (const pair of pairs) {
      const at = pair.indexOf("=")
      const name = pair.slice(0, at)
      if (name.startsWith(local) !== bridged) continue
      jar.set(
        bridged ? secure + name.slice(local.length) : name,
        pair.slice(at + 1)
      )
    }
  }
  if (jar.size)
    headers.set("cookie", [...jar].map((pair) => pair.join("=")).join("; "))
  // Only a same-origin request is vouched for. Others keep their own origin
  // and Neon rejects them.
  if (source.get("origin") === "http://" + host)
    headers.set("origin", "http://localhost:3000")
  return headers
}

export function bridgeCookies(response: Response) {
  const copies = response.headers
    .getSetCookie()
    .filter((cookie) => cookie.startsWith(secure))
    .map(
      (cookie) =>
        local + cookie.slice(secure.length).replace(/;\s*Secure(?=;|$)/i, "")
    )
  if (!copies.length) return response
  const headers = new Headers(response.headers)
  for (const cookie of copies) headers.append("set-cookie", cookie)
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}
