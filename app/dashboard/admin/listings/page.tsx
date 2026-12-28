"use client"

import { useCallback, useEffect, useState } from "react"
import {
  CheckCircle2,
  Eye,
  RotateCw,
  Star,
  Trash2,
  XCircle,
} from "lucide-react"
import toast from "react-hot-toast"
import { ApiClientError } from "@/lib/api/client"
import { adminApi } from "@/lib/api/admin"
import { formatBdt } from "@/lib/utils"
import type { AdminCategory, AdminListing, PageMeta } from "@/types/admin-dashboard"
import {
  ListingStatusBadge,
  SellerEmpty,
  SellerError,
  SellerLoading,
} from "@/components/seller/SellerUi"
import { ProductThumb } from "@/components/buyer/BuyerUi"
import {
  AdminModal,
  AdminNotice,
  AdminPageIntro,
  AdminPagination,
  AdminSearchField,
  AdminSelectField,
  AdminToolbar,
  ConfirmDialog,
  DetailSection,
  InfoRow,
  adminFieldClass,
  formatAdminDateTime,
} from "@/components/admin/AdminUi"

function getMessage(error: unknown, fallback = "Could not load listings."): string {
  return error instanceof ApiClientError ? error.message : fallback
}

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "active", label: "Active" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "sold", label: "Sold" },
]

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
]

type ModerationAction =
  | { kind: "approve"; listing: AdminListing }
  | { kind: "reject"; listing: AdminListing }
  | { kind: "feature"; listing: AdminListing; isFeatured: boolean }
  | { kind: "remove"; listing: AdminListing }

function canApprove(listing: AdminListing): boolean {
  return listing.status === "pending" || listing.status === "rejected"
}

function canReject(listing: AdminListing): boolean {
  return (
    listing.status === "pending" || listing.status === "approved" || listing.status === "active"
  )
}

