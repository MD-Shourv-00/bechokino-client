import { categoriesApi } from "@/lib/api/categories"
import { listingsApi } from "@/lib/api/listings"
import type { CategoryDto } from "@/lib/api/categories"
import type { PublicListingDto } from "@/lib/api/listings"
import type { CategoryIconName, MarketplaceCategory, MarketplaceListing } from "@/types/marketplace"

const SLUG_TO_ICON: Record<string, CategoryIconName> = {
  electronics: "electronics",
  mobiles: "mobiles",
  vehicles: "vehicles",
  property: "property",
  home: "home",
  fashion: "fashion",
  sports: "sports",
  others: "others",
}

function iconForSlug(slug: string): CategoryIconName {
  return SLUG_TO_ICON[slug] ?? "others"
}

function formatPostedAt(createdAt: string | null): string {
  if (!createdAt) {
    return ""
  }
  const date = new Date(createdAt)
  if (Number.isNaN(date.getTime())) {
    return createdAt
  }
  const now = new Date()
  const hours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
  if (hours < 1) {
    return "Just now"
  }
  if (hours < 24) {
    return `${hours} hours ago`
  }
  const days = Math.floor(hours / 24)
  if (days < 7) {
    return `${days} days ago`
  }
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
}

function toMarketplaceCategory(category: CategoryDto): MarketplaceCategory {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    icon: iconForSlug(category.slug),
    itemCount: category.listingCount ?? 0,
  }
}

function toMarketplaceListing(
  listing: PublicListingDto,
  categoryNameById: Map<string, string>,
): MarketplaceListing {
  return {
    id: listing.id,
    title: listing.title,
    price: listing.price,
    image: listing.images[0] ?? "",
    imageAlt: listing.title,
    location: listing.location,
    condition: listing.condition,
    category: categoryNameById.get(listing.categoryId) ?? listing.categoryId,
    isFeatured: listing.isFeatured,
    postedAt: formatPostedAt(listing.createdAt),
  }
}

function logHomeDataError(scope: string, error: unknown): void {
  const message = error instanceof Error ? error.message : "Unknown error"
  console.error(`[home-data] Failed to load ${scope}: ${message}`)
}

export async function getHomeCategories(): Promise<MarketplaceCategory[]> {
  try {
    const result = await categoriesApi.getCategories()
    return result.map(toMarketplaceCategory)
  } catch (error) {
    logHomeDataError("categories", error)
    return []
  }
}

export async function getFeaturedListings(categories: MarketplaceCategory[]): Promise<MarketplaceListing[]> {
  try {
    const result = await listingsApi.getPublicListings({ featured: true, limit: 8 })
    const categoryNameById = new Map(categories.map((category) => [category.id, category.name]))
    return result.items.map((listing) => toMarketplaceListing(listing, categoryNameById))
  } catch (error) {
    logHomeDataError("featured listings", error)
    return []
  }
}

export async function getRecentListings(categories: MarketplaceCategory[]): Promise<MarketplaceListing[]> {
  try {
    const result = await listingsApi.getPublicListings({ sort: "newest", limit: 8 })
    const categoryNameById = new Map(categories.map((category) => [category.id, category.name]))
    return result.items.map((listing) => toMarketplaceListing(listing, categoryNameById))
  } catch (error) {
    logHomeDataError("recent listings", error)
    return []
  }
}
