import { authClient } from "@/lib/auth-client"
import type {
  ListingInput,
  ListingUpdate,
  PageMeta,
  SellerAnalytics,
  SellerListing,
  SellerOrder,
  SellerOverview,
  SellerProfile,
  SellerProfileUpdate,
} from "@/types/seller-dashboard"

export class SellerApiError extends Error {
  readonly status: number | null

  constructor(message: string, status: number | null = null) {
    super(message)
    this.name = "SellerApiError"
    this.status = status
  }
}

interface ApiResult<T> {
  data: T
  meta?: PageMeta
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function getApiBaseUrl(): string {
  const configuredUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "")
  if (!configuredUrl) {
    throw new SellerApiError("The seller API URL is not configured.")
  }
  return configuredUrl.endsWith("/api") ? configuredUrl : `${configuredUrl}/api`
}

async function getAccessToken(): Promise<string> {
  const result = await authClient.token()
  if (result.error || !result.data?.token) {
    throw new SellerApiError(
      result.error?.message ?? "Could not obtain a BechoKino API access token.",
      result.error?.status ?? null,
    )
  }
  return result.data.token
}

async function request<T>(
  path: string,
  init: RequestInit = {},
): Promise<ApiResult<T>> {
  const token = await getAccessToken()
  const headers = new Headers(init.headers)
  headers.set("Authorization", `Bearer ${token}`)
  headers.set("Accept", "application/json")
  if (init.body !== undefined) {
    headers.set("Content-Type", "application/json")
  }

  let response: Response
  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, {
      ...init,
      headers,
      cache: "no-store",
    })
  } catch {
    throw new SellerApiError("Could not reach the seller service.")
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (!isRecord(payload)) {
    throw new SellerApiError(
      response.ok ? "The seller service returned an invalid response." : "Seller request failed.",
      response.status,
    )
  }

  if (!response.ok || payload.success !== true) {
    throw new SellerApiError(
      typeof payload.message === "string" ? payload.message : "Seller request failed.",
      response.status,
    )
  }

  const result: ApiResult<T> = { data: payload.data as T }
  if (isRecord(payload.meta)) {
    result.meta = payload.meta as unknown as PageMeta
  }
  return result
}

function queryString(values: Record<string, string | number | undefined>): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && value !== "") {
      params.set(key, String(value))
    }
  }
  const serialized = params.toString()
  return serialized ? `?${serialized}` : ""
}

export const sellerApi = {
  async getOverview(): Promise<SellerOverview> {
    return (await request<SellerOverview>("/seller/stats")).data
  },

  async getAnalytics(): Promise<SellerAnalytics> {
    return (await request<SellerAnalytics>("/seller/analytics")).data
  },

  async getListings(options: {
    page?: number
    limit?: number
    status?: string
  } = {}): Promise<{ items: SellerListing[]; meta?: PageMeta }> {
    const result = await request<SellerListing[]>(
      `/seller/listings${queryString(options)}`,
    )
    return { items: result.data, meta: result.meta }
  },

  async getListing(listingId: string): Promise<SellerListing> {
    return (
      await request<SellerListing>(`/seller/listings/${encodeURIComponent(listingId)}`)
    ).data
  },

  async createListing(input: ListingInput): Promise<SellerListing> {
    return (
      await request<SellerListing>("/seller/listings", {
        method: "POST",
        body: JSON.stringify(input),
      })
    ).data
  },

  async updateListing(listingId: string, input: ListingUpdate): Promise<SellerListing> {
    return (
      await request<SellerListing>(`/seller/listings/${encodeURIComponent(listingId)}`, {
        method: "PATCH",
        body: JSON.stringify(input),
      })
    ).data
  },

  async deleteListing(listingId: string): Promise<{ softDeleted: boolean }> {
    return (
      await request<{ softDeleted: boolean }>(
        `/seller/listings/${encodeURIComponent(listingId)}`,
        { method: "DELETE" },
      )
    ).data
  },

  async getOrders(options: {
    page?: number
    limit?: number
    status?: string
  } = {}): Promise<{ items: SellerOrder[]; meta?: PageMeta }> {
    const result = await request<SellerOrder[]>(`/seller/orders${queryString(options)}`)
    return { items: result.data, meta: result.meta }
  },

  async getOrder(orderId: string): Promise<SellerOrder> {
    return (await request<SellerOrder>(`/seller/orders/${encodeURIComponent(orderId)}`)).data
  },

  async markOrderShipped(orderId: string): Promise<SellerOrder> {
    return (
      await request<SellerOrder>(
        `/seller/orders/${encodeURIComponent(orderId)}/ship`,
        { method: "PATCH" },
      )
    ).data
  },

  async getProfile(): Promise<SellerProfile> {
    return (await request<SellerProfile>("/seller/profile")).data
  },

  async updateProfile(input: SellerProfileUpdate): Promise<SellerProfile> {
    return (
      await request<SellerProfile>("/seller/profile", {
        method: "PATCH",
        body: JSON.stringify(input),
      })
    ).data
  },
}
