export function ListingCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)]"
    >
      <div className="aspect-[4/3] animate-pulse bg-[var(--color-secondary)]" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-center justify-between gap-3">
          <span className="h-3 w-20 animate-pulse rounded-[var(--radius-full)] bg-[var(--color-surface-hover)]" />
          <span className="h-5 w-16 animate-pulse rounded-[var(--radius-full)] bg-[var(--color-surface-hover)]" />
        </div>
        <span className="h-4 w-full animate-pulse rounded-[var(--radius-sm)] bg-[var(--color-surface-hover)]" />
        <span className="h-4 w-2/3 animate-pulse rounded-[var(--radius-sm)] bg-[var(--color-surface-hover)]" />
        <span className="mt-1 h-6 w-28 animate-pulse rounded-[var(--radius-sm)] bg-[var(--color-surface-hover)]" />
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[var(--color-border)] pt-3">
          <span className="h-3 w-24 animate-pulse rounded-[var(--radius-full)] bg-[var(--color-surface-hover)]" />
          <span className="h-3 w-16 animate-pulse rounded-[var(--radius-full)] bg-[var(--color-surface-hover)]" />
        </div>
      </div>
    </div>
  )
}

export default function ListingGridSkeleton({
  count = 6,
  label = "Loading listings",
}: {
  count?: number
  label?: string
}) {
  return (
    <div role="status" aria-live="polite" aria-label={label}>
      <span className="sr-only">{label}</span>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: count }, (_, index) => (
          <ListingCardSkeleton key={index} />
        ))}
      </div>
    </div>
  )
}
