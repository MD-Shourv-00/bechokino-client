import { apiQuery, apiRequest } from "@/lib/api/client"
import type {
  BuyerOrder,
  BuyerOverview,
  BuyerProfile,
  BuyerProfileUpdate,
  BuyerReview,
  PageMeta,
  PaymentVerification,
  ReviewInput,
  SellerApplication,
  SellerApplicationInput,
  SellerApplicationState,
  WishlistListing,
} from "@/types/buyer-dashboard"

const MAX_LIMIT = 50

async function getAllPages<T>(
  fetchPage: (page: number) => Promise<{ items: T[]; meta?: PageMeta }>,
): Promise<T[]> {
  const first = await fetchPage(1)
  const items = [...first.items]
  const totalPages = first.meta?.totalPages ?? 1

  for (let page = 2; page <= totalPages; page += 1) {
    const next = await fetchPage(page)
    items.push(...next.items)
  }
  return items
}

async function fetchOrders(
  options: { page?: number; limit?: number; status?: string } = {},
): Promise<{ items: BuyerOrder[]; meta?: PageMeta }> {
  const result = await apiRequest<BuyerOrder[]>(
    `/orders/me${apiQuery({ page: options.page, limit: options.limit, status: options.status })}`,
  )
  return { items: result.data, meta: result.meta }
}

async function fetchReviews(
  options: { page?: number; limit?: number } = {},
): Promise<{ items: BuyerReview[]; meta?: PageMeta }> {
  const result = await apiRequest<BuyerReview[]>(
    `/reviews/me${apiQuery({ page: options.page, limit: options.limit })}`,
  )
  return { items: result.data, meta: result.meta }
}

export const buyerApi = {
  async getOverview(): Promise<BuyerOverview> {
    return (await apiRequest<BuyerOverview>("/user/stats")).data
  },

  getOrders: fetchOrders,

  async getAllOrders(status?: string): Promise<BuyerOrder[]> {
    return getAllPages((page) => fetchOrders({ page, limit: MAX_LIMIT, status }))
  },

  async getOrder(orderId: string): Promise<BuyerOrder> {
    return (await apiRequest<BuyerOrder>(`/orders/${encodeURIComponent(orderId)}`)).data
  },

  /**
   * Ask the backend to reconcile a Stripe Checkout Session. The browser only
   * passes the session id; the server retrieves the session from Stripe and
   * updates the order/payment record from that verified result.
   */
  async verifyPayment(sessionId: string): Promise<PaymentVerification> {
    return (
      await apiRequest<PaymentVerification>(
        `/payments/verify/${encodeURIComponent(sessionId)}`,
      )
    ).data
  },

  async markOrderDelivered(orderId: string): Promise<BuyerOrder> {
    return (
      await apiRequest<BuyerOrder>(`/orders/${encodeURIComponent(orderId)}/deliver`, {
        method: "PATCH",
      })
    ).data
  },

  async getWishlist(): Promise<WishlistListing[]> {
    return (await apiRequest<WishlistListing[]>("/users/me/wishlist")).data
  },

  async removeWishlistItem(listingId: string): Promise<{ removed: boolean }> {
    return (
      await apiRequest<{ removed: boolean }>(
        `/users/me/wishlist/${encodeURIComponent(listingId)}`,
        { method: "DELETE" },
      )
    ).data
  },

  getReviews: fetchReviews,

  async getAllReviews(): Promise<BuyerReview[]> {
    return getAllPages((page) => fetchReviews({ page, limit: MAX_LIMIT }))
  },

  async createReview(input: ReviewInput): Promise<BuyerReview> {
    return (
      await apiRequest<BuyerReview>("/reviews", {
        method: "POST",
        body: JSON.stringify(input),
      })
    ).data
  },

  async getSellerApplication(): Promise<SellerApplicationState> {
    return (await apiRequest<SellerApplicationState>("/seller-applications/me")).data
  },

  async createSellerApplication(input: SellerApplicationInput): Promise<SellerApplication> {
    return (
      await apiRequest<SellerApplication>("/seller-applications", {
        method: "POST",
        body: JSON.stringify(input),
      })
    ).data
  },

  async getProfile(): Promise<BuyerProfile> {
    return (await apiRequest<BuyerProfile>("/users/me")).data
  },

  async updateProfile(input: BuyerProfileUpdate): Promise<BuyerProfile> {
    return (
      await apiRequest<BuyerProfile>("/users/me", {
        method: "PATCH",
        body: JSON.stringify(input),
      })
    ).data
  },
}
