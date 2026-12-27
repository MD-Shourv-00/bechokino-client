"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useCallback, useEffect, useState } from "react"
import { ArrowLeft, LockKeyhole } from "lucide-react"
import ListingForm from "@/components/seller/ListingForm"
import { SellerError, SellerLoading } from "@/components/seller/SellerUi"
import { sellerApi, SellerApiError } from "@/lib/api/seller"
import type { SellerListing } from "@/types/seller-dashboard"

export default function EditSellerListingPage() {
  const params = useParams<{ listingId: string }>()
  const listingId = params.listingId
  const [listing, setListing] = useState<SellerListing | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const loadListing = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      setListing(await sellerApi.getListing(listingId))
    } catch (loadError) {
      setError(loadError instanceof SellerApiError ? loadError.message : "Could not load this listing.")
    } finally {
      setLoading(false)
    }
  }, [listingId])

  useEffect(() => {
    void loadListing()
  }, [loadListing])

  if (loading) return <SellerLoading label="Loading listing…" />

  return (
    <div className="space-y-6">
      <Link href="/dashboard/seller/listings" className="bk-transition inline-flex items-center gap-2 rounded-[var(--radius-sm)] text-sm font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]">
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to listings
      </Link>
      {error && <SellerError message={error} onRetry={() => void loadListing()} />}
      {listing?.status === "sold" ? (
        <div className="rounded-[var(--radius-xl)] border border-[var(--color-warning)] bg-[var(--color-warning-light)] p-6">
          <div className="flex items-start gap-3">
            <LockKeyhole className="mt-0.5 size-5 shrink-0 text-[var(--color-warning)]" aria-hidden="true" />
            <div>
              <h2 className="font-bold text-[var(--color-text)]">Sold listings are locked</h2>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">This listing can’t be edited. Its order history remains available in Orders.</p>
            </div>
          </div>
        </div>
      ) : listing ? (
        <>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)] [font-family:var(--font-mono)]">Update product details</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">Edit listing</h2>
          </div>
          <ListingForm mode="edit" listing={listing} />
        </>
      ) : !error ? (
        <p className="text-sm text-[var(--color-text-secondary)]">Listing was not found.</p>
      ) : null}
    </div>
  )
}
