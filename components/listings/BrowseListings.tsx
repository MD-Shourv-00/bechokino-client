"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import {
  AlertCircle,
  PackageOpen,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react"
import ProductCard from "@/components/shared/ProductCard"
import Pagination from "@/components/listings/Pagination"
import ListingGridSkeleton from "@/components/listings/ListingGridSkeleton"
import {
  CONDITION_LABELS,
  CONDITION_OPTIONS,
  focusRing,
} from "@/components/listings/listingUi"
import { categoriesApi, type CategoryDto } from "@/lib/api/categories"
import { listingsApi, type PublicListingDto, type PublicListingSort } from "@/lib/api/listings"
import { toMarketplaceListing } from "@/lib/data/listings"
import type { PageMeta } from "@/types/seller-dashboard"
import type { ListingCondition } from "@/types/marketplace"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 12

const SORT_OPTIONS: Array<{ value: PublicListingSort; label: string }> = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "popular", label: "Most popular" },
]

const selectClass =
  "bk-transition h-11 w-full cursor-pointer rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] hover:border-[var(--color-border-strong)] focus:border-[var(--color-border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-border-focus)]"

const inputClass =
  "bk-transition h-11 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] hover:border-[var(--color-border-strong)] focus:border-[var(--color-border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-border-focus)]"

type ListingsStatus = "loading" | "success" | "error"

interface ListingsState {
  status: ListingsStatus
  items: PublicListingDto[]
  meta: PageMeta | null
  error: string | null
  invalidCategory: boolean
}

function parsePositiveInt(value: string | null, minimum = 1): number | undefined {
  if (!value || !/^\d+$/.test(value.trim())) return undefined
  const parsed = Number(value.trim())
  return Number.isSafeInteger(parsed) && parsed >= minimum ? parsed : undefined
}

function parsePriceDraft(raw: string): number | undefined | null {
  const trimmed = raw.trim()
  if (!trimmed) return undefined
  if (!/^\d+$/.test(trimmed)) return null
  const parsed = Number(trimmed)
  return Number.isSafeInteger(parsed) && parsed >= 1 ? parsed : null
}

