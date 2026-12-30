import { categoriesApi } from "@/lib/api/categories"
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

export function iconForCategorySlug(slug: string): CategoryIconName {
  return SLUG_TO_ICON[slug] ?? "others"
}

export function formatListingDate(createdAt: string | null): string {
  if (!createdAt) {
    return ""
  }
  const date = new Date(createdAt)
  if (Number.isNaN(date.getTime())) {
    return createdAt
  }
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

export function formatPostedAt(createdAt: string | null): string {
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
  return formatListingDate(createdAt)
}

export function toMarketplaceCategory(category: CategoryDto): MarketplaceCategory {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    icon: iconForCategorySlug(category.slug),
    itemCount: category.listingCount ?? 0,
  }
}

export function toMarketplaceListing(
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
    category: categoryNameById.get(listing.categoryId) ?? "Other",
    isFeatured: listing.isFeatured,
    postedAt: formatPostedAt(listing.createdAt),
  }
}

/** Navbar categories for public pages; falls back to an empty list on API errors. */
export async function getPublicNavCategories(): Promise<MarketplaceCategory[]> {
  try {
    const categories = await categoriesApi.getCategories()
    return categories.map(toMarketplaceCategory)
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error"
    console.error(`[public-data] Failed to load navigation categories: ${message}`)
    return []
  }
}
