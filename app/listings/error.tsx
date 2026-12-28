"use client"

import Link from "next/link"
import { AlertCircle, RefreshCw } from "lucide-react"

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)]"

export default function ListingsError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <section className="bg-[var(--color-background)] py-16 sm:py-24">
      <div className="bk-container">
        <div
          role="alert"
          className="mx-auto flex max-w-lg flex-col items-center rounded-[var(--radius-lg)] border border-[var(--color-error)] bg-[var(--color-surface)] px-6 py-12 text-center shadow-[var(--shadow-sm)]"
        >
          <span className="inline-flex size-14 items-center justify-center rounded-[var(--radius-full)] bg-[var(--color-error-light)] text-[var(--color-error)]">
            <AlertCircle className="size-7" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-2xl font-bold text-[var(--color-text)]">
            Listings could not be loaded
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--color-text-secondary)]">
            The marketplace service may be temporarily unavailable. Check your connection and try
            again.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={reset}
              className={`bk-transition inline-flex h-11 cursor-pointer items-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-primary)] px-5 text-sm font-semibold text-[var(--color-text-inverse)] shadow-[var(--shadow-primary)] hover:bg-[var(--color-primary-hover)] ${focusRing}`}
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Try again
            </button>
            <Link
              href="/listings"
              className={`bk-transition inline-flex h-11 items-center rounded-[var(--radius-full)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-5 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] ${focusRing}`}
            >
              Back to listings
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
