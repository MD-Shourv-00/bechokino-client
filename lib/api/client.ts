import type { PageMeta } from "@/types/seller-dashboard"

export class ApiClientError extends Error {
  readonly status: number | null
  readonly url: string | null

  constructor(message: string, status: number | null = null, url: string | null = null) {
    super(message)
    this.name = "ApiClientError"
    this.status = status
    this.url = url
  }
}

export interface ApiResult<T> {
  data: T
  meta?: PageMeta
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

const SAME_ORIGIN_API_PREFIX = "/backend-api"

function getConfiguredApiBaseUrl(): string {
  const configuredUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "")
  if (!configuredUrl) {
    throw new ApiClientError("The API URL is not configured. Set NEXT_PUBLIC_API_URL.")
  }
  return configuredUrl.endsWith("/api") ? configuredUrl : `${configuredUrl}/api`
}

export function getApiBaseUrl(): string {
  // Browser calls must stay on the Next.js origin so the HTTP-only Better Auth
  // cookie is sent; the `/backend-api` rewrite then forwards it to Express.
  if (typeof window !== "undefined") {
    return `${window.location.origin}${SAME_ORIGIN_API_PREFIX}/api`
  }
  // Server-side rendering talks to the Express API directly (public data only).
  return getConfiguredApiBaseUrl()
}

/** Remove credentials/fragments before putting a URL in an error message. */
export function formatRequestUrl(url: string): string {
  try {
    const parsed = new URL(url)
    parsed.username = ""
    parsed.password = ""
    parsed.hash = ""
    return parsed.toString()
  } catch {
    return url
  }
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<ApiResult<T>> {
  const headers = new Headers(init.headers)
  headers.set("Accept", "application/json")
  if (init.body !== undefined) headers.set("Content-Type", "application/json")

  const rawUrl = `${getApiBaseUrl()}${path}`
  const requestUrl = formatRequestUrl(rawUrl)

  let response: Response
  try {
    response = await fetch(rawUrl, {
      ...init,
      headers,
      // In the browser this is same-origin, so the HTTP-only Better Auth
      // session cookie is attached and forwarded by the Next.js rewrite.
      credentials: "include",
      cache: "no-store",
    })
  } catch {
    throw new ApiClientError(
      `Could not reach the marketplace service at ${requestUrl}.`,
      null,
      requestUrl,
    )
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (!isRecord(payload)) {
    if (response.ok) {
      throw new ApiClientError(
        `The API returned an invalid response (HTTP ${response.status}) at ${requestUrl}.`,
        response.status,
        requestUrl,
      )
    }
    if (response.status === 404) {
      throw new ApiClientError(
        `The API endpoint was not found (HTTP 404) at ${requestUrl}. Check NEXT_PUBLIC_API_URL and that the deployed backend serves /api routes.`,
        404,
        requestUrl,
      )
    }
    throw new ApiClientError(
      `The API request failed with HTTP ${response.status} at ${requestUrl}.`,
      response.status,
      requestUrl,
    )
  }

  if (!response.ok || payload.success !== true) {
    if (response.status === 401) {
      throw new ApiClientError(
        "Your session has expired or is invalid. Please log in again.",
        401,
        requestUrl,
      )
    }
    const apiMessage =
      typeof payload.message === "string" && payload.message.trim()
        ? payload.message
        : null
    if (response.status === 404) {
      throw new ApiClientError(
        `${apiMessage ?? "The API endpoint was not found."} (HTTP 404 at ${requestUrl})`,
        404,
        requestUrl,
      )
    }
    throw new ApiClientError(
      apiMessage ?? `The API request failed with HTTP ${response.status} at ${requestUrl}.`,
      response.status,
      requestUrl,
    )
  }

  const result: ApiResult<T> = { data: payload.data as T }
  if (isRecord(payload.meta)) {
    result.meta = payload.meta as unknown as PageMeta
  }
  return result
}

export function apiQuery(values: Record<string, string | number | undefined>): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && value !== "") params.set(key, String(value))
  }
  const serialized = params.toString()
  return serialized ? `?${serialized}` : ""
}
