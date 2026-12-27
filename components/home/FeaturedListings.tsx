import ProductCard from "@/components/shared/ProductCard"
import SectionHeading from "@/components/shared/SectionHeading"
import ListingEmptyState from "@/components/shared/ListingEmptyState"
import type { MarketplaceListing } from "@/types/marketplace"

export default function FeaturedListings({ listings }: { listings: MarketplaceListing[] }) {
  return (
    <section id="featured-listings" className="bg-[var(--color-background)] pb-16 sm:pb-20">
      <div className="bk-container">
        <SectionHeading
          eyebrow="Handpicked for you"
          title="Featured listings"
          description="A closer look at standout items from sellers across the community."
          note="Demo listings · sample data"
          action={{ label: "Browse all listings", href: "/listings" }}
        />

        {listings.length === 0 ? (
          <ListingEmptyState
            title="No featured listings yet"
            description="Once sellers add approved listings, the best picks will show up here."
          />
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {listings.map((listing) => (
              <ProductCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
