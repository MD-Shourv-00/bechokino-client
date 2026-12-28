export default function ListingDetailLoading() {
  return (
    <main
      id="main-content"
      aria-busy="true"
      aria-label="Loading listing details"
      className="bg-[var(--color-background)] py-6 sm:py-8 lg:py-10"
    >
      <div className="bk-container" aria-hidden="true">
        <span className="block h-4 w-56 animate-pulse rounded-[var(--radius-full)] bg-[var(--color-surface-hover)]" />

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
          <div className="min-w-0 space-y-6">
            <div className="aspect-[4/3] w-full animate-pulse rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface-hover)]" />

            <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
              <div className="flex gap-2">
                <span className="h-5 w-16 animate-pulse rounded-[var(--radius-full)] bg-[var(--color-surface-hover)]" />
                <span className="h-5 w-20 animate-pulse rounded-[var(--radius-full)] bg-[var(--color-surface-hover)]" />
              </div>
              <span className="mt-4 block h-8 w-3/4 animate-pulse rounded-[var(--radius-sm)] bg-[var(--color-surface-hover)]" />
              <span className="mt-4 block h-8 w-36 animate-pulse rounded-[var(--radius-sm)] bg-[var(--color-surface-hover)]" />
              <div className="mt-5 flex flex-wrap gap-4">
                <span className="h-4 w-28 animate-pulse rounded-[var(--radius-full)] bg-[var(--color-surface-hover)]" />
                <span className="h-4 w-36 animate-pulse rounded-[var(--radius-full)] bg-[var(--color-surface-hover)]" />
                <span className="h-4 w-20 animate-pulse rounded-[var(--radius-full)] bg-[var(--color-surface-hover)]" />
              </div>
              <div className="mt-6 space-y-2 border-t border-[var(--color-border)] pt-5">
                <span className="block h-4 w-32 animate-pulse rounded-[var(--radius-full)] bg-[var(--color-surface-hover)]" />
                <span className="block h-4 w-full animate-pulse rounded-[var(--radius-sm)] bg-[var(--color-surface-hover)]" />
                <span className="block h-4 w-11/12 animate-pulse rounded-[var(--radius-sm)] bg-[var(--color-surface-hover)]" />
                <span className="block h-4 w-2/3 animate-pulse rounded-[var(--radius-sm)] bg-[var(--color-surface-hover)]" />
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {Array.from({ length: 4 }, (_, index) => (
                  <span
                    key={index}
                    className="block h-20 animate-pulse rounded-[var(--radius-md)] bg-[var(--color-surface-hover)]"
                  />
                ))}
              </div>
            </div>

            <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
              <span className="block h-5 w-40 animate-pulse rounded-[var(--radius-sm)] bg-[var(--color-surface-hover)]" />
              <div className="mt-4 flex items-start gap-4">
                <span className="size-14 shrink-0 animate-pulse rounded-[var(--radius-full)] bg-[var(--color-surface-hover)]" />
                <div className="flex-1 space-y-2">
                  <span className="block h-5 w-40 animate-pulse rounded-[var(--radius-sm)] bg-[var(--color-surface-hover)]" />
                  <span className="block h-4 w-28 animate-pulse rounded-[var(--radius-sm)] bg-[var(--color-surface-hover)]" />
                  <span className="block h-4 w-full animate-pulse rounded-[var(--radius-sm)] bg-[var(--color-surface-hover)]" />
                </div>
              </div>
            </div>
          </div>

          <aside className="space-y-5">
            <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
              <span className="block h-3 w-14 animate-pulse rounded-[var(--radius-full)] bg-[var(--color-surface-hover)]" />
              <span className="mt-3 block h-9 w-40 animate-pulse rounded-[var(--radius-sm)] bg-[var(--color-surface-hover)]" />
              <span className="mt-5 block h-12 w-full animate-pulse rounded-[var(--radius-full)] bg-[var(--color-surface-hover)]" />
              <span className="mt-4 block h-3 w-3/4 animate-pulse rounded-[var(--radius-full)] bg-[var(--color-surface-hover)]" />
            </div>
            <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-5">
              <span className="block h-4 w-36 animate-pulse rounded-[var(--radius-sm)] bg-[var(--color-surface-hover)]" />
              <div className="mt-3 space-y-2">
                <span className="block h-3 w-full animate-pulse rounded-[var(--radius-full)] bg-[var(--color-surface-hover)]" />
                <span className="block h-3 w-5/6 animate-pulse rounded-[var(--radius-full)] bg-[var(--color-surface-hover)]" />
                <span className="block h-3 w-4/6 animate-pulse rounded-[var(--radius-full)] bg-[var(--color-surface-hover)]" />
              </div>
            </div>
          </aside>
        </div>

        <span className="sr-only">Loading listing details…</span>
      </div>
    </main>
  )
}
