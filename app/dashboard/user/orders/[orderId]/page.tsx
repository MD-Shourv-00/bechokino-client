"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useCallback, useEffect, useRef, useState } from "react"
import {
  ArrowLeft,
  Check,
  MapPin,
  PackageCheck,
  Store,
  Star,
} from "lucide-react"
import toast from "react-hot-toast"
import { ApiClientError } from "@/lib/api/client"
import { buyerApi } from "@/lib/api/buyer"
import { formatBdt } from "@/lib/utils"
import type { BuyerOrder } from "@/types/buyer-dashboard"
import {
  OrderStatusBadge,
  SellerConfirmDialog,
  SellerEmpty,
  SellerError,
  SellerLoading,
} from "@/components/seller/SellerUi"
import {
  OrderProgress,
  PaymentStatusBadge,
  ProductThumb,
  formatBuyerDate,
} from "@/components/buyer/BuyerUi"

function getMessage(error: unknown): string {
  return error instanceof ApiClientError ? error.message : "Could not load this order."
}

function ShippingAddress({ value }: { value: unknown }) {
  if (typeof value === "string" && value.trim()) {
    return (
      <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--color-text-secondary)]">
        {value}
      </p>
    )
  }
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    const entries = Object.entries(value).filter(
      ([, item]) => typeof item === "string" || typeof item === "number",
    )
    if (entries.length > 0) {
      return (
        <address className="space-y-1 text-sm not-italic text-[var(--color-text-secondary)]">
          {entries.map(([key, item]) => (
            <p key={key}>
              <span className="capitalize text-[var(--color-text-muted)]">
                {key.replace(/([A-Z])/g, " $1")}:{" "}
              </span>
              {String(item)}
            </p>
          ))}
        </address>
      )
    }
  }
  return <p className="text-sm text-[var(--color-text-muted)]">No shipping address was provided.</p>
}

