import { NextResponse, type NextRequest } from "next/server"
import { localHost, localRequestHeaders } from "@/lib/auth/local-http"

export function proxy(request: NextRequest) {
  const host = localHost(request)
  if (!host) return NextResponse.next()
  const headers = localRequestHeaders(request.headers, host)
  // The progress route checks the browser's real origin itself.
  if (!request.nextUrl.pathname.startsWith("/api/auth/")) {
    const origin = request.headers.get("origin")
    if (origin) headers.set("origin", origin)
  }
  return NextResponse.next({ request: { headers } })
}

export const config = { matcher: "/api/:path*" }
