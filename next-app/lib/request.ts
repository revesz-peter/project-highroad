export const json = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  })

// Refuses a change that didn't come from this site's own pages.
export function refusal(request: Request) {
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
  return null
}