export default function AdminListingsPage() {
  const [listings, setListings] = useState<AdminListing[]>([])
  const [meta, setMeta] = useState<PageMeta | undefined>()
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState("")
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [categoryId, setCategoryId] = useState("all")
  const [sort, setSort] = useState("newest")
  const [categories, setCategories] = useState<AdminCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const [detail, setDetail] = useState<AdminListing | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState("")

  const [pendingAction, setPendingAction] = useState<ModerationAction | null>(null)
  const [reason, setReason] = useState("")
  const [actionBusy, setActionBusy] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 400)
    return () => clearTimeout(timer)
  }, [searchInput])

  useEffect(() => {
    let cancelled = false
    adminApi
      .getCategories({ page: 1, limit: 50 })
      .then((result) => {
        if (!cancelled) setCategories(result.items)
      })
      .catch(() => {
        if (!cancelled) setCategories([])
      })
    return () => {
      cancelled = true
    }
  }, [])

  const loadListings = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const result = await adminApi.getListings({
        page,
        limit: 10,
        search: search || undefined,
        status: status === "all" ? undefined : status,
        categoryId: categoryId === "all" ? undefined : categoryId,
        sort,
      })
      setListings(result.items)
      setMeta(result.meta)
    } catch (loadError) {
      setError(getMessage(loadError))
    } finally {
      setLoading(false)
    }
  }, [page, search, status, categoryId, sort])

  useEffect(() => {
    void loadListings()
  }, [loadListings])

  const openDetail = async (listingId: string) => {
    setDetailOpen(true)
    setDetail(null)
    setDetailError("")
    setDetailLoading(true)
    try {
      setDetail(await adminApi.getListing(listingId))
    } catch (loadError) {
      setDetailError(getMessage(loadError, "Could not load this listing."))
    } finally {
      setDetailLoading(false)
    }
  }

  const runAction = async () => {
    if (!pendingAction) return
    const listingId = pendingAction.listing.id
    const trimmedReason = reason.trim()
    if (pendingAction.kind === "reject" && trimmedReason.length > 500) {
      toast.error("Rejection reason must be 500 characters or fewer.")
      return
    }
    setActionBusy(true)
    try {
      if (pendingAction.kind === "approve") {
        await adminApi.approveListing(listingId)
        toast.success("Listing approved and published.")
      } else if (pendingAction.kind === "reject") {
        await adminApi.rejectListing(listingId, trimmedReason || undefined)
        toast.success("Listing rejected.")
      } else if (pendingAction.kind === "feature") {
        await adminApi.featureListing(listingId, pendingAction.isFeatured)
        toast.success(pendingAction.isFeatured ? "Listing featured." : "Listing unfeatured.")
      } else {
        await adminApi.removeListing(listingId)
        toast.success("Listing removed from the marketplace.")
      }
      setPendingAction(null)
      setReason("")
      await loadListings()
      if (detail && detail.id === listingId) {
        try {
          setDetail(await adminApi.getListing(listingId))
        } catch {
          setDetailOpen(false)
        }
      }
    } catch (actionError) {
      toast.error(getMessage(actionError, "The moderation action could not be completed."))
    } finally {
      setActionBusy(false)
    }
  }

  const categoryOptions = [
    { value: "all", label: "All categories" },
    ...categories.map((category) => ({ value: category.id, label: category.name })),
  ]

  const openAction = (action: ModerationAction) => {
    if (action.kind === "reject") setReason("")
    setPendingAction(action)
  }

  const actionButtons = (listing: AdminListing, compact = false) => {
    const sizeClass = compact ? "h-8 px-3 text-xs" : "h-9 px-3.5 text-xs"
    return (
      <>
        <button
          type="button"
          onClick={() => void openDetail(listing.id)}
          className={`bk-transition inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-full)] border border-[var(--color-border)] ${sizeClass} font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]`}
        >
          <Eye className="size-3.5" aria-hidden="true" /> View
        </button>
        {canApprove(listing) && (
          <button
            type="button"
            onClick={() => openAction({ kind: "approve", listing })}
            className={`bk-transition inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-full)] bg-[var(--color-success)] ${sizeClass} font-semibold text-[var(--color-text-inverse)] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]`}
          >
            <CheckCircle2 className="size-3.5" aria-hidden="true" /> Approve
          </button>
        )}
        {canReject(listing) && (
          <button
            type="button"
            onClick={() => openAction({ kind: "reject", listing })}
            className={`bk-transition inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-full)] border border-[var(--color-error)] ${sizeClass} font-semibold text-[var(--color-error)] hover:bg-[var(--color-error-light)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]`}
          >
            <XCircle className="size-3.5" aria-hidden="true" /> Reject
          </button>
        )}
        {(listing.status === "active" || listing.isFeatured) && (
          <button
            type="button"
            onClick={() => openAction({ kind: "feature", listing, isFeatured: !listing.isFeatured })}
            className={`bk-transition inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-full)] border border-[var(--color-border)] ${sizeClass} font-semibold text-[var(--color-text)] hover:border-[var(--color-featured)] hover:text-[var(--color-featured)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]`}
          >
            <Star
              className={`size-3.5 ${listing.isFeatured ? "fill-[var(--color-featured)] text-[var(--color-featured)]" : ""}`}
              aria-hidden="true"
            />
            {listing.isFeatured ? "Unfeature" : "Feature"}
          </button>
        )}
        <button
          type="button"
          onClick={() => openAction({ kind: "remove", listing })}
          className={`bk-transition inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-full)] border border-[var(--color-border)] ${sizeClass} font-semibold text-[var(--color-text)] hover:border-[var(--color-error)] hover:text-[var(--color-error)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]`}
        >
          <Trash2 className="size-3.5" aria-hidden="true" /> Remove
        </button>
      </>
    )
  }

  return (
    <div className="space-y-6">
      <AdminPageIntro
        eyebrow="Moderation"
        title="Manage Listings"
        description="Review pending listings, approve or reject submissions, feature active listings and remove inappropriate content."
        actions={
          <button
            type="button"
            onClick={() => void loadListings()}
            className="bk-transition inline-flex h-10 cursor-pointer items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
          >
            <RotateCw className="size-4" aria-hidden="true" /> Refresh
          </button>
        }
      />

      <AdminToolbar>
        <AdminSearchField
          value={searchInput}
          onChange={setSearchInput}
          placeholder="Title or description"
          label="Search listings"
        />
        <AdminSelectField
          label="Status"
          value={status}
          onChange={(value) => {
            setStatus(value)
            setPage(1)
          }}
          options={STATUS_OPTIONS}
        />
        <AdminSelectField
          label="Category"
          value={categoryId}
          onChange={(value) => {
            setCategoryId(value)
            setPage(1)
          }}
          options={categoryOptions}
        />
        <AdminSelectField label="Sort" value={sort} onChange={setSort} options={SORT_OPTIONS} />
      </AdminToolbar>

      {error && <SellerError message={error} onRetry={() => void loadListings()} />}

      {loading ? (
        <SellerLoading label="Loading listings…" />
      ) : listings.length === 0 ? (
        <SellerEmpty
          title="No listings found"
          description="Try adjusting the search, status, category or sort filters."
        />
      ) : (
        <>
          <div className="space-y-3">
            {listings.map((listing) => (
              <article
                key={listing.id}
                className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <ProductThumb image={listing.images[0]} size="lg" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate text-sm font-bold text-[var(--color-text)]">
                          {listing.title}
                        </h3>
                        <ListingStatusBadge status={listing.status} />
                        {listing.isFeatured && (
                          <span className="inline-flex items-center gap-1 rounded-[var(--radius-full)] bg-[var(--color-featured-light)] px-2.5 py-1 text-xs font-semibold text-[var(--color-featured)]">
                            <Star className="size-3 fill-[var(--color-featured)]" aria-hidden="true" /> Featured
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                        Seller:{" "}
                        <span className="font-medium text-[var(--color-text)]">
                          {listing.seller?.businessName || listing.seller?.name || "Unavailable"}
                        </span>
                        {listing.seller?.isBanned ? " (banned)" : ""}
                      </p>
                      <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                        {listing.category?.name ?? "Uncategorized"} · {listing.condition} ·{" "}
                        {listing.location} · {listing.views.toLocaleString("en-BD")} views
                      </p>
                      <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                        {formatBdt(listing.price)} · Submitted {formatAdminDateTime(listing.createdAt)}
                      </p>
                      {listing.rejectReason && (
                        <p className="mt-1 text-xs text-[var(--color-error)]">
                          Rejection reason: {listing.rejectReason}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 lg:max-w-sm lg:justify-end">
                    {actionButtons(listing, true)}
                  </div>
                </div>
              </article>
            ))}
          </div>
          <AdminPagination page={page} meta={meta} onPageChange={setPage} noun="listings" />
        </>
      )}

      <AdminModal
        open={detailOpen}
        onClose={() => {
          if (!actionBusy) setDetailOpen(false)
        }}
        title={detail?.title || "Listing details"}
        description={detail ? `Listing ${detail.id}` : undefined}
        size="lg"
        footer={
          detail && (
            <div className="flex flex-wrap gap-2">{actionButtons(detail)}</div>
          )
        }
      >
        {detailLoading ? (
          <SellerLoading label="Loading listing details…" />
        ) : detailError ? (
          <SellerError message={detailError} />
        ) : detail ? (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-[220px_minmax(0,1fr)]">
              <div className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-secondary)]">
                {detail.images.length > 0 ? (
                  <div className="grid gap-0.5">
                    {detail.images.map((image, index) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={`${image}-${index}`}
                        src={image}
                        alt={`${detail.title} image ${index + 1}`}
                        className="max-h-56 w-full object-cover"
                        loading="lazy"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="grid h-40 place-items-center text-sm text-[var(--color-text-muted)]">
                    No images
                  </div>
                )}
              </div>
              <DetailSection title="Listing">
                <InfoRow label="Status">
                  <ListingStatusBadge status={detail.status} />
                </InfoRow>
                <InfoRow label="Price">{formatBdt(detail.price)}</InfoRow>
                <InfoRow label="Condition">{detail.condition}</InfoRow>
                <InfoRow label="Location">{detail.location}</InfoRow>
                <InfoRow label="Category">{detail.category?.name ?? "Uncategorized"}</InfoRow>
                <InfoRow label="Featured">{detail.isFeatured ? "Yes" : "No"}</InfoRow>
                <InfoRow label="Views">{detail.views.toLocaleString("en-BD")}</InfoRow>
              </DetailSection>
            </div>

            <DetailSection title="Description">
              <p className="whitespace-pre-line py-2 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                {detail.description}
              </p>
            </DetailSection>

            <DetailSection title="Seller & moderation">
              <InfoRow label="Seller">{detail.seller?.name || "—"}</InfoRow>
              <InfoRow label="Business name">{detail.seller?.businessName || "—"}</InfoRow>
              <InfoRow label="Seller email">{detail.seller?.email || "—"}</InfoRow>
              <InfoRow label="Seller ID" mono>{detail.sellerId}</InfoRow>
              <InfoRow label="Listing ID" mono>{detail.id}</InfoRow>
              <InfoRow label="Category ID" mono>{detail.categoryId}</InfoRow>
              <InfoRow label="Submitted">{formatAdminDateTime(detail.createdAt)}</InfoRow>
              <InfoRow label="Last updated">{formatAdminDateTime(detail.updatedAt)}</InfoRow>
              <InfoRow label="Rejection reason">{detail.rejectReason ?? "—"}</InfoRow>
            </DetailSection>

            {detail.status === "sold" && (
              <AdminNotice tone="warning">
                Sold listings cannot be rejected or featured. They are kept for order history.
              </AdminNotice>
            )}
          </div>
        ) : null}
      </AdminModal>

      <ConfirmDialog
        open={pendingAction !== null}
        busy={actionBusy}
        tone={
          pendingAction?.kind === "reject" || pendingAction?.kind === "remove"
            ? "danger"
            : "primary"
        }
        title={
          pendingAction?.kind === "approve"
            ? "Approve this listing?"
            : pendingAction?.kind === "reject"
              ? "Reject this listing?"
              : pendingAction?.kind === "feature"
                ? pendingAction.isFeatured
                  ? "Feature this listing?"
                  : "Unfeature this listing?"
                : "Remove this listing?"
        }
        message={
          pendingAction?.kind === "approve"
            ? `"${pendingAction.listing.title}" will become active and visible on the public marketplace.`
            : pendingAction?.kind === "reject"
              ? `"${pendingAction.listing.title}" will be set to rejected and hidden from the marketplace. You can optionally include a reason.`
              : pendingAction?.kind === "feature"
                ? pendingAction.isFeatured
                  ? `"${pendingAction.listing.title}" will be highlighted as a featured listing.`
                  : `"${pendingAction.listing.title}" will no longer be featured.`
                : `"${pendingAction?.listing.title ?? "This listing"}" will be soft-deleted and hidden everywhere. Seller ownership, orders, reviews and moderation history are preserved.`
        }
        confirmLabel={
          pendingAction?.kind === "approve"
            ? "Approve listing"
            : pendingAction?.kind === "reject"
              ? "Reject listing"
              : pendingAction?.kind === "feature"
                ? pendingAction.isFeatured
                  ? "Feature listing"
                  : "Unfeature listing"
                : "Remove listing"
        }
        onCancel={() => {
          if (actionBusy) return
          setPendingAction(null)
          setReason("")
        }}
        onConfirm={() => void runAction()}
      >
        {pendingAction?.kind === "reject" && (
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-[var(--color-text-secondary)]">
              Rejection reason (optional, max 500 characters)
            </span>
            <textarea
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              rows={3}
              maxLength={500}
              placeholder="Tell the seller why this listing was rejected."
              className={`${adminFieldClass} h-auto py-2`}
            />
          </label>
        )}
      </ConfirmDialog>
    </div>
  )
}
