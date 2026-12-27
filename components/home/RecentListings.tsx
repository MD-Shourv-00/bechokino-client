import ProductCard from "@/components/shared/ProductCard"
import SectionHeading from "@/components/shared/SectionHeading"
import ListingEmptyState from "@/components/shared/ListingEmptyState"
import type { MarketplaceListing } from "@/types/marketplace"

export default function RecentListings({ listings }: { listings: MarketplaceListing[] }) {
  return (
    <section id="recent-listings" className="border-t border-[var(--color-border)] bg-[var(--color-background)] py-16 sm:py-20">
      <div className="bk-container">
        <SectionHeading
          eyebrow="Fresh on the marketplace"
          title="Recently added"
          description="The newest pre-owned finds from sellers in your community."
          note="Demo listings · sample data"
          action={{ label: "See what's new", href: "/listings?sort=newest" }}
        />

        {listings.length === 0 ? (
          <ListingEmptyState
            title="Nothing new just yet"
            description="Newly approved listings will appear here as soon as sellers post them."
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
