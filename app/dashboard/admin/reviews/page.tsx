"use client"

import { useCallback, useEffect, useState } from "react"
import { Eye, RotateCw, Trash2 } from "lucide-react"
import toast from "react-hot-toast"
import { ApiClientError } from "@/lib/api/client"
import { adminApi } from "@/lib/api/admin"
import { formatBdt } from "@/lib/utils"
import type {
  AdminReview,
  AdminReviewDetail,
  PageMeta,
} from "@/types/admin-dashboard"
import {
  OrderStatusBadge,
  SellerEmpty,
  SellerError,
  SellerLoading,
} from "@/components/seller/SellerUi"
import { PaymentStatusBadge, ProductThumb, RatingStars } from "@/components/buyer/BuyerUi"
import {
  AdminModal,
  AdminPageIntro,
  AdminPagination,
  AdminSelectField,
  AdminToolbar,
  ConfirmDialog,
  DetailSection,
  InfoRow,
  formatAdminDateTime,
} from "@/components/admin/AdminUi"

function getMessage(error: unknown, fallback = "Could not load reviews."): string {
  return error instanceof ApiClientError ? error.message : fallback
}

const RATING_OPTIONS = [
  { value: "all", label: "All ratings" },
  { value: "5", label: "5 stars" },
  { value: "4", label: "4 stars" },
  { value: "3", label: "3 stars" },
  { value: "2", label: "2 stars" },
  { value: "1", label: "1 star" },
]

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<AdminReview[]>([])
  const [meta, setMeta] = useState<PageMeta | undefined>()
  const [page, setPage] = useState(1)
  const [rating, setRating] = useState("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const [detail, setDetail] = useState<AdminReviewDetail | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState("")

  const [deleteTarget, setDeleteTarget] = useState<AdminReview | null>(null)
  const [deleting, setDeleting] = useState(false)

  const loadReviews = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const result = await adminApi.getReviews({
        page,
        limit: 10,
        rating: rating === "all" ? undefined : rating,
      })
      setReviews(result.items)
      setMeta(result.meta)
    } catch (loadError) {
      setError(getMessage(loadError))
    } finally {
      setLoading(false)
    }
  }, [page, rating])

  useEffect(() => {
    void loadReviews()
  }, [loadReviews])

  const openDetail = async (reviewId: string) => {
    setDetailOpen(true)
    setDetail(null)
    setDetailError("")
    setDetailLoading(true)
    try {
      setDetail(await adminApi.getReview(reviewId))
    } catch (loadError) {
      setDetailError(getMessage(loadError, "Could not load this review."))
    } finally {
      setDetailLoading(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    const targetId = deleteTarget.id
    setDeleting(true)
    try {
      await adminApi.deleteReview(targetId)
      toast.success("Review removed.")
      setDeleteTarget(null)
      await loadReviews()
      if (detail && detail.id === targetId) {
        setDetailOpen(false)
        setDetail(null)
      }
    } catch (deleteError) {
      toast.error(getMessage(deleteError, "The review could not be removed."))
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageIntro
        eyebrow="Community moderation"
        title="Manage Reviews"
        description="Inspect buyer reviews with their product, rating and date, and remove abusive or fraudulent content."
        actions={
          <button
            type="button"
            onClick={() => void loadReviews()}
            className="bk-transition inline-flex h-10 cursor-pointer items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
          >
            <RotateCw className="size-4" aria-hidden="true" /> Refresh
          </button>
        }
      />

      <AdminToolbar>
        <AdminSelectField
          label="Rating"
          value={rating}
          onChange={(value) => {
            setRating(value)
            setPage(1)
          }}
          options={RATING_OPTIONS}
        />
        <p className="text-xs text-[var(--color-text-secondary)] lg:pb-2 lg:pl-2">
          Removing a review never deletes its order or listing.
        </p>
      </AdminToolbar>

      {error && <SellerError message={error} onRetry={() => void loadReviews()} />}

      {loading ? (
        <SellerLoading label="Loading reviews…" />
      ) : reviews.length === 0 ? (
        <SellerEmpty
          title="No reviews found"
          description={
            rating === "all"
              ? "Buyer reviews will appear here once submitted."
              : "No reviews match this rating filter."
          }
        />
      ) : (
        <>
          <div className="space-y-3">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <ProductThumb image={review.listing?.image} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-sm font-bold text-[var(--color-text)]">
                        {review.listing?.title ?? "Listing unavailable"}
                      </h3>
                      <RatingStars rating={review.rating} />
                      <span className="text-xs font-semibold text-[var(--color-text-secondary)]">
                        {review.rating}/5
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                      By{" "}
                      <span className="font-medium text-[var(--color-text)]">
                        {review.reviewer?.name || "Unknown buyer"}
                      </span>
                      {review.reviewer?.email ? ` · ${review.reviewer.email}` : ""}
                    </p>
                    <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm leading-relaxed text-[var(--color-text-secondary)]">
                      {review.comment}
                    </p>
                    <p className="mt-2 text-xs text-[var(--color-text-muted)]">
                      Reviewed {formatAdminDateTime(review.createdAt)} · Seller:{" "}
                      {review.seller?.businessName || review.seller?.name || "Unavailable"}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void openDetail(review.id)}
                      className="bk-transition inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[var(--radius-full)] border border-[var(--color-border)] px-3.5 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
                    >
                      <Eye className="size-3.5" aria-hidden="true" /> View
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(review)}
                      className="bk-transition inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[var(--radius-full)] border border-[var(--color-error)] px-3.5 text-xs font-semibold text-[var(--color-error)] hover:bg-[var(--color-error-light)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" /> Remove
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <AdminPagination page={page} meta={meta} onPageChange={setPage} noun="reviews" />
        </>
      )}

      <AdminModal
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        title="Review details"
        description={detail?.listing?.title}
        size="lg"
        footer={
          detail ? (
            <button
              type="button"
              onClick={() => setDeleteTarget(detail)}
              className="bk-transition inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-error)] px-4 text-sm font-semibold text-[var(--color-error)] hover:bg-[var(--color-error-light)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
            >
              <Trash2 className="size-4" aria-hidden="true" /> Remove review
            </button>
          ) : undefined
        }
      >
        {detailLoading ? (
          <SellerLoading label="Loading review details…" />
        ) : detailError ? (
          <SellerError message={detailError} />
        ) : detail ? (
          <div className="space-y-4">
            <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-background)] p-4">
              <div className="flex flex-wrap items-center gap-2">
                <RatingStars rating={detail.rating} />
                <span className="text-sm font-semibold text-[var(--color-text)]">
                  {detail.rating} / 5
                </span>
                <span className="text-xs text-[var(--color-text-secondary)]">
                  {formatAdminDateTime(detail.createdAt)}
                </span>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--color-text-secondary)]">
                {detail.comment}
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <DetailSection title="Product">
                <InfoRow label="Title">{detail.listing?.title ?? "Unavailable"}</InfoRow>
                <InfoRow label="Listing ID" mono>{detail.listingId}</InfoRow>
              </DetailSection>
              <DetailSection title="Buyer">
                <InfoRow label="Name">{detail.reviewer?.name || "Unavailable"}</InfoRow>
                <InfoRow label="Email">{detail.reviewer?.email ?? "—"}</InfoRow>
                <InfoRow label="Reviewer ID" mono>{detail.reviewerId}</InfoRow>
              </DetailSection>
              <DetailSection title="Seller">
                <InfoRow label="Name">{detail.seller?.name ?? "Unavailable"}</InfoRow>
                <InfoRow label="Business name">{detail.seller?.businessName || "—"}</InfoRow>
                <InfoRow label="Seller ID" mono>{detail.sellerId}</InfoRow>
              </DetailSection>
              <DetailSection title="Order">
                {detail.order ? (
                  <>
                    <InfoRow label="Order ID" mono>{detail.order.id}</InfoRow>
                    <InfoRow label="Amount">{formatBdt(detail.order.amount)}</InfoRow>
                    <InfoRow label="Order status">
                      <OrderStatusBadge status={detail.order.status} />
                    </InfoRow>
                    <InfoRow label="Payment status">
                      <PaymentStatusBadge status={detail.order.paymentStatus} />
                    </InfoRow>
                    <InfoRow label="Placed">{formatAdminDateTime(detail.order.createdAt)}</InfoRow>
                  </>
                ) : (
                  <p className="py-2 text-sm text-[var(--color-text-muted)]">
                    The related order could not be found.
                  </p>
                )}
              </DetailSection>
            </div>

            <DetailSection title="Review identifiers">
              <InfoRow label="Review ID" mono>{detail.id}</InfoRow>
              <InfoRow label="Order ID" mono>{detail.orderId}</InfoRow>
            </DetailSection>
          </div>
        ) : null}
      </AdminModal>

      <ConfirmDialog
        open={deleteTarget !== null}
        busy={deleting}
        tone="danger"
        title="Remove this review?"
        message={
          deleteTarget
            ? `The ${deleteTarget.rating}-star review on "${deleteTarget.listing?.title ?? "this listing"}" by ${deleteTarget.reviewer?.name || "this buyer"} will be permanently deleted. The related order and listing are not changed.`
            : ""
        }
        confirmLabel="Remove review"
        onCancel={() => {
          if (!deleting) setDeleteTarget(null)
        }}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  )
}
