import ListingGridSkeleton from "@/components/listings/ListingGridSkeleton"

export default function ListingsLoading() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading listings page"
      className="bg-[var(--color-background)] py-8 sm:py-10 lg:py-12"
    >
      <div className="bk-container">
        <div aria-hidden="true" className="max-w-2xl">
          <span className="block h-3 w-24 animate-pulse rounded-[var(--radius-full)] bg-[var(--color-surface-hover)]" />
          <span className="mt-3 block h-9 w-64 animate-pulse rounded-[var(--radius-sm)] bg-[var(--color-surface-hover)]" />
          <span className="mt-4 block h-4 w-full animate-pulse rounded-[var(--radius-sm)] bg-[var(--color-surface-hover)]" />
          <span className="mt-2 block h-4 w-2/3 animate-pulse rounded-[var(--radius-sm)] bg-[var(--color-surface-hover)]" />
        </div>
        <div className="mt-8">
          <ListingGridSkeleton count={6} label="Loading listings" />
        </div>
      </div>
    </section>
  )
}
