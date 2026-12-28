import Link from "next/link"
import {
  ArrowUpRight,
  Building2,
  Car,
  Dumbbell,
  Laptop,
  LayoutGrid,
  Shirt,
  Smartphone,
  Sofa,
  type LucideIcon,
} from "lucide-react"
import SectionHeading from "@/components/shared/SectionHeading"
import ListingEmptyState from "@/components/shared/ListingEmptyState"
import type { CategoryIconName, MarketplaceCategory } from "@/types/marketplace"

const CATEGORY_ICONS: Record<CategoryIconName, LucideIcon> = {
  electronics: Laptop,
  mobiles: Smartphone,
  vehicles: Car,
  property: Building2,
  home: Sofa,
  fashion: Shirt,
  sports: Dumbbell,
  others: LayoutGrid,
}

export default function CategorySection({ categories }: { categories: MarketplaceCategory[] }) {
  return (
    <section id="categories" className="bg-[var(--color-background)] py-16 sm:py-20">
      <div className="bk-container">
        <SectionHeading
          eyebrow="Browse by category"
          title="Popular categories"
          description="Find exactly what you need by exploring the categories buyers look for most."
        />

        {categories.length === 0 ? (
          <ListingEmptyState
            title="No categories yet"
            description="Categories will appear here once an admin creates them."
          />
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((category) => {
              const Icon = CATEGORY_ICONS[category.icon]

              return (
                <Link
                  key={category.id}
                  href={`/listings?category=${category.slug}`}
                  className="bk-transition group flex flex-col rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:shadow-[var(--shadow-md)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)] sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="bk-transition inline-flex size-12 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-primary-light)] text-[var(--color-primary)] group-hover:bg-[var(--color-primary)] group-hover:text-[var(--color-text-inverse)]">
                      <Icon className="size-6" aria-hidden="true" />
                    </span>
                    <ArrowUpRight
                      className="bk-transition size-4 text-[var(--color-text-muted)] group-hover:text-[var(--color-primary)]"
                      aria-hidden="true"
                    />
                  </div>

                  <h3 className="mt-4 text-base font-semibold text-[var(--color-text)]">
                    {category.name}
                  </h3>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[var(--color-text-secondary)]">
                    Explore listings
                  </p>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
