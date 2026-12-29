import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { getLoginHref, getSafeRedirectPath } from "./redirects"

/**
 * Sends unauthenticated or invalid-session dashboard requests to /login and
 * preserves the intended dashboard destination when it is safe. Proxy sets
 * the `x-bechokino-pathname` header from the actual request URL.
 */
export async function redirectToLoginPreservingDestination(): Promise<never> {
  const requestHeaders = await headers()
  const destination = getSafeRedirectPath(
    requestHeaders.get("x-bechokino-pathname"),
  )

  redirect(getLoginHref(destination ?? undefined))
}
