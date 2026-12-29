import { NextResponse, type NextRequest } from "next/server"
import { getSessionCookie } from "better-auth/cookies"

/**
 * Optimistic route gate for authenticated dashboard routes.
 *
 * Better Auth's session cookie is an opaque server-side session token, not a
 * JWT, and this project has cookieCache disabled. Proxy therefore only checks
 * whether a Better Auth session cookie is present; it never decodes the cookie
 * or trusts client-supplied role data. Session validity, ban state and role
 * authorization are validated against the database in the protected server
 * layouts (`app/dashboard/**\/layout.tsx`) and `app/(auth)/layout.tsx`, and by
 * the Express API for every data request.
 */
function isProtectedDashboardPath(pathname: string): boolean {
  return pathname === "/dashboard" || pathname.startsWith("/dashboard/")
}

function getLoginRedirectUrl(request: NextRequest): URL {
  const loginUrl = request.nextUrl.clone()
  const destination = `${request.nextUrl.pathname}${request.nextUrl.search}`

  loginUrl.pathname = "/login"
  loginUrl.search = ""
  loginUrl.searchParams.set("redirect", destination)
  return loginUrl
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (isProtectedDashboardPath(pathname) && !getSessionCookie(request)) {
    return NextResponse.redirect(getLoginRedirectUrl(request))
  }

  // Lets server layouts send expired/invalid cookie sessions to /login while
  // still preserving the intended dashboard destination.
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set(
    "x-bechokino-pathname",
    `${request.nextUrl.pathname}${request.nextUrl.search}`,
  )

  return NextResponse.next({ request: { headers: requestHeaders } })
}

export const config = {
  matcher: ["/dashboard", "/dashboard/:path*"],
}
