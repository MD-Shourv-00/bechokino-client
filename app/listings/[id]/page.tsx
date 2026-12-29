import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { headers } from "next/headers"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  ChevronRight,
  Eye,
  FolderOpen,
  MapPin,
  ShieldCheck,
  Star,
  Tag,
  UserRound,
} from "lucide-react"
import Navbar from "@/components/layout/Navbar"
import Footer from "@/components/layout/Footer"
import AiShoppingAssistant from "@/components/ai/AiShoppingAssistant"
import ProductCard from "@/components/shared/ProductCard"
import ListingGallery from "@/components/listings/ListingGallery"
import OrderNowPanel, { type ViewerRole } from "@/components/listings/OrderNowPanel"
import {
  CONDITION_LABELS,
  CONDITION_STYLES,
  focusRing,
} from "@/components/listings/listingUi"
import { ApiClientError } from "@/lib/api/client"
import { listingsApi, type PublicListingDetail } from "@/lib/api/listings"
import { auth } from "@/lib/auth"
import {
  formatListingDate,
  getPublicNavCategories,
  toMarketplaceListing,
} from "@/lib/data/listings"
import { cn, formatBdt } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Listing Details | BechoKino",
  description:
    "View photos, price, condition, description, seller information and related items for an approved pre-owned listing on BechoKino.",
}

interface ViewerInfo {
  role: ViewerRole
  userId: string | null
  banned: boolean
}

async function getViewer(): Promise<ViewerInfo> {
  try {
    const session = await auth.api.getSession({ headers: await headers() })
    const rawUser = session?.user as unknown as Record<string, unknown> | undefined
    if (!rawUser) {
      return { role: null, userId: null, banned: false }
    }
    const role: ViewerRole =
      rawUser.role === "buyer" || rawUser.role === "seller" || rawUser.role === "admin"
        ? rawUser.role
        : null
    return {
      role,
      userId: typeof rawUser.id === "string" ? rawUser.id : null,
      banned: rawUser.isBan === true || rawUser.isBanned === true,
    }
  } catch {
    return { role: null, userId: null, banned: false }
  }
}

function RatingStars({ average }: { average: number | null }) {
  const filled = average === null ? 0 : Math.round(average)
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          className={cn(
            "size-3.5",
            index < filled
              ? "fill-[var(--color-featured)] text-[var(--color-featured)]"
              : "text-[var(--color-border-strong)]",
          )}
        />
      ))}
    </span>
  )
}

