import { auth } from "@/lib/auth/server"
import { bridgeCookies, localHost } from "@/lib/auth/local-http"

type Context = { params: Promise<{ path: string[] }> }
const handlers = auth.handler()

function handle(method: keyof typeof handlers) {
  return async (request: Request, context: Context) => {
    const response = await handlers[method](request, context)
    return localHost(request) ? bridgeCookies(response) : response
  }
}

export const GET = handle("GET")
export const POST = handle("POST")
export const PUT = handle("PUT")
export const PATCH = handle("PATCH")
export const DELETE = handle("DELETE")
