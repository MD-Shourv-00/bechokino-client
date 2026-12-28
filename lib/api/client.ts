import type { PageMeta } from "@/types/seller-dashboard"

export class ApiClientError extends Error {
  readonly status: number | null

  constructor(message: string, status: number | null = null) {
    super(message)
    this.name = "ApiClientError"
    this.status = status
  }
}

export interface ApiResult<T> {
  data: T
  meta?: PageMeta
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function getApiBaseUrl(): string {
  const configuredUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "")
  if (!configuredUrl) {
    throw new ApiClientError("The API URL is not configured.")
  }
  return configuredUrl.endsWith("/api") ? configuredUrl : `${configuredUrl}/api`
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<ApiResult<T>> {
  const headers = new Headers(init.headers)
  headers.set("Accept", "application/json")
  if (init.body !== undefined) headers.set("Content-Type", "application/json")

  let response: Response
  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, {
      ...init,
      headers,
      // Send the Better Auth session cookie (HTTP-only) to the Express API.
      credentials: "include",
      cache: "no-store",
    })
  } catch {
    throw new ApiClientError("Could not reach the marketplace service.")
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (!isRecord(payload)) {
    throw new ApiClientError(
      response.ok ? "The API returned an invalid response." : "The request failed.",
      response.status,
    )
  }

  if (!response.ok || payload.success !== true) {
    if (response.status === 401) {
      throw new ApiClientError(
        "Your session has expired or is invalid. Please log in again.",
        401,
      )
    }
    throw new ApiClientError(
      typeof payload.message === "string" ? payload.message : "The request failed.",
      response.status,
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
