const SAFE_REDIRECT_ORIGIN = "http://bechokino.local"

/** The guest Sell Product CTA returns buyers here after login. */
export const SELL_PRODUCT_REDIRECT_PATH = "/dashboard/user/become-seller"

/**
 * Only allow same-origin dashboard destinations as post-login redirects.
 * Rejects absolute URLs, protocol-relative URLs, backslashes and control
 * characters to prevent open redirects.
 */
export function getSafeRedirectPath(value: string | null | undefined): string | null {
  const candidate = value?.trim()
  if (!candidate) return null
  if (!candidate.startsWith("/") || candidate.startsWith("//")) return null
  if (/[\u0000-\u001f\u007f\\]/.test(candidate)) return null

  try {
    const parsed = new URL(candidate, SAFE_REDIRECT_ORIGIN)
    if (parsed.origin !== SAFE_REDIRECT_ORIGIN) return null
    if (
      parsed.pathname !== "/dashboard" &&
      !parsed.pathname.startsWith("/dashboard/")
    ) {
      return null
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`
  } catch {
    return null
  }
}

export function getLoginHref(redirectPath?: string): string {
  if (!redirectPath) return "/login"
  return `/login?redirect=${encodeURIComponent(redirectPath)}`
}
