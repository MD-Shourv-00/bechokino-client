import { apiQuery, apiRequest } from "@/lib/api/client"
import type {
  AdminCategory,
  AdminCategoryInput,
  AdminCategoryUpdate,
  AdminListResult,
  AdminListing,
  AdminOrder,
  AdminOrderDetail,
  AdminQuery,
  AdminReview,
  AdminReviewDetail,
  AdminRole,
  AdminSellerApplication,
  AdminStats,
  AdminTransactionDetail,
  AdminTransactionRow,
  AdminUser,
  AdminUserDetail,
} from "@/types/admin-dashboard"

async function getList<T>(path: string, query: AdminQuery): Promise<AdminListResult<T>> {
  const result = await apiRequest<T[]>(`${path}${apiQuery(query)}`)
  return { items: result.data, meta: result.meta }
}

function idSegment(id: string): string {
  return encodeURIComponent(id)
}

function jsonBody(value: unknown): string {
  return JSON.stringify(value)
}

export const adminApi = {
  async getStats(): Promise<AdminStats> {
    return (await apiRequest<AdminStats>("/admin/stats")).data
  },

  // Users
  getUsers(query: AdminQuery): Promise<AdminListResult<AdminUser>> {
    return getList<AdminUser>("/admin/users", query)
  },

  async getUser(userId: string): Promise<AdminUserDetail> {
    return (await apiRequest<AdminUserDetail>(`/admin/users/${idSegment(userId)}`)).data
  },

  async setUserBan(userId: string, isBanned: boolean): Promise<AdminUser> {
    return (
      await apiRequest<AdminUser>(`/admin/users/${idSegment(userId)}/ban`, {
        method: "PATCH",
        body: jsonBody({ isBanned }),
      })
    ).data
  },

  async promoteUser(userId: string, role: AdminRole): Promise<AdminUser> {
    return (
      await apiRequest<AdminUser>(`/admin/users/${idSegment(userId)}/promote`, {
        method: "PATCH",
        body: jsonBody({ role }),
      })
    ).data
  },

  // Seller applications
  getSellerApplications(query: AdminQuery): Promise<AdminListResult<AdminSellerApplication>> {
    return getList<AdminSellerApplication>("/admin/seller-applications", query)
  },

  async getSellerApplication(applicationId: string): Promise<AdminSellerApplication> {
    return (
      await apiRequest<AdminSellerApplication>(
        `/admin/seller-applications/${idSegment(applicationId)}`,
      )
    ).data
  },

  async approveSellerApplication(applicationId: string): Promise<AdminSellerApplication> {
    return (
      await apiRequest<AdminSellerApplication>(
        `/admin/seller-applications/${idSegment(applicationId)}/review`,
        { method: "PATCH", body: jsonBody({ action: "approve" }) },
      )
    ).data
  },

  async rejectSellerApplication(
    applicationId: string,
    rejectReason?: string,
  ): Promise<AdminSellerApplication> {
    const payload: { action: "reject"; rejectReason?: string } = { action: "reject" }
    if (rejectReason) payload.rejectReason = rejectReason
    return (
      await apiRequest<AdminSellerApplication>(
        `/admin/seller-applications/${idSegment(applicationId)}/review`,
        { method: "PATCH", body: jsonBody(payload) },
      )
    ).data
  },

  // Listings
  getListings(query: AdminQuery): Promise<AdminListResult<AdminListing>> {
    return getList<AdminListing>("/admin/listings", query)
  },

  async getListing(listingId: string): Promise<AdminListing> {
    return (await apiRequest<AdminListing>(`/admin/listings/${idSegment(listingId)}`)).data
  },

  async approveListing(listingId: string): Promise<AdminListing> {
    return (
      await apiRequest<AdminListing>(`/admin/listings/${idSegment(listingId)}/approve`, {
        method: "PATCH",
      })
    ).data
  },

  async rejectListing(listingId: string, reason?: string): Promise<AdminListing> {
    return (
      await apiRequest<AdminListing>(`/admin/listings/${idSegment(listingId)}/reject`, {
        method: "PATCH",
        body: jsonBody(reason ? { reason } : {}),
      })
    ).data
  },

  async featureListing(listingId: string, isFeatured: boolean): Promise<AdminListing> {
    return (
      await apiRequest<AdminListing>(`/admin/listings/${idSegment(listingId)}/feature`, {
        method: "PATCH",
        body: jsonBody({ isFeatured }),
      })
    ).data
  },

  async removeListing(listingId: string): Promise<{ deleted: boolean; softDeleted: boolean }> {
    return (
      await apiRequest<{ deleted: boolean; softDeleted: boolean }>(
        `/admin/listings/${idSegment(listingId)}`,
        { method: "DELETE" },
      )
    ).data
  },

  // Categories
  getCategories(query: AdminQuery): Promise<AdminListResult<AdminCategory>> {
    return getList<AdminCategory>("/admin/categories", query)
  },

  async createCategory(input: AdminCategoryInput): Promise<AdminCategory> {
    return (
      await apiRequest<AdminCategory>("/admin/categories", {
        method: "POST",
        body: jsonBody(input),
      })
    ).data
  },

  async updateCategory(categoryId: string, input: AdminCategoryUpdate): Promise<AdminCategory> {
    return (
      await apiRequest<AdminCategory>(`/admin/categories/${idSegment(categoryId)}`, {
        method: "PATCH",
        body: jsonBody(input),
      })
    ).data
  },

  async deleteCategory(categoryId: string): Promise<{ deleted: boolean }> {
    return (
      await apiRequest<{ deleted: boolean }>(`/admin/categories/${idSegment(categoryId)}`, {
        method: "DELETE",
      })
    ).data
  },

  // Orders
  getOrders(query: AdminQuery): Promise<AdminListResult<AdminOrder>> {
    return getList<AdminOrder>("/admin/orders", query)
  },

  async getOrder(orderId: string): Promise<AdminOrderDetail> {
    return (await apiRequest<AdminOrderDetail>(`/admin/orders/${idSegment(orderId)}`)).data
  },

  // Transactions
  getTransactions(query: AdminQuery): Promise<AdminListResult<AdminTransactionRow>> {
    return getList<AdminTransactionRow>("/admin/transactions", query)
  },

  async getTransaction(transactionId: string): Promise<AdminTransactionDetail> {
    return (
      await apiRequest<AdminTransactionDetail>(`/admin/transactions/${idSegment(transactionId)}`)
    ).data
  },

  // Reviews
  getReviews(query: AdminQuery): Promise<AdminListResult<AdminReview>> {
    return getList<AdminReview>("/admin/reviews", query)
  },

  async getReview(reviewId: string): Promise<AdminReviewDetail> {
    return (await apiRequest<AdminReviewDetail>(`/admin/reviews/${idSegment(reviewId)}`)).data
  },

  async deleteReview(reviewId: string): Promise<{ deleted: boolean }> {
    return (
      await apiRequest<{ deleted: boolean }>(`/admin/reviews/${idSegment(reviewId)}`, {
        method: "DELETE",
      })
    ).data
  },
}