export default function BuyerOrderDetailPage() {
  const params = useParams<{ orderId: string }>()
  const orderId = params.orderId
  const [order, setOrder] = useState<BuyerOrder | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [confirmDelivering, setConfirmDelivering] = useState(false)
  const [deliveringBusy, setDeliveringBusy] = useState(false)
  const [paymentNotice, setPaymentNotice] = useState<
    "" | "verifying" | "verified" | "pending" | "failed"
  >("")
  const initialisedRef = useRef(false)

  const loadOrder = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      setOrder(await buyerApi.getOrder(orderId))
    } catch (loadError) {
      setError(getMessage(loadError))
    } finally {
      setLoading(false)
    }
  }, [orderId])

  useEffect(() => {
    if (initialisedRef.current) return
    initialisedRef.current = true

    const params = new URLSearchParams(window.location.search)
    const sessionId = params.get("session_id")
    if (params.get("payment") !== "success" || !sessionId) {
      void loadOrder()
      return
    }

    // The success redirect is only a hint. The backend re-fetches the session
    // from Stripe and is the sole place that marks the order paid/confirmed.
    const verifyPayment = async () => {
      setLoading(true)
      setError("")
      setPaymentNotice("verifying")
      try {
        const result = await buyerApi.verifyPayment(sessionId)
        setOrder(result.order)
        if (result.verified) {
          setPaymentNotice("verified")
          toast.success("Payment verified. Your order is confirmed.")
        } else if (result.payment?.status === "failed") {
          setPaymentNotice("failed")
          toast.error("The payment was not completed. You can try again from the listing.")
        } else {
          setPaymentNotice("pending")
          toast("Payment is still processing. Refresh in a moment to check again.")
        }
      } catch (verifyError) {
        setPaymentNotice("failed")
        toast.error(
          verifyError instanceof ApiClientError
            ? verifyError.message
            : "Could not verify this payment.",
        )
        try {
          setOrder(await buyerApi.getOrder(orderId))
        } catch (loadError) {
          setError(getMessage(loadError))
        }
      } finally {
        setLoading(false)
        window.history.replaceState({}, "", window.location.pathname)
      }
    }

    void verifyPayment()
  }, [loadOrder, orderId])

  const canMarkDelivered = order?.status === "shipped" && order.paymentStatus === "paid"

  const openConfirmDeliver = () => {
    if (!canMarkDelivered) return
    setConfirmDelivering(true)
  }

  const markDelivered = async () => {
    if (!order) return
    setDeliveringBusy(true)
    try {
      const updated = await buyerApi.markOrderDelivered(order.id)
      setOrder(updated)
      setConfirmDelivering(false)
      toast.success("Order marked as delivered.")
    } catch (deliverError) {
      toast.error(getMessage(deliverError))
      void loadOrder()
    } finally {
      setDeliveringBusy(false)
    }
  }

  if (loading) return <SellerLoading label="Loading order details…" />

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/user/orders"
        className="bk-transition inline-flex items-center gap-2 rounded-[var(--radius-sm)] text-sm font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to orders
      </Link>

      {paymentNotice === "verifying" && (
        <div
          role="status"
          className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-info-light)] p-4 text-sm font-medium text-[var(--color-info)]"
        >
          Verifying your payment with Stripe…
        </div>
      )}
      {paymentNotice === "verified" && (
        <div
          role="status"
          className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-success-light)] p-4 text-sm font-medium text-[var(--color-success)]"
        >
          Payment verified by our server. Your order is confirmed and paid.
        </div>
      )}
      {paymentNotice === "pending" && (
        <div
          role="status"
          className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-warning-light)] p-4 text-sm font-medium text-[var(--color-warning)]"
        >
          Stripe has not confirmed this payment yet. The order stays unpaid until the
          payment is verified.
        </div>
      )}
      {paymentNotice === "failed" && (
        <div
          role="alert"
          className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-error-light)] p-4 text-sm font-medium text-[var(--color-error)]"
        >
          This payment could not be verified as completed. The order has not been marked
          as paid.
        </div>
      )}

      {error && <SellerError message={error} onRetry={() => void loadOrder()} />}
      {!order && !error && (
        <SellerEmpty
          title="Order not found"
          description="This order may no longer be available in your buyer account."
        />
      )}

      {order && (
        <>
          <div className="flex flex-col justify-between gap-4 rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:flex-row sm:items-center sm:p-6">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)] [font-family:var(--font-mono)]">
                Order details
              </p>
              <h2 className="mt-2 break-all text-xl font-bold text-[var(--color-text)] sm:text-2xl">
                Order {order.id}
              </h2>
              <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
                Placed {formatBuyerDate(order.createdAt)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <OrderStatusBadge status={order.status} />
              <PaymentStatusBadge status={order.paymentStatus} />
              {canMarkDelivered && (
                <button
                  type="button"
                  disabled={deliveringBusy || confirmDelivering}
                  onClick={openConfirmDeliver}
                  className="bk-transition inline-flex h-10 cursor-pointer items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
                >
                  {deliveringBusy ? <Check className="size-4 animate-pulse" aria-hidden="true" /> : <PackageCheck className="size-4" aria-hidden="true" />}
                  {deliveringBusy ? "Confirming…" : "Confirm delivery"}
                </button>
              )}
              {order.status === "delivered" && order.paymentStatus === "paid" && (
                <Link
                  href="/dashboard/user/reviews"
                  className="bk-transition inline-flex h-10 items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-primary)] px-4 text-sm font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary-light)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
                >
                  <Star className="size-4" aria-hidden="true" /> Leave a review
                </Link>
              )}
            </div>
          </div>

          <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
            <h3 className="text-base font-bold text-[var(--color-text)]">Order progress</h3>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              Current status: <span className="font-semibold capitalize">{order.status}</span>
            </p>
            <div className="mt-5 max-w-2xl">
              <OrderProgress status={order.status} />
            </div>
            {order.status === "shipped" && order.paymentStatus === "paid" && (
              <p className="mt-5 rounded-[var(--radius-md)] bg-[var(--color-secondary)] p-3 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                Your item is on the way. Use “Mark as delivered” once you have received it to
                complete the order and unlock reviews.
              </p>
            )}
            {order.status === "delivered" && (
              <p className="mt-5 rounded-[var(--radius-md)] bg-[var(--color-success-light)] p-3 text-xs leading-relaxed text-[var(--color-success)]">
                This order has been delivered. You can now share a review from the My Reviews
                page.
              </p>
            )}
          </section>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
            <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
              <div className="flex items-start gap-3 border-b border-[var(--color-border)] pb-4">
                <ProductThumb image={order.listing?.image} size="lg" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                    Product
                  </p>
                  <h3 className="mt-1 truncate font-bold text-[var(--color-text)]">
                    {order.listing?.title ?? "Listing details unavailable"}
                  </h3>
                  {order.listing && (
                    <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                      {order.listing.location} ·{" "}
                      <span className="capitalize">{order.listing.condition}</span>
                    </p>
                  )}
                </div>
                <p className="shrink-0 text-base font-bold text-[var(--color-price)]">
                  {formatBdt(order.amount)}
                </p>
              </div>

              <div className="grid gap-5 pt-5 sm:grid-cols-2">
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-bold text-[var(--color-text)]">
                    <Store className="size-4 text-[var(--color-primary)]" aria-hidden="true" />
                    Seller
                  </h3>
                  {order.seller ? (
                    <>
                      <p className="mt-3 text-sm font-semibold text-[var(--color-text)]">
                        {order.seller.businessName || order.seller.name}
                      </p>
                      {order.seller.businessName && (
                        <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                          Contact: {order.seller.name}
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="mt-3 text-sm text-[var(--color-text-muted)]">
                      Seller information is unavailable.
                    </p>
                  )}
                </div>
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-bold text-[var(--color-text)]">
                    <MapPin className="size-4 text-[var(--color-primary)]" aria-hidden="true" />
                    Shipping address
                  </h3>
                  <div className="mt-3">
                    <ShippingAddress value={order.shippingAddress} />
                  </div>
                </div>
              </div>
            </section>

            <aside className="h-fit rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)]">
              <h3 className="text-base font-bold text-[var(--color-text)]">Order summary</h3>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-[var(--color-text-secondary)]">Amount</dt>
                  <dd className="font-semibold text-[var(--color-text)]">
                    {formatBdt(order.amount)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[var(--color-text-secondary)]">Payment</dt>
                  <dd className="font-semibold capitalize text-[var(--color-text)]">
                    {order.paymentStatus}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[var(--color-text-secondary)]">Order status</dt>
                  <dd className="font-semibold capitalize text-[var(--color-text)]">
                    {order.status}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[var(--color-text-secondary)]">Last updated</dt>
                  <dd className="text-right font-medium text-[var(--color-text)]">
                    {formatBuyerDate(order.updatedAt)}
                  </dd>
                </div>
              </dl>
              <p className="mt-5 rounded-[var(--radius-md)] bg-[var(--color-secondary)] p-3 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                Delivery can only be confirmed for shipped orders with a completed payment. The
                server checks eligibility every time.
              </p>
            </aside>
          </div>
        </>
      )}

      <SellerConfirmDialog
        open={confirmDelivering}
        title="Confirm delivery?"
        message="This will mark the order as delivered. You will only be able to leave a review after confirming delivery."
        confirmLabel="Confirm delivery"
        busy={deliveringBusy}
        onConfirm={markDelivered}
        onCancel={() => setConfirmDelivering(false)}
      />
    </div>
  )
}