export default async function ListingDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ payment?: string | string[] }>
}) {
  const [{ id }, resolvedSearchParams, categories, viewer] = await Promise.all([
    params,
    searchParams,
    getPublicNavCategories(),
    getViewer(),
  ])

  let listing: PublicListingDetail
  try {
    listing = await listingsApi.getPublicListing(id)
  } catch (error) {
    if (error instanceof ApiClientError && (error.status === 404 || error.status === 400)) {
      notFound()
    }
    throw error
  }

  const paymentValue = Array.isArray(resolvedSearchParams.payment)
    ? resolvedSearchParams.payment[0]
    : resolvedSearchParams.payment
  const paymentCancelled = paymentValue === "cancelled"

  const seller = listing.seller
  const sellerDisplayName = seller ? seller.businessName || seller.name : ""
  const canPurchase =
    viewer.role === "buyer" && !viewer.banned && seller?.id !== viewer.userId

  const categoryNameById = new Map<string, string>(
    categories.map((category) => [category.id, category.name]),
  )
  if (listing.category) {
    categoryNameById.set(listing.category.id, listing.category.name)
  }
  const relatedListings = listing.related.map((item) =>
    toMarketplaceListing(item, categoryNameById),
  )

  const categoryHref =
    listing.category && listing.category.slug
      ? `/listings?category=${encodeURIComponent(listing.category.slug)}`
      : "/listings"

  return (
    <>
      <Navbar categories={categories} />

      <main
        id="main-content"
        className="bg-[var(--color-background)] py-6 sm:py-8 lg:py-10"
      >
        <div className="bk-container">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/listings"
              className={cn(
                "bk-transition inline-flex items-center gap-2 rounded-[var(--radius-sm)] text-sm font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] sm:hidden",
                focusRing,
              )}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              All listings
            </Link>

            <nav
              aria-label="Breadcrumb"
              className="hidden min-w-0 flex-wrap items-center gap-1.5 text-sm text-[var(--color-text-secondary)] sm:flex"
            >
              <Link
                href="/"
                className={cn(
                  "bk-transition rounded-[var(--radius-sm)] hover:text-[var(--color-primary)]",
                  focusRing,
                )}
              >
                Home
              </Link>
              <ChevronRight className="size-3.5 shrink-0 text-[var(--color-text-muted)]" aria-hidden="true" />
              <Link
                href="/listings"
                className={cn(
                  "bk-transition rounded-[var(--radius-sm)] hover:text-[var(--color-primary)]",
                  focusRing,
                )}
              >
                Listings
              </Link>
              {listing.category && (
                <>
                  <ChevronRight className="size-3.5 shrink-0 text-[var(--color-text-muted)]" aria-hidden="true" />
                  <Link
                    href={categoryHref}
                    className={cn(
                      "bk-transition rounded-[var(--radius-sm)] hover:text-[var(--color-primary)]",
                      focusRing,
                    )}
                  >
                    {listing.category.name}
                  </Link>
                </>
              )}
              <ChevronRight className="size-3.5 shrink-0 text-[var(--color-text-muted)]" aria-hidden="true" />
              <span
                aria-current="page"
                className="max-w-[16rem] truncate font-medium text-[var(--color-text)] lg:max-w-xs"
              >
                {listing.title}
              </span>
            </nav>
          </div>

          <div className="mt-5 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
            <div className="min-w-0 space-y-6">
              <ListingGallery images={listing.images} title={listing.title} />

              <section
                aria-labelledby="listing-title"
                className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "shrink-0 rounded-[var(--radius-full)] px-2.5 py-0.5 text-[11px] font-semibold",
                      CONDITION_STYLES[listing.condition],
                    )}
                  >
                    {CONDITION_LABELS[listing.condition]}
                  </span>
                  {listing.isFeatured && (
                    <span className="inline-flex items-center gap-1 rounded-[var(--radius-full)] bg-[var(--color-featured-light)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-warning)]">
                      <Star className="size-3 fill-current text-[var(--color-featured)]" aria-hidden="true" />
                      Featured
                    </span>
                  )}
                  {listing.category && (
                    <Link
                      href={categoryHref}
                      className={cn(
                        "bk-transition inline-flex items-center gap-1.5 rounded-[var(--radius-full)] border border-[var(--color-border)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]",
                        focusRing,
                      )}
                    >
                      <FolderOpen className="size-3" aria-hidden="true" />
                      {listing.category.name}
                    </Link>
                  )}
                </div>

                <h1
                  id="listing-title"
                  className="mt-3 text-2xl font-bold leading-tight tracking-tight text-[var(--color-text)] sm:text-3xl"
                >
                  {listing.title}
                </h1>

                <p className="mt-3 text-2xl font-bold tracking-tight text-[var(--color-price)] [font-family:var(--font-heading)] sm:text-3xl">
                  {formatBdt(listing.price)}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-[var(--color-text-secondary)]">
                  <span className="inline-flex min-w-0 items-center gap-1.5">
                    <MapPin className="size-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                    <span className="truncate">{listing.location}</span>
                  </span>
                  {listing.createdAt && (
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="size-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                      Listed {formatListingDate(listing.createdAt)}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5">
                    <Eye className="size-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                    {listing.views.toLocaleString("en-IN")} {listing.views === 1 ? "view" : "views"}
                  </span>
                </div>

                <div className="mt-5 border-t border-[var(--color-border)] pt-5">
                  <h2 className="text-base font-semibold text-[var(--color-text)]">
                    Description
                  </h2>
                  <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
                    {listing.description}
                  </p>
                </div>

                <dl className="mt-6 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-background)] p-3.5">
                    <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                      <FolderOpen className="size-3.5" aria-hidden="true" />
                      Category
                    </dt>
                    <dd className="mt-1.5 text-sm font-semibold text-[var(--color-text)]">
                      {listing.category?.name ?? "Uncategorized"}
                    </dd>
                  </div>
                  <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-background)] p-3.5">
                    <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                      <Tag className="size-3.5" aria-hidden="true" />
                      Condition
                    </dt>
                    <dd className="mt-1.5 text-sm font-semibold text-[var(--color-text)]">
                      {CONDITION_LABELS[listing.condition]}
                    </dd>
                  </div>
                  <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-background)] p-3.5">
                    <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                      <MapPin className="size-3.5" aria-hidden="true" />
                      Location
                    </dt>
                    <dd className="mt-1.5 break-words text-sm font-semibold text-[var(--color-text)]">
                      {listing.location}
                    </dd>
                  </div>
                  <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-background)] p-3.5">
                    <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                      <CalendarDays className="size-3.5" aria-hidden="true" />
                      Listed on
                    </dt>
                    <dd className="mt-1.5 text-sm font-semibold text-[var(--color-text)]">
                      {formatListingDate(listing.createdAt) || "Not available"}
                    </dd>
                  </div>
                </dl>
              </section>

              <section
                aria-labelledby="seller-heading"
                className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6"
              >
                <h2 id="seller-heading" className="text-base font-semibold text-[var(--color-text)]">
                  Seller information
                </h2>

                {seller ? (
                  <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
                    <span className="relative inline-flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-full)] bg-[var(--color-primary-light)] text-lg font-bold text-[var(--color-primary)]">
                      {seller.image ? (
                        <Image
                          src={seller.image}
                          alt={`${sellerDisplayName} profile photo`}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      ) : (
                        <UserRound className="size-6" aria-hidden="true" />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-base font-semibold text-[var(--color-text)]">
                        {sellerDisplayName}
                        {!seller.businessName && (
                          <span className="sr-only"> (seller)</span>
                        )}
                      </p>
                      {seller.businessName && (
                        <p className="mt-0.5 text-sm text-[var(--color-text-secondary)]">
                          Contact: {seller.name}
                        </p>
                      )}

                      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[var(--color-text-secondary)]">
                        <RatingStars average={seller.rating.average} />
                        {seller.rating.count > 0 && seller.rating.average !== null ? (
                          <span>
                            <span className="font-semibold text-[var(--color-text)]">
                              {seller.rating.average.toFixed(1)}
                            </span>{" "}
                            ({seller.rating.count}{" "}
                            {seller.rating.count === 1 ? "review" : "reviews"})
                          </span>
                        ) : (
                          <span>No seller reviews yet</span>
                        )}
                      </div>

                      {seller.memberSince && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]">
                          <CalendarDays className="size-3.5" aria-hidden="true" />
                          Member since {formatListingDate(seller.memberSince)}
                        </p>
                      )}

                      {seller.businessDescription && (
                        <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-[var(--color-text-secondary)]">
                          {seller.businessDescription}
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-[var(--color-text-muted)]">
                    Seller information is currently unavailable.
                  </p>
                )}
              </section>
            </div>

            <aside className="space-y-5 lg:sticky lg:top-24">
              <OrderNowPanel
                listingId={listing.id}
                listingTitle={listing.title}
                price={listing.price}
                viewerRole={viewer.role}
                canPurchase={canPurchase}
                paymentCancelled={paymentCancelled}
              />

              <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-5">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">
                  <ShieldCheck className="size-4 text-[var(--color-primary)]" aria-hidden="true" />
                  Safe shopping tips
                </h2>
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                  <li>Complete payments through the secure checkout only.</li>
                  <li>Review the listing description and photos before ordering.</li>
                  <li>Check the item as soon as it arrives and mark it delivered once received.</li>
                </ul>
              </div>
            </aside>
          </div>

          {relatedListings.length > 0 && (
            <section
              aria-labelledby="related-heading"
              className="mt-12 border-t border-[var(--color-border)] pt-8"
            >
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-primary)] [font-family:var(--font-mono)]">
                    More like this
                  </p>
                  <h2
                    id="related-heading"
                    className="mt-1.5 text-2xl font-bold tracking-tight text-[var(--color-text)]"
                  >
                    Related listings
                  </h2>
                </div>
                <Link
                  href={categoryHref}
                  className={cn(
                    "bk-transition inline-flex items-center gap-1.5 rounded-[var(--radius-full)] px-3 py-1.5 text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]",
                    focusRing,
                  )}
                >
                  View all
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {relatedListings.map((related) => (
                  <ProductCard key={related.id} listing={related} />
                ))}
              </div>
            </section>
          )}

          <div className="mt-10 sm:hidden">
            <Link
              href="/listings"
              className={cn(
                "bk-transition inline-flex h-11 items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-5 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]",
                focusRing,
              )}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to all listings
            </Link>
          </div>
        </div>
      </main>

      <Footer />
      <AiShoppingAssistant />
    </>
  )
}