export default function BrowseListings() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const searchKey = searchParams.toString()
  const query = useMemo(() => new URLSearchParams(searchKey), [searchKey])

  const q = (query.get("q") ?? "").trim()
  const categorySlug = (query.get("category") ?? "").trim()
  const conditionRaw = query.get("condition") ?? ""
  const condition = (CONDITION_OPTIONS as string[]).includes(conditionRaw)
    ? (conditionRaw as ListingCondition)
    : undefined
  const sortRaw = query.get("sort") ?? ""
  const sort: PublicListingSort = SORT_OPTIONS.some((option) => option.value === sortRaw)
    ? (sortRaw as PublicListingSort)
    : "newest"
  const page = parsePositiveInt(query.get("page")) ?? 1
  const minPrice = parsePositiveInt(query.get("minPrice"))
  const maxPrice = parsePositiveInt(query.get("maxPrice"))

  const [categories, setCategories] = useState<CategoryDto[] | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const [state, setState] = useState<ListingsState>({
    status: "loading",
    items: [],
    meta: null,
    error: null,
    invalidCategory: false,
  })

  const [priceError, setPriceError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    categoriesApi
      .getCategories()
      .then((list) => {
        if (!cancelled) setCategories(list)
      })
      .catch(() => {
        if (!cancelled) setCategories([])
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (categories === null) return
    let cancelled = false

    const load = async () => {
      setState((previous) => ({ ...previous, status: "loading", error: null }))

      const matchedCategory = categorySlug
        ? categories.find(
            (category) => category.slug === categorySlug || category.id === categorySlug,
          )
        : undefined

      if (categorySlug && !matchedCategory) {
        if (!cancelled) {
          setState({
            status: "success",
            items: [],
            meta: { page: 1, limit: PAGE_SIZE, total: 0, totalPages: 0 },
            error: null,
            invalidCategory: true,
          })
        }
        return
      }

      if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
        if (!cancelled) {
          setState({
            status: "error",
            items: [],
            meta: null,
            error: "Minimum price cannot be greater than maximum price.",
            invalidCategory: false,
          })
        }
        return
      }

      try {
        const result = await listingsApi.getPublicListings({
          q: q || undefined,
          categoryId: matchedCategory?.id,
          minPrice,
          maxPrice,
          condition,
          sort,
          page,
          limit: PAGE_SIZE,
        })
        if (cancelled) return
        setState({
          status: "success",
          items: result.items,
          meta: result.meta ?? {
            page,
            limit: PAGE_SIZE,
            total: result.items.length,
            totalPages: result.items.length > 0 ? 1 : 0,
          },
          error: null,
          invalidCategory: false,
        })
      } catch (error) {
        if (cancelled) return
        setState({
          status: "error",
          items: [],
          meta: null,
          error: error instanceof Error ? error.message : "Could not load listings.",
          invalidCategory: false,
        })
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [categories, categorySlug, condition, maxPrice, minPrice, page, q, reloadKey, sort])

  const goTo = useCallback(
    (changes: Record<string, string | number | undefined>, keepPage = false) => {
      const params = new URLSearchParams(searchKey)
      for (const [key, value] of Object.entries(changes)) {
        if (value === undefined || value === "") {
          params.delete(key)
        } else {
          params.set(key, String(value))
        }
      }
      if (!keepPage) {
        params.delete("page")
      }
      const serialized = params.toString()
      router.replace(serialized ? `${pathname}?${serialized}` : pathname, { scroll: false })
    },
    [pathname, router, searchKey],
  )

  const resetFilters = useCallback(() => {
    setPriceError(null)
    router.replace(pathname, { scroll: false })
  }, [pathname, router])

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = new FormData(event.currentTarget).get("q")
    const term = typeof value === "string" ? value.trim() : ""
    goTo({ q: term || undefined })
  }

  const handlePriceSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const rawMin = formData.get("minPrice")
    const rawMax = formData.get("maxPrice")
    const nextMin = parsePriceDraft(typeof rawMin === "string" ? rawMin : "")
    const nextMax = parsePriceDraft(typeof rawMax === "string" ? rawMax : "")
    if (nextMin === null || nextMax === null) {
      setPriceError("Enter whole numbers greater than 0.")
      return
    }
    if (nextMin !== undefined && nextMax !== undefined && nextMin > nextMax) {
      setPriceError("Minimum price cannot be greater than maximum price.")
      return
    }
    setPriceError(null)
    goTo({ minPrice: nextMin, maxPrice: nextMax })
  }

  const handlePageChange = (nextPage: number) => {
    goTo({ page: nextPage <= 1 ? undefined : nextPage }, true)
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" })
    }
  }

  const selectedCategory = categories?.find(
    (category) => category.slug === categorySlug || category.id === categorySlug,
  )

  const categoryNameById = useMemo(
    () => new Map((categories ?? []).map((category) => [category.id, category.name])),
    [categories],
  )

  const activeFilterCount = [
    q.length > 0,
    categorySlug.length > 0,
    condition !== undefined,
    minPrice !== undefined,
    maxPrice !== undefined,
    sort !== "newest",
  ].filter(Boolean).length

  const total = state.meta?.total ?? 0
  const totalPages = state.meta?.totalPages ?? 0
  const currentPage = state.meta?.page ?? page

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

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-8">
          <aside
            id="listings-filter-panel"
            aria-label="Listing filters"
            className={cn(
              "rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5 lg:sticky lg:top-24 lg:block",
              filtersOpen ? "block" : "hidden",
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[var(--color-text)]">Filters</h2>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className={cn(
                    "bk-transition cursor-pointer rounded-[var(--radius-sm)] text-xs font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]",
                    focusRing,
                  )}
                >
                  Clear all
                </button>
              )}
            </div>

            <div className="mt-5 space-y-5">
              <form onSubmit={handleSearchSubmit} role="search">
                <label
                  htmlFor="listings-search"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]"
                >
                  Search
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[var(--color-text-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    key={`listings-search-${q}`}
                    id="listings-search"
                    name="q"
                    type="search"
                    defaultValue={q}
                    placeholder="Title or description"
                    autoComplete="off"
                    className={cn(inputClass, "pl-10 pr-16")}
                  />
                  <button
                    type="submit"
                    className={cn(
                      "bk-transition absolute right-1.5 top-1/2 h-8 -translate-y-1/2 cursor-pointer rounded-[var(--radius-full)] bg-[var(--color-primary)] px-3.5 text-xs font-semibold text-[var(--color-text-inverse)] hover:bg-[var(--color-primary-hover)]",
                      focusRing,
                    )}
                  >
                    Search
                  </button>
                </div>
              </form>

              <div>
                <label
                  htmlFor="listings-category"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]"
                >
                  Category
                </label>
                <select
                  id="listings-category"
                  value={selectedCategory?.slug ?? ""}
                  onChange={(event) => goTo({ category: event.target.value || undefined })}
                  className={selectClass}
                >
                  <option value="">All categories</option>
                  {(categories ?? []).map((category) => (
                    <option key={category.id} value={category.slug}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="listings-condition"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]"
                >
                  Condition
                </label>
                <select
                  id="listings-condition"
                  value={condition ?? ""}
                  onChange={(event) => goTo({ condition: event.target.value || undefined })}
                  className={selectClass}
                >
                  <option value="">Any condition</option>
                  {CONDITION_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {CONDITION_LABELS[option]}
                    </option>
                  ))}
                </select>
              </div>

              <form onSubmit={handlePriceSubmit}>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
                  Price range (৳)
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="listings-min-price" className="sr-only">
                      Minimum price in BDT
                    </label>
                    <input
                      key={`listings-min-price-${minPrice ?? ""}`}
                      id="listings-min-price"
                      name="minPrice"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      step={1}
                      defaultValue={minPrice !== undefined ? String(minPrice) : ""}
                      placeholder="Min"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="listings-max-price" className="sr-only">
                      Maximum price in BDT
                    </label>
                    <input
                      key={`listings-max-price-${maxPrice ?? ""}`}
                      id="listings-max-price"
                      name="maxPrice"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      step={1}
                      defaultValue={maxPrice !== undefined ? String(maxPrice) : ""}
                      placeholder="Max"
                      className={inputClass}
                    />
                  </div>
                </div>
                {priceError && (
                  <p role="alert" className="mt-2 text-xs font-medium text-[var(--color-error)]">
                    {priceError}
                  </p>
                )}
                <button
                  type="submit"
                  className={cn(
                    "bk-transition mt-3 inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-[var(--radius-full)] border border-[var(--color-primary)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary-light)]",
                    focusRing,
                  )}
                >
                  Apply price range
                </button>
              </form>
            </div>
          </aside>

          <div className="min-w-0">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p
                aria-live="polite"
                className="text-sm font-medium text-[var(--color-text-secondary)]"
              >
                {state.status === "loading"
                  ? "Loading listings..."
                  : state.status === "error"
                    ? "Listings could not be loaded."
                    : `${total.toLocaleString("en-IN")} ${total === 1 ? "listing" : "listings"} found`}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFiltersOpen((open) => !open)}
                  aria-expanded={filtersOpen}
                  aria-controls="listings-filter-panel"
                  className={cn(
                    "bk-transition inline-flex h-11 cursor-pointer items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] lg:hidden",
                    focusRing,
                  )}
                >
                  {filtersOpen ? (
                    <X className="size-4" aria-hidden="true" />
                  ) : (
                    <SlidersHorizontal className="size-4" aria-hidden="true" />
                  )}
                  Filters
                  {activeFilterCount > 0 && (
                    <span className="inline-flex size-5 items-center justify-center rounded-[var(--radius-full)] bg-[var(--color-primary)] text-[11px] font-bold text-[var(--color-text-inverse)]">
                      {activeFilterCount}
                    </span>
                  )}
                </button>

                <div className="flex min-w-0 flex-1 items-center gap-2 sm:flex-none">
                  <label htmlFor="listings-sort" className="sr-only">
                    Sort listings
                  </label>
                  <select
                    id="listings-sort"
                    value={sort}
                    onChange={(event) =>
                      goTo({
                        sort: event.target.value === "newest" ? undefined : event.target.value,
                      })
                    }
                    className={cn(selectClass, "sm:w-52")}
                  >
                    {SORT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {activeFilterCount > 0 && state.status === "success" && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {q && (
                  <FilterChip label={`Search: ${q}`} onRemove={() => goTo({ q: undefined })} />
                )}
                {selectedCategory && (
                  <FilterChip
                    label={selectedCategory.name}
                    onRemove={() => goTo({ category: undefined })}
                  />
                )}
                {condition && (
                  <FilterChip
                    label={CONDITION_LABELS[condition]}
                    onRemove={() => goTo({ condition: undefined })}
                  />
                )}
                {(minPrice !== undefined || maxPrice !== undefined) && (
                  <FilterChip
                    label={`Price: ${minPrice !== undefined ? formatPrice(minPrice) : "Any"} – ${
                      maxPrice !== undefined ? formatPrice(maxPrice) : "Any"
                    }`}
                    onRemove={() => goTo({ minPrice: undefined, maxPrice: undefined })}
                  />
                )}
                {sort !== "newest" && (
                  <FilterChip
                    label={SORT_OPTIONS.find((option) => option.value === sort)?.label ?? sort}
                    onRemove={() => goTo({ sort: undefined })}
                  />
                )}
              </div>
            )}

            <div className="mt-6">
              {state.status === "loading" && <ListingGridSkeleton count={6} />}

              {state.status === "error" && (
                <div
                  role="alert"
                  className="flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-[var(--color-error)] bg-[var(--color-surface)] px-6 py-14 text-center"
                >
                  <span className="inline-flex size-14 items-center justify-center rounded-[var(--radius-full)] bg-[var(--color-error-light)] text-[var(--color-error)]">
                    <AlertCircle className="size-7" aria-hidden="true" />
                  </span>
                  <h2 className="mt-4 text-lg font-semibold text-[var(--color-text)]">
                    Could not load listings
                  </h2>
                  <p className="mt-1 max-w-md text-sm text-[var(--color-text-secondary)]">
                    {state.error ?? "Something went wrong. Please try again."}
                  </p>
                  <button
                    type="button"
                    onClick={() => setReloadKey((key) => key + 1)}
                    className={cn(
                      "bk-transition mt-5 inline-flex h-11 cursor-pointer items-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-primary)] px-5 text-sm font-semibold text-[var(--color-text-inverse)] shadow-[var(--shadow-primary)] hover:bg-[var(--color-primary-hover)]",
                      focusRing,
                    )}
                  >
                    <RefreshCw className="size-4" aria-hidden="true" />
                    Try again
                  </button>
                </div>
              )}

              {state.status === "success" && state.items.length === 0 && (
                <div className="flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface)] px-6 py-14 text-center">
                  <span className="inline-flex size-14 items-center justify-center rounded-[var(--radius-full)] bg-[var(--color-primary-light)] text-[var(--color-primary)]">
                    <PackageOpen className="size-7" aria-hidden="true" />
                  </span>
                  <h2 className="mt-4 text-lg font-semibold text-[var(--color-text)]">
                    {state.invalidCategory ? "Category not found" : "No listings found"}
                  </h2>
                  <p className="mt-1 max-w-md text-sm text-[var(--color-text-secondary)]">
                    {state.invalidCategory
                      ? "We could not find that category. Try browsing all listings instead."
                      : activeFilterCount > 0
                        ? "No approved listings match your search and filters. Try adjusting or clearing them."
                        : "There are no approved listings yet. Check back soon for new items."}
                  </p>
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className={cn(
                        "bk-transition mt-5 inline-flex h-11 cursor-pointer items-center rounded-[var(--radius-full)] bg-[var(--color-primary)] px-5 text-sm font-semibold text-[var(--color-text-inverse)] shadow-[var(--shadow-primary)] hover:bg-[var(--color-primary-hover)]",
                        focusRing,
                      )}
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              )}

              {state.status === "success" && state.items.length > 0 && (
                <>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {state.items.map((listing, index) => (
                      <ProductCard
                        key={listing.id}
                        listing={toMarketplaceListing(listing, categoryNameById)}
                        priority={index < 3}
                      />
                    ))}
                  </div>
                  <Pagination
                    page={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function formatPrice(value: number): string {
  return `\u09F3${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(value)}`
}

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] py-1 pl-3 pr-1.5 text-xs font-medium text-[var(--color-text-secondary)]">
      <span className="truncate">{label}</span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove filter ${label}`}
        className={cn(
          "bk-transition inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-full)] text-[var(--color-text-muted)] hover:bg-[var(--color-primary-light)] hover:text-[var(--color-primary)]",
          focusRing,
        )}
      >
        <X className="size-3" aria-hidden="true" />
      </button>
    </span>
  )
}
