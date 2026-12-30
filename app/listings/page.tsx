import type { Metadata } from "next"
import { Suspense } from "react"
import Navbar from "@/components/layout/Navbar"
import Footer from "@/components/layout/Footer"
import AiShoppingAssistant from "@/components/ai/AiShoppingAssistant"
import BrowseListings from "@/components/listings/BrowseListings"
import ListingGridSkeleton from "@/components/listings/ListingGridSkeleton"
import { getPublicNavCategories } from "@/lib/data/listings"

// Navbar categories are fetched live; skip prerendering so builds don't call the API.
export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Browse Listings | BechoKino",
  description:
    "Browse approved pre-owned listings on BechoKino. Search by title or description, filter by category, price and condition, and sort to find the right item.",
}

function BrowseFallback() {
  return (
    <section className="bg-[var(--color-background)] py-8 sm:py-10 lg:py-12">
      <div className="bk-container">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-primary)] [font-family:var(--font-mono)]">
            Marketplace
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--color-text)] sm:text-4xl">
            Browse listings
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
            Search approved listings from community sellers and filter by category, price and
            condition to find the right item.
          </p>
        </div>
        <div className="mt-8">
          <ListingGridSkeleton count={6} label="Loading listings" />
        </div>
      </div>
    </section>
  )
}

export default async function ListingsPage() {
  const categories = await getPublicNavCategories()

  return (
    <>
      <Navbar categories={categories} />
      <main id="main-content">
        <Suspense fallback={<BrowseFallback />}>
          <BrowseListings />
        </Suspense>
      </main>
      <Footer />
      <AiShoppingAssistant />
    </>
  )
}
