import {
  MOCK_FEATURED_COUNT,
  MOCK_FEATURED_LISTINGS,
  MOCK_HOME_CATEGORIES,
  MOCK_RECENT_COUNT,
  MOCK_RECENT_LISTINGS,
} from "@/lib/mock/home-data";
import type { MarketplaceCategory, MarketplaceListing } from "@/types/marketplace";

/**
 * HOMEPAGE DATA LAYER — currently mock-backed.
 *
 * Swap point for real backend data:
 * - `getHomeCategories`  -> GET `${NEXT_PUBLIC_API_URL}/categories`
 * - `getFeaturedListings` -> GET `${NEXT_PUBLIC_API_URL}/listings?featured=true&limit=8`
 * - `getRecentListings`   -> GET `${NEXT_PUBLIC_API_URL}/listings?sort=newest&limit=8`
 *
 * Keep the return shapes (`MarketplaceCategory[]`, `MarketplaceListing[]`) and
 * the homepage components will not need any changes.
 */

export async function getHomeCategories(): Promise<MarketplaceCategory[]> {
  return MOCK_HOME_CATEGORIES;
}

export async function getFeaturedListings(): Promise<MarketplaceListing[]> {
  return MOCK_FEATURED_LISTINGS.slice(0, MOCK_FEATURED_COUNT);
}

export async function getRecentListings(): Promise<MarketplaceListing[]> {
  return MOCK_RECENT_LISTINGS.slice(0, MOCK_RECENT_COUNT);
}
