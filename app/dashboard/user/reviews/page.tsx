"use client"

import Link from "next/link"
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react"
import { LoaderCircle, MessageSquareText, RotateCw, Send } from "lucide-react"
import toast from "react-hot-toast"
import { ApiClientError } from "@/lib/api/client"
import { buyerApi } from "@/lib/api/buyer"
import { cn, formatBdt } from "@/lib/utils"
import type { BuyerOrder, BuyerReview } from "@/types/buyer-dashboard"
import { SellerEmpty, SellerError, SellerLoading } from "@/components/seller/SellerUi"
import {
  ProductThumb,
  RatingInput,
  RatingStars,
  formatBuyerDate,
} from "@/components/buyer/BuyerUi"

function getMessage(error: unknown): string {
  return error instanceof ApiClientError ? error.message : "Could not load your reviews."
}

const fieldClass =
  "bk-transition w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-background)] px-3.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-border-focus)]"

const INITIAL_VISIBLE_REVIEWS = 6

export default function BuyerReviewsPage() {
  const [reviews, setReviews] = useState<BuyerReview[]>([])
  const [deliveredOrders, setDeliveredOrders] = useState<BuyerOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_REVIEWS)

  const [selectedOrderId, setSelectedOrderId] = useState("")
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState("")

  const loadData = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const [reviewItems, orders] = await Promise.all([
        buyerApi.getAllReviews(),
        buyerApi.getAllOrders("delivered"),
      ])
      setReviews(reviewItems)
      setDeliveredOrders(orders.filter((order) => order.paymentStatus === "paid"))
    } catch (loadError) {
      setError(getMessage(loadError))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const reviewedOrderIds = useMemo(
    () => new Set(reviews.map((review) => review.orderId)),
    [reviews],
  )

  const eligibleOrders = useMemo(
    () => deliveredOrders.filter((order) => !reviewedOrderIds.has(order.id)),
    [deliveredOrders, reviewedOrderIds],
  )

  useEffect(() => {
    if (eligibleOrders.length === 0) {
      setSelectedOrderId("")
      return
    }
    if (!eligibleOrders.some((order) => order.id === selectedOrderId)) {
      setSelectedOrderId(eligibleOrders[0].id)
    }
  }, [eligibleOrders, selectedOrderId])

  const selectedOrder = eligibleOrders.find((order) => order.id === selectedOrderId) ?? null

  const submitReview = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError("")
    if (!selectedOrderId) {
      setFormError("Select a delivered order to review.")
      return
    }
    if (rating < 1 || rating > 5) {
      setFormError("Choose a star rating from 1 to 5.")
      return
    }
    const trimmedComment = comment.trim()
    if (trimmedComment.length < 10 || trimmedComment.length > 1000) {
      setFormError("Your review must be between 10 and 1000 characters.")
      return
    }

    setSubmitting(true)
    try {
      const created = await buyerApi.createReview({
        orderId: selectedOrderId,
        rating,
        comment: trimmedComment,
      })
      const order = deliveredOrders.find((item) => item.id === selectedOrderId)
      setReviews((current) => [
        {
          ...created,
          listing: order?.listing
            ? { id: order.listing.id, title: order.listing.title, image: order.listing.image }
            : null,
          seller: order?.seller
            ? { name: order.seller.name, businessName: order.seller.businessName }
            : null,
        },
        ...current,
      ])
      setRating(0)
      setComment("")
      toast.success("Review submitted.")
    } catch (submitError) {
      const message = getMessage(submitError)
      setFormError(message)
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  const visibleReviews = reviews.slice(0, visibleCount)

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)] [font-family:var(--font-mono)]">
            Your feedback
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
            My Reviews
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-text-secondary)]">
            Reviews you have written and delivered orders that are ready for feedback.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadData()}
          className="bk-transition inline-flex h-10 w-fit cursor-pointer items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
        >
          <RotateCw className="size-4" aria-hidden="true" />
          Refresh
        </button>
      </div>

      {error && <SellerError message={error} onRetry={() => void loadData()} />}

      {loading ? (
        <SellerLoading label="Loading your reviews…" />
      ) : (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
          <section className="h-fit rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
            <div className="flex items-start gap-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-primary-light)] text-[var(--color-primary)]">
                <MessageSquareText className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-base font-bold text-[var(--color-text)]">Write a review</h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                  Only delivered, paid orders that you have not reviewed yet can be reviewed.
                </p>
              </div>
            </div>

            {eligibleOrders.length === 0 ? (
              <div className="mt-5 rounded-[var(--radius-md)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-background)] p-4 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                No orders are awaiting a review right now. Once a shipped order is marked as
                delivered, it will appear here.
              </div>
            ) : (
              <form onSubmit={submitReview} className="mt-5 space-y-5" noValidate>
                {formError && (
                  <div
                    role="alert"
                    className="rounded-[var(--radius-md)] border border-[var(--color-error)] bg-[var(--color-error-light)] p-3 text-sm text-[var(--color-error)]"
                  >
                    {formError}
                  </div>
                )}

                <div className="space-y-2">
                  <label
                    htmlFor="review-order"
                    className="block text-sm font-semibold text-[var(--color-text)]"
                  >
                    Delivered order
                  </label>
                  <select
                    id="review-order"
                    value={selectedOrderId}
                    onChange={(event) => setSelectedOrderId(event.target.value)}
                    disabled={submitting}
                    className={cn(fieldClass, "h-11")}
                  >
                    {eligibleOrders.map((order) => (
                      <option key={order.id} value={order.id}>
                        {order.listing?.title ?? "Listing"} · {formatBdt(order.amount)}
                      </option>
                    ))}
                  </select>
                  {selectedOrder && (
                    <div className="flex items-center gap-3 rounded-[var(--radius-md)] bg-[var(--color-background)] p-2.5">
                      <ProductThumb image={selectedOrder.listing?.image} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-[var(--color-text)]">
                          {selectedOrder.listing?.title ?? "Listing details unavailable"}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-[var(--color-text-secondary)]">
                          {selectedOrder.seller
                            ? `${selectedOrder.seller.businessName || selectedOrder.seller.name} · `
                            : ""}
                          Delivered {formatBuyerDate(selectedOrder.updatedAt)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <span className="block text-sm font-semibold text-[var(--color-text)]">
                    Rating
                  </span>
                  <RatingInput value={rating} onChange={setRating} disabled={submitting} />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor="review-comment"
                      className="block text-sm font-semibold text-[var(--color-text)]"
                    >
                      Your review
                    </label>
                    <span className="text-[11px] text-[var(--color-text-muted)]">
                      {comment.trim().length} / 1000
                    </span>
                  </div>
                  <textarea
                    id="review-comment"
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    rows={5}
                    minLength={10}
                    maxLength={1000}
                    disabled={submitting}
                    required
                    placeholder="Share how the item was, how it was packed and how the seller communicated."
                    className={cn(fieldClass, "py-3 leading-relaxed")}
                  />
                  <p className="text-[11px] text-[var(--color-text-muted)]">
                    At least 10 characters. Your review is tied to this order and can be submitted
                    once.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="bk-transition inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-accent)] px-6 text-sm font-semibold text-[var(--color-text-inverse)] hover:bg-[var(--color-accent-hover)] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
                >
                  {submitting ? (
                    <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Send className="size-4" aria-hidden="true" />
                  )}
                  {submitting ? "Submitting…" : "Submit review"}
                </button>
              </form>
            )}
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-[var(--color-text)]">
                  Submitted reviews
                </h3>
                <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                  {reviews.length} {reviews.length === 1 ? "review" : "reviews"} written by you
                </p>
              </div>
              <Link
                href="/dashboard/user/orders"
                className="bk-transition text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
              >
                View orders
              </Link>
            </div>

            {reviews.length === 0 ? (
              <SellerEmpty
                title="No reviews yet"
                description="Reviews you submit for delivered orders will be listed here."
              />
            ) : (
              <>
                <div className="space-y-3">
                  {visibleReviews.map((review) => (
                    <article
                      key={review.id}
                      className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5"
                    >
                      <div className="flex items-start gap-3">
                        <ProductThumb image={review.listing?.image} size="md" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            {review.listing ? (
                              <Link
                                href={`/listings/${review.listing.id}`}
                                className="bk-transition max-w-full truncate text-sm font-bold text-[var(--color-text)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
                              >
                                {review.listing.title}
                              </Link>
                            ) : (
                              <span className="text-sm font-bold text-[var(--color-text)]">
                                Listing unavailable
                              </span>
                            )}
                            <RatingStars rating={review.rating} />
                          </div>
                          <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                            {review.seller
                              ? `${review.seller.businessName || review.seller.name} · `
                              : ""}
                            {formatBuyerDate(review.createdAt)}
                          </p>
                        </div>
                      </div>
                      <p className="mt-3 whitespace-pre-line rounded-[var(--radius-md)] bg-[var(--color-background)] p-3 text-sm leading-relaxed text-[var(--color-text)]">
                        {review.comment}
                      </p>
                      <p className="mt-2 break-all text-[11px] text-[var(--color-text-muted)]">
                        Order {review.orderId}
                      </p>
                    </article>
                  ))}
                </div>
                {reviews.length > visibleCount && (
                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((count) => count + INITIAL_VISIBLE_REVIEWS)}
                      className="bk-transition inline-flex h-10 cursor-pointer items-center rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
                    >
                      Show more reviews
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
