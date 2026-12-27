"use client"

import Image from "next/image"
import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import { ArrowLeft, ArrowRight, Eye, Pencil, Plus, Trash2 } from "lucide-react"
import toast from "react-hot-toast"
import { sellerApi, SellerApiError } from "@/lib/api/seller"
import { formatBdt } from "@/lib/utils"
import type { PageMeta, SellerListing, SellerListingStatus } from "@/types/seller-dashboard"
import { formatSellerDate, ListingStatusBadge, SellerEmpty, SellerError, SellerLoading } from "@/components/seller/SellerUi"

const STATUS_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "active", label: "Active" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "sold", label: "Sold" },
]

function messageFrom(error: unknown): string {
  return error instanceof SellerApiError ? error.message : "Could not load your listings."
}

function ListingImage({ listing }: { listing: SellerListing }) {
  return (
    <div className="relative size-14 shrink-0 overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-secondary)] sm:size-16">
      {listing.images[0] ? (
        <Image src={listing.images[0]} alt="" fill sizes="64px" unoptimized className="object-cover" />
      ) : (
        <div className="grid size-full place-items-center text-xs text-[var(--color-text-muted)]">No image</div>
      )}
    </div>
  )
}

export default function SellerListingsPage() {
  const [status, setStatus] = useState("all")
  const [page, setPage] = useState(1)
  const [listings, setListings] = useState<SellerListing[]>([])
  const [meta, setMeta] = useState<PageMeta | undefined>()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [deleteTarget, setDeleteTarget] = useState<SellerListing | null>(null)
  const [deleting, setDeleting] = useState(false)

  const loadListings = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const result = await sellerApi.getListings({
        page,
        limit: 10,
        status: status === "all" ? undefined : status,
      })
      setListings(result.items)
      setMeta(result.meta)
    } catch (loadError) {
      setError(messageFrom(loadError))
    } finally {
      setLoading(false)
    }
  }, [page, status])

  useEffect(() => {
    void loadListings()
  }, [loadListings])

  const handleStatusChange = (value: string) => {
    setStatus(value)
    setPage(1)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const result = await sellerApi.deleteListing(deleteTarget.id)
      toast.success(result.softDeleted ? "Listing removed from your shop; order history is retained." : "Listing deleted.")
      setDeleteTarget(null)
      await loadListings()
    } catch (deleteError) {
      toast.error(messageFrom(deleteError))
    } finally {
      setDeleting(false)
    }
  }

  const totalPages = meta?.totalPages ?? 1

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)] [font-family:var(--font-mono)]">Your inventory</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">My listings</h2>
          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">Manage listings you created and follow their review status.</p>
        </div>
        <Link href="/dashboard/seller/listings/new" className="bk-transition inline-flex h-11 w-fit items-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-accent)] px-5 text-sm font-semibold text-[var(--color-text-inverse)] shadow-[var(--shadow-sm)] hover:bg-[var(--color-accent-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]">
          <Plus className="size-4" aria-hidden="true" /> Add listing
        </Link>
      </div>

      <div className="flex flex-col gap-3 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-[var(--color-text)]">Listing status</p>
          <p className="mt-1 text-xs text-[var(--color-text-secondary)]">Search is not available in the seller listings API; filter by status instead.</p>
        </div>
        <label className="flex items-center gap-3 text-sm text-[var(--color-text-secondary)]">
          <span>Status</span>
          <select
            value={status}
            onChange={(event) => handleStatusChange(event.target.value)}
            className="bk-transition h-10 min-w-40 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-background)] px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-border-focus)]"
          >
            {STATUS_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
      </div>

      {error && <SellerError message={error} onRetry={() => void loadListings()} />}

      {loading ? <SellerLoading label="Loading your listings…" /> : listings.length === 0 ? (
        <SellerEmpty title="No listings found" description={status === "all" ? "Create a listing to start building your shop." : "There are no listings with this status."} />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)] lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px] border-collapse text-left">
                <thead className="bg-[var(--color-secondary)] text-xs uppercase tracking-wider text-[var(--color-text-secondary)]">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Product</th>
                    <th className="px-4 py-4 font-semibold">Price</th>
                    <th className="px-4 py-4 font-semibold">Category ID</th>
                    <th className="px-4 py-4 font-semibold">Condition</th>
                    <th className="px-4 py-4 font-semibold">Status</th>
                    <th className="px-4 py-4 font-semibold">Views</th>
                    <th className="px-4 py-4 font-semibold">Created</th>
                    <th className="px-5 py-4 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {listings.map((listing) => (
                    <tr key={listing.id} className="hover:bg-[var(--color-surface-hover)]">
                      <td className="px-5 py-4">
                        <div className="flex max-w-[280px] items-center gap-3">
                          <ListingImage listing={listing} />
                          <p className="line-clamp-2 text-sm font-semibold text-[var(--color-text)]">{listing.title}</p>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-sm font-bold text-[var(--color-price)]">{formatBdt(listing.price)}</td>
                      <td className="max-w-32 truncate px-4 py-4 text-xs text-[var(--color-text-secondary)]" title={listing.categoryId}>{listing.categoryId}</td>
                      <td className="px-4 py-4 text-sm capitalize text-[var(--color-text-secondary)]">{listing.condition}</td>
                      <td className="px-4 py-4"><ListingStatusBadge status={listing.status as SellerListingStatus} /></td>
                      <td className="px-4 py-4 text-sm text-[var(--color-text-secondary)]">{listing.views.toLocaleString("en-BD")}</td>
                      <td className="px-4 py-4 text-sm text-[var(--color-text-secondary)]">{formatSellerDate(listing.createdAt)}</td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          {listing.status !== "sold" && (
                            <Link href={`/dashboard/seller/listings/${listing.id}/edit`} aria-label={`Edit ${listing.title}`} className="bk-transition inline-flex size-9 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]">
                              <Pencil className="size-4" aria-hidden="true" />
                            </Link>
                          )}
                          <button type="button" onClick={() => setDeleteTarget(listing)} aria-label={`Delete ${listing.title}`} className="bk-transition inline-flex size-9 cursor-pointer items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-error)] hover:text-[var(--color-error)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]">
                            <Trash2 className="size-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid gap-3 lg:hidden">
            {listings.map((listing) => (
              <article key={listing.id} className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)]">
                <div className="flex items-start gap-3">
                  <ListingImage listing={listing} />
                  <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-2 text-sm font-semibold text-[var(--color-text)]">{listing.title}</h3>
                    <p className="mt-1 text-base font-bold text-[var(--color-price)]">{formatBdt(listing.price)}</p>
                    <div className="mt-2"><ListingStatusBadge status={listing.status as SellerListingStatus} /></div>
                  </div>
                  <div className="flex gap-1">
                    {listing.status !== "sold" && <Link href={`/dashboard/seller/listings/${listing.id}/edit`} aria-label={`Edit ${listing.title}`} className="inline-flex size-9 items-center justify-center rounded-[var(--radius-md)] text-[var(--color-primary)]"><Pencil className="size-4" aria-hidden="true" /></Link>}
                    <button type="button" onClick={() => setDeleteTarget(listing)} aria-label={`Delete ${listing.title}`} className="inline-flex size-9 cursor-pointer items-center justify-center rounded-[var(--radius-md)] text-[var(--color-error)]"><Trash2 className="size-4" aria-hidden="true" /></button>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-text-secondary)]">
                  <span className="capitalize">Condition: {listing.condition}</span>
                  <span className="inline-flex items-center gap-1"><Eye className="size-3.5" aria-hidden="true" /> {listing.views} views</span>
                  <span className="col-span-2 truncate" title={listing.categoryId}>Category ID: {listing.categoryId}</span>
                  <span>Created: {formatSellerDate(listing.createdAt)}</span>
                </div>
              </article>
            ))}
          </div>

          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <p className="text-xs text-[var(--color-text-secondary)]">
              {meta ? `Showing ${listings.length} of ${meta.total} listings` : "Showing current page"}
            </p>
            <div className="flex items-center gap-2 self-end">
              <button type="button" disabled={page <= 1 || loading} onClick={() => setPage((value) => Math.max(1, value - 1))} className="bk-transition inline-flex h-10 cursor-pointer items-center gap-1 rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] disabled:cursor-not-allowed disabled:opacity-50">
                <ArrowLeft className="size-4" aria-hidden="true" /> Previous
              </button>
              <span className="min-w-16 text-center text-sm text-[var(--color-text-secondary)]">{page} / {totalPages}</span>
              <button type="button" disabled={!meta || page >= totalPages || loading} onClick={() => setPage((value) => value + 1)} className="bk-transition inline-flex h-10 cursor-pointer items-center gap-1 rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] disabled:cursor-not-allowed disabled:opacity-50">
                Next <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-[var(--color-overlay)] p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !deleting) setDeleteTarget(null) }}>
          <section role="dialog" aria-modal="true" aria-labelledby="delete-listing-title" className="w-full max-w-md rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-lg)]">
            <h2 id="delete-listing-title" className="text-lg font-bold text-[var(--color-text)]">Remove this listing?</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)]">
              “{deleteTarget.title}” will be removed from your shop. If orders refer to it, its history will be retained.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" disabled={deleting} onClick={() => setDeleteTarget(null)} className="bk-transition h-10 cursor-pointer rounded-[var(--radius-full)] border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text)] disabled:opacity-50">Cancel</button>
              <button type="button" disabled={deleting} onClick={() => void handleDelete()} className="bk-transition h-10 cursor-pointer rounded-[var(--radius-full)] bg-[var(--color-error)] px-4 text-sm font-semibold text-[var(--color-text-inverse)] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50">
                {deleting ? "Removing…" : "Remove listing"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
