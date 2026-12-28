"use client"

import { useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  Info,
  Loader2,
  LockKeyhole,
  ShoppingBag,
  X,
} from "lucide-react"
import { focusRing } from "@/components/listings/listingUi"
import { ApiClientError } from "@/lib/api/client"
import { ordersApi } from "@/lib/api/orders"
import { cn, formatBdt } from "@/lib/utils"

export type ViewerRole = "buyer" | "seller" | "admin" | null

interface OrderNowPanelProps {
  listingId: string
  listingTitle: string
  price: number
  viewerRole: ViewerRole
  canPurchase: boolean
  paymentCancelled: boolean
}

const inputClass =
  "bk-transition w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] hover:border-[var(--color-border-strong)] focus:border-[var(--color-border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-border-focus)]"

export default function OrderNowPanel({
  listingId,
  listingTitle,
  price,
  viewerRole,
  canPurchase,
  paymentCancelled,
}: OrderNowPanelProps) {
  const [formOpen, setFormOpen] = useState(false)
  const [shippingAddress, setShippingAddress] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const address = shippingAddress.trim()
    if (address.length < 5) {
      setError("Please enter your full shipping address (at least 5 characters).")
      return
    }
    setError(null)
    setSubmitting(true)
    try {
      const result = await ordersApi.createOrder({
        listingId,
        shippingAddress: address,
      })
      window.location.assign(result.checkoutUrl)
    } catch (submitError) {
      setError(
        submitError instanceof ApiClientError
          ? submitError.message
          : "Could not start checkout. Please try again.",
      )
      setSubmitting(false)
    }
  }

  return (
    <section
      aria-labelledby="order-panel-heading"
      className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
        Price
      </p>
      <p className="mt-1 text-3xl font-bold tracking-tight text-[var(--color-price)] [font-family:var(--font-heading)]">
        {formatBdt(price)}
      </p>

      <h2 id="order-panel-heading" className="sr-only">
        Order this listing
      </h2>

      {paymentCancelled && (
        <div
          role="status"
          className="mt-4 flex items-start gap-2 rounded-[var(--radius-md)] border border-[var(--color-warning-light)] bg-[var(--color-warning-light)] p-3 text-xs leading-relaxed text-[var(--color-warning)]"
        >
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            Your checkout was cancelled and no payment was taken. You can try again whenever you
            are ready.
          </span>
        </div>
      )}

      {viewerRole === "buyer" && canPurchase && (
        <div className="mt-5">
          {!formOpen ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setFormOpen(true)
                  setError(null)
                }}
                className={cn(
                  "bk-transition inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-accent)] px-6 text-sm font-semibold text-[var(--color-text-inverse)] shadow-[var(--shadow-sm)] hover:bg-[var(--color-accent-hover)]",
                  focusRing,
                )}
              >
                <ShoppingBag className="size-4" aria-hidden="true" />
                Order Now
              </button>
              <p className="mt-3 text-center text-xs leading-relaxed text-[var(--color-text-secondary)]">
                You will confirm your shipping address and continue to secure checkout.
              </p>
            </>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="order-shipping-address"
                  className="text-sm font-semibold text-[var(--color-text)]"
                >
                  Shipping address
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setFormOpen(false)
                    setError(null)
                  }}
                  disabled={submitting}
                  className={cn(
                    "bk-transition inline-flex cursor-pointer items-center gap-1 rounded-[var(--radius-sm)] text-xs font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-60",
                    focusRing,
                  )}
                >
                  <X className="size-3.5" aria-hidden="true" />
                  Close
                </button>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                Enter the full address where you want &ldquo;{listingTitle}&rdquo; delivered.
              </p>
              <textarea
                id="order-shipping-address"
                name="shippingAddress"
                rows={3}
                maxLength={500}
                required
                value={shippingAddress}
                onChange={(event) => setShippingAddress(event.target.value)}
                disabled={submitting}
                placeholder="House, road, area, city"
                className={cn(inputClass, "mt-2 resize-y disabled:opacity-60")}
              />

              {error && (
                <p
                  role="alert"
                  className="mt-3 flex items-start gap-2 rounded-[var(--radius-md)] bg-[var(--color-error-light)] p-3 text-xs leading-relaxed text-[var(--color-error)]"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className={cn(
                  "bk-transition mt-4 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-accent)] px-6 text-sm font-semibold text-[var(--color-text-inverse)] shadow-[var(--shadow-sm)] hover:bg-[var(--color-accent-hover)] disabled:cursor-not-allowed disabled:opacity-60",
                  focusRing,
                )}
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    Starting secure checkout…
                  </>
                ) : (
                  <>
                    <LockKeyhole className="size-4" aria-hidden="true" />
                    Continue to checkout
                  </>
                )}
              </button>
              <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                <LockKeyhole className="mt-0.5 size-3.5 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                <span>
                  Payment is processed securely through Stripe. The order amount is always taken
                  from the listing price on our server.
                </span>
              </p>
            </form>
          )}
        </div>
      )}

      {viewerRole === "buyer" && !canPurchase && (
        <p className="mt-5 flex items-start gap-2 rounded-[var(--radius-md)] bg-[var(--color-secondary)] p-3 text-xs leading-relaxed text-[var(--color-text-secondary)]">
          <Info className="mt-0.5 size-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
          <span>This listing cannot be ordered from your account.</span>
        </p>
      )}

      {viewerRole === null && (
        <div className="mt-5">
          <Link
            href="/login"
            className={cn(
              "bk-transition inline-flex h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-primary)] px-6 text-sm font-semibold text-[var(--color-text-inverse)] shadow-[var(--shadow-primary)] hover:bg-[var(--color-primary-hover)]",
              focusRing,
            )}
          >
            Log in to order
          </Link>
          <p className="mt-3 text-center text-xs leading-relaxed text-[var(--color-text-secondary)]">
            Only signed-in buyer accounts can place orders.
          </p>
        </div>
      )}

      {(viewerRole === "seller" || viewerRole === "admin") && (
        <p className="mt-5 flex items-start gap-2 rounded-[var(--radius-md)] bg-[var(--color-secondary)] p-3 text-xs leading-relaxed text-[var(--color-text-secondary)]">
          <Info className="mt-0.5 size-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
          <span>
            {viewerRole === "seller" ? "Seller" : "Admin"} accounts cannot place orders. Only buyer
            accounts can purchase listings.
          </span>
        </p>
      )}

      <div className="mt-5 space-y-2.5 border-t border-[var(--color-border)] pt-4 text-xs text-[var(--color-text-secondary)]">
        <p className="flex items-center gap-2">
          <LockKeyhole className="size-3.5 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
          Secure checkout powered by Stripe
        </p>
        <p className="flex items-center gap-2">
          <ShoppingBag className="size-3.5 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
          Orders are verified on the server before payment
        </p>
      </div>
    </section>
  )
}
