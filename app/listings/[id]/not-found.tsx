import Link from "next/link"
import { ArrowLeft, PackageOpen, Search } from "lucide-react"
import Navbar from "@/components/layout/Navbar"
import Footer from "@/components/layout/Footer"
import { getPublicNavCategories } from "@/lib/data/listings"

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)]"

export default async function ListingNotFound() {
  const categories = await getPublicNavCategories()

  return (
    <>
      <Navbar categories={categories} />
      <main
        id="main-content"
        className="bg-[var(--color-background)] py-16 sm:py-24"
      >
        <div className="bk-container">
          <div className="mx-auto flex max-w-lg flex-col items-center rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-12 text-center shadow-[var(--shadow-sm)]">
            <span className="inline-flex size-16 items-center justify-center rounded-[var(--radius-full)] bg-[var(--color-primary-light)] text-[var(--color-primary)]">
              <PackageOpen className="size-8" aria-hidden="true" />
            </span>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-primary)] [font-family:var(--font-mono)]">
              Error 404
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--color-text)]">
              Listing not found
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--color-text-secondary)]">
              This listing does not exist, may have been removed, or is not approved for public
              viewing yet. Only active, approved listings are visible on BechoKino.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/listings"
                className={`bk-transition inline-flex h-11 items-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-primary)] px-5 text-sm font-semibold text-[var(--color-text-inverse)] shadow-[var(--shadow-primary)] hover:bg-[var(--color-primary-hover)] ${focusRing}`}
              >
                <Search className="size-4" aria-hidden="true" />
                Browse listings
              </Link>
              <Link
                href="/"
                className={`bk-transition inline-flex h-11 items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-5 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] ${focusRing}`}
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                Back to home
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
