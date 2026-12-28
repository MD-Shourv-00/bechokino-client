"use client"

import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import { ArrowUpRight, Heart, MapPin, RotateCw, Trash2 } from "lucide-react"
import toast from "react-hot-toast"
import { ApiClientError } from "@/lib/api/client"
import { buyerApi } from "@/lib/api/buyer"
import { formatBdt } from "@/lib/utils"
import type { WishlistListing } from "@/types/buyer-dashboard"
import { SellerEmpty, SellerError, SellerLoading } from "@/components/seller/SellerUi"
import { ProductThumb, formatBuyerDate } from "@/components/buyer/BuyerUi"

function getMessage(error: unknown): string {
  return error instanceof ApiClientError ? error.message : "Could not load your wishlist."
}

export default function BuyerWishlistPage() {
  const [items, setItems] = useState<WishlistListing[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [removingId, setRemovingId] = useState<string | null>(null)

  const loadWishlist = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      setItems(await buyerApi.getWishlist())
    } catch (loadError) {
      setError(getMessage(loadError))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadWishlist()
  }, [loadWishlist])

  const removeItem = async (listing: WishlistListing) => {
    setRemovingId(listing.id)
    try {
      await buyerApi.removeWishlistItem(listing.id)
      setItems((current) => current.filter((item) => item.id !== listing.id))
      toast.success("Removed from your wishlist.")
    } catch (removeError) {
      toast.error(getMessage(removeError))
    } finally {
      setRemovingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)] [font-family:var(--font-mono)]">
            Saved for later
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
            My Wishlist
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-text-secondary)]">
            Active listings you have saved. Listings that are sold or no longer available are
            removed from this list automatically.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadWishlist()}
          className="bk-transition inline-flex h-10 w-fit cursor-pointer items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
        >
          <RotateCw className="size-4" aria-hidden="true" />
          Refresh
        </button>
      </div>

      {error && <SellerError message={error} onRetry={() => void loadWishlist()} />}

      {loading ? (
        <SellerLoading label="Loading your wishlist…" />
      ) : items.length === 0 ? (
        !error && (
          <SellerEmpty
            title="Your wishlist is empty"
            description="Tap the heart on any active listing to save it here and come back to it later."
          />
        )
      ) : (
        <>
          <p className="text-xs text-[var(--color-text-secondary)]">
            {items.length} saved {items.length === 1 ? "listing" : "listings"}
          </p>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((listing) => (
              <article
                key={listing.id}
                className="flex flex-col rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)]"
              >
                <div className="flex items-start gap-3">
                  <ProductThumb image={listing.images[0]} size="lg" alt="" />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/listings/${listing.id}`}
                      className="bk-transition line-clamp-2 text-sm font-bold text-[var(--color-text)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
                    >
                      {listing.title}
                    </Link>
                    <p className="mt-1 text-base font-bold text-[var(--color-price)]">
                      {formatBdt(listing.price)}
                    </p>
                    <span className="mt-1 inline-flex w-fit items-center rounded-[var(--radius-full)] bg-[var(--color-primary-light)] px-2 py-0.5 text-[11px] font-semibold capitalize text-[var(--color-primary)]">
                      {listing.condition}
                    </span>
                  </div>
                </div>

                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                  {listing.description}
                </p>

                <div className="mt-3 flex items-center gap-1.5 text-xs text-[var(--color-text-secondary)]">
                  <MapPin className="size-3.5 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                  <span className="truncate">{listing.location}</span>
                  <span aria-hidden="true">·</span>
                  <span className="shrink-0">Saved listing from {formatBuyerDate(listing.createdAt)}</span>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-[var(--color-border)] pt-4">
                  <Link
                    href={`/listings/${listing.id}`}
                    className="bk-transition inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-primary)] px-4 text-sm font-semibold text-[var(--color-text-inverse)] hover:bg-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
                  >
                    View details <ArrowUpRight className="size-4" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    disabled={removingId === listing.id}
                    onClick={() => void removeItem(listing)}
                    aria-label={`Remove ${listing.title} from wishlist`}
                    className="bk-transition inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-error)] hover:border-[var(--color-error)] hover:bg-[var(--color-error-light)] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
                  >
                    {removingId === listing.id ? (
                      <Heart className="size-4 animate-pulse" aria-hidden="true" />
                    ) : (
                      <Trash2 className="size-4" aria-hidden="true" />
                    )}
                    <span className="hidden sm:inline">
                      {removingId === listing.id ? "Removing…" : "Remove"}
                    </span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
