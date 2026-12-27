import Link from "next/link"
import { ArrowRight, CheckCircle2, Plus, Search, Sparkles } from "lucide-react"
import HeroVisual from "@/components/home/HeroVisual"
import type { MarketplaceCategory, MarketplaceListing } from "@/types/marketplace"

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)]"

const TRUST_POINTS = ["Verified sellers", "Moderated listings", "Secure payments"]

interface HeroSectionProps {
  categories: MarketplaceCategory[]
  previewListing?: MarketplaceListing
}

export default function HeroSection({ categories, previewListing }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden border-b border-[var(--color-border)] bg-[var(--color-background)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 size-72 rounded-full bg-[var(--color-secondary)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/3 size-56 rounded-full bg-[var(--color-primary-light)]"
      />

      <div className="bk-container relative grid items-center gap-12 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:py-16 xl:py-20">
        <div>
          <p className="inline-flex items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-primary)] shadow-[var(--shadow-sm)]">
            <Sparkles className="size-3.5" aria-hidden="true" />
            Bangladesh&apos;s friendly second-hand marketplace
          </p>

          <h1 className="mt-5 text-4xl font-bold leading-[1.08] tracking-tight text-[var(--color-text)] sm:text-5xl xl:text-[3.5rem]">
            Give pre-loved things a{" "}
            <span className="relative inline-block text-[var(--color-primary)] after:absolute after:-bottom-1 after:left-0 after:h-1 after:w-full after:rounded-[var(--radius-full)] after:bg-[var(--color-accent)]">
              new story.
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--color-text-secondary)] sm:text-lg">
            Buy and sell quality pre-owned products from people near you. From
            smartphones and furniture to bikes and books — find a good deal or
            turn the things you no longer use into cash.
          </p>

          <form
            action="/listings"
            method="get"
            role="search"
            className="mt-7 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-2 shadow-[var(--shadow-md)]"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative min-w-0 flex-1">
                <label htmlFor="hero-search" className="sr-only">
                  Search listings
                </label>
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                <input
                  id="hero-search"
                  name="q"
                  type="search"
                  placeholder="What are you looking for?"
                  autoComplete="off"
                  className="h-12 w-full rounded-[var(--radius-md)] bg-transparent pl-11 pr-3 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none sm:text-base"
                />
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="hero-category" className="sr-only">
                  Category
                </label>
                <select
                  id="hero-category"
                  name="category"
                  defaultValue=""
                  className="bk-transition h-12 min-w-0 flex-1 cursor-pointer rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm text-[var(--color-text)] hover:border-[var(--color-border-strong)] focus:border-[var(--color-border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-border-focus)] sm:w-36 sm:flex-none lg:w-32 xl:w-40"
                >
                  <option value="">All categories</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.slug}>
                      {category.name}
                    </option>
                  ))}
                </select>

                <button
                  type="submit"
                  className={`bk-transition inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-5 text-sm font-semibold text-[var(--color-text-inverse)] shadow-[var(--shadow-primary)] hover:bg-[var(--color-primary-hover)] active:bg-[var(--color-primary-active)] ${focusRing}`}
                >
                  <Search className="size-4 sm:hidden" aria-hidden="true" />
                  <span>Search</span>
                </button>
              </div>
            </div>
          </form>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/listings"
              className={`bk-transition inline-flex h-12 items-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-accent)] px-6 text-sm font-semibold text-[var(--color-text-inverse)] shadow-[var(--shadow-sm)] hover:bg-[var(--color-accent-hover)] ${focusRing}`}
            >
              Explore Products
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/become-seller"
              className={`bk-transition inline-flex h-12 items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-primary)] bg-[var(--color-surface)] px-6 text-sm font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary-light)] ${focusRing}`}
            >
              <Plus className="size-4" aria-hidden="true" />
              Start Selling
            </Link>
          </div>

          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[var(--color-text-secondary)]">
            {TRUST_POINTS.map((point) => (
              <li key={point} className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="size-4 text-[var(--color-success)]" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        {previewListing && (
          <div className="lg:pl-2">
            <HeroVisual listing={previewListing} />
          </div>
        )}
      </div>
    </section>
  )
}
