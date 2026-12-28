import { apiQuery, apiRequest } from "@/lib/api/client"
import type { ListingCondition } from "@/types/marketplace"
import type { PageMeta } from "@/types/seller-dashboard"

export type PublicListingSort = "newest" | "price_asc" | "price_desc" | "popular" | "oldest"

export interface PublicListingDto {
  id: string
  title: string
  description: string
  images: string[]
  price: number
  categoryId: string
  condition: ListingCondition
  location: string
  status: "active"
  isFeatured: boolean
  views: number
  createdAt: string | null
  updatedAt: string | null
}

export interface PublicListingCategory {
  id: string
  name: string
  slug: string
}

export interface PublicListingSeller {
  id: string
  name: string
  businessName: string
  image: string | null
  businessDescription: string
  memberSince: string | null
  rating: {
    average: number | null
    count: number
  }
}

export interface PublicListingDetail extends PublicListingDto {
  category: PublicListingCategory | null
  seller: PublicListingSeller | null
  related: PublicListingDto[]
}

export interface PublicListingQueryOptions {
  q?: string
  categoryId?: string
  minPrice?: number
  maxPrice?: number
  condition?: ListingCondition
  location?: string
  featured?: boolean
  sort?: PublicListingSort
  page?: number
  limit?: number
}

export const listingsApi = {
  async getPublicListings(
    options: PublicListingQueryOptions = {},
  ): Promise<{ items: PublicListingDto[]; meta?: PageMeta }> {
    const params: Record<string, string | number | undefined> = {}
    if (options.q) {
      params.q = options.q
    }
    if (options.categoryId) {
      params.categoryId = options.categoryId
    }
    if (options.minPrice !== undefined) {
      params.minPrice = options.minPrice
    }
    if (options.maxPrice !== undefined) {
      params.maxPrice = options.maxPrice
    }
    if (options.condition) {
      params.condition = options.condition
    }
    if (options.location) {
      params.location = options.location
    }
    if (options.featured) {
      params.featured = "true"
    }
    if (options.sort) {
      params.sort = options.sort
    }
    if (options.page !== undefined) {
      params.page = options.page
    }
    if (options.limit !== undefined) {
      params.limit = options.limit
    }
    const query = apiQuery(params)
    const result = await apiRequest<PublicListingDto[]>(`/listings${query}`)
    return { items: result.data, meta: result.meta }
  },

  async getPublicListing(listingId: string): Promise<PublicListingDetail> {
    const result = await apiRequest<PublicListingDetail>(
      `/listings/${encodeURIComponent(listingId)}`,
    )
    return result.data
  },
}
