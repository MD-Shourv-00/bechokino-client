"use client"

import Image from "next/image"
import Link from "next/link"
import { useParams } from "next/navigation"
import { useCallback, useEffect, useState } from "react"
import { ArrowLeft, Check, MapPin, PackageCheck, Phone, Truck } from "lucide-react"
import toast from "react-hot-toast"
import { sellerApi, SellerApiError } from "@/lib/api/seller"
import { formatBdt } from "@/lib/utils"
import type { SellerOrder } from "@/types/seller-dashboard"
import {
  formatSellerDate,
  OrderStatusBadge,
  SellerConfirmDialog,
  SellerEmpty,
  SellerError,
  SellerLoading,
} from "@/components/seller/SellerUi"

function getMessage(error: unknown): string {
  return error instanceof SellerApiError ? error.message : "Could not load this order."
}

function ShippingAddress({ value }: { value: unknown }) {
  if (typeof value === "string" && value.trim()) {
    return <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--color-text-secondary)]">{value}</p>
  }
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    const entries = Object.entries(value).filter(([, item]) => typeof item === "string" || typeof item === "number")
    if (entries.length > 0) {
      return <address className="space-y-1 text-sm not-italic text-[var(--color-text-secondary)]">{entries.map(([key, item]) => <p key={key}><span className="capitalize text-[var(--color-text-muted)]">{key.replace(/([A-Z])/g, " $1")}: </span>{String(item)}</p>)}</address>
    }
  }
  return <p className="text-sm text-[var(--color-text-muted)]">No shipping address was provided.</p>
}

export default function SellerOrderDetailPage() {
  const params = useParams<{ orderId: string }>()
  const orderId = params.orderId
  const [order, setOrder] = useState<SellerOrder | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [confirmProcessing, setConfirmProcessing] = useState(false)
  const [confirmShipping, setConfirmShipping] = useState(false)
  const [processingBusy, setProcessingBusy] = useState(false)
  const [shippingBusy, setShippingBusy] = useState(false)

  const loadOrder = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      setOrder(await sellerApi.getOrder(orderId))
    } catch (loadError) {
      setError(getMessage(loadError))
    } finally {
      setLoading(false)
    }
  }, [orderId])

  useEffect(() => {
    void loadOrder()
  }, [loadOrder])

  const markProcessed = async () => {
    if (!order) return
    setProcessingBusy(true)
    try {
      const updated = await sellerApi.markOrderProcessing(order.id)
      setOrder(updated)
      setConfirmProcessing(false)
      toast.success("Order marked as processing.")
    } catch (processError) {
      toast.error(getMessage(processError))
    } finally {
      setProcessingBusy(false)
    }
  }

  const markShipped = async () => {
    if (!order) return
    setShippingBusy(true)
    try {
      const updated = await sellerApi.markOrderShipped(order.id)
      setOrder(updated)
      setConfirmShipping(false)
      toast.success("Order marked as shipped.")
    } catch (shipError) {
      toast.error(getMessage(shipError))
    } finally {
      setShippingBusy(false)
    }
  }

  const canProcess = order?.status === "confirmed" && order.paymentStatus === "paid"
  const canShip = order?.status === "processing" && order.paymentStatus === "paid"

  if (loading) return <SellerLoading label="Loading order details…" />

  return (
    <div className="space-y-6">
      <Link href="/dashboard/seller/orders" className="bk-transition inline-flex items-center gap-2 rounded-[var(--radius-sm)] text-sm font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"><ArrowLeft className="size-4" aria-hidden="true" /> Back to orders</Link>
      {error && <SellerError message={error} onRetry={() => void loadOrder()} />}
      {!order && !error && <SellerEmpty title="Order not found" description="This order may no longer be available in your seller account." />}

      {order && (
        <>
          <div className="flex flex-col justify-between gap-4 rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:flex-row sm:items-center sm:p-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)] [font-family:var(--font-mono)]">Order details</p>
              <h2 className="mt-2 break-all text-xl font-bold text-[var(--color-text)] sm:text-2xl">Order {order.id}</h2>
              <p className="mt-2 text-sm text-[var(--color-text-secondary)]">Placed {formatSellerDate(order.createdAt)}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <OrderStatusBadge status={order.status} />
              <span className="rounded-[var(--radius-full)] bg-[var(--color-info-light)] px-3 py-1 text-xs font-semibold capitalize text-[var(--color-info)]">Payment: {order.paymentStatus}</span>
              {canProcess && (
                <button
                  type="button"
                  disabled={processingBusy || confirmShipping}
                  onClick={() => setConfirmProcessing(true)}
                  className="bk-transition inline-flex h-10 cursor-pointer items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
                >
                  {processingBusy ? <Check className="size-4 animate-pulse" aria-hidden="true" /> : <Truck className="size-4" aria-hidden="true" />}
                  {processingBusy ? "Processing…" : "Mark as processing"}
                </button>
              )}
              {canShip && (
                <button
                  type="button"
                  disabled={shippingBusy || confirmProcessing}
                  onClick={() => setConfirmShipping(true)}
                  className="bk-transition inline-flex h-10 cursor-pointer items-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-primary)] px-4 text-sm font-semibold text-[var(--color-text-inverse)] hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
                >
                  {shippingBusy ? <Check className="size-4 animate-pulse" aria-hidden="true" /> : <Truck className="size-4" aria-hidden="true" />}
                  {shippingBusy ? "Shipping…" : "Mark as shipped"}
                </button>
              )}
            </div>
          </div>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
            <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
              <div className="flex items-center gap-3 border-b border-[var(--color-border)] pb-4">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-secondary)]">
                  {order.listing?.image ? <Image src={order.listing.image} alt="" fill sizes="64px" unoptimized className="object-cover" /> : <div className="grid size-full place-items-center text-[var(--color-text-muted)]"><PackageCheck className="size-6" aria-hidden="true" /></div>}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Product</p>
                  <h3 className="mt-1 truncate font-bold text-[var(--color-text)]">{order.listing?.title ?? "Listing details unavailable"}</h3>
                  <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Listing ID: {order.listingId}</p>
                </div>
                <p className="shrink-0 text-base font-bold text-[var(--color-price)]">{formatBdt(order.amount)}</p>
              </div>

              <div className="grid gap-5 pt-5 sm:grid-cols-2">
                <div>
                  <h3 className="text-sm font-bold text-[var(--color-text)]">Buyer</h3>
                  <p className="mt-3 text-sm font-semibold text-[var(--color-text)]">{order.buyer.name}</p>
                  {order.buyer.phone ? <p className="mt-2 flex items-center gap-2 text-sm text-[var(--color-text-secondary)]"><Phone className="size-4 text-[var(--color-primary)]" aria-hidden="true" />{order.buyer.phone}</p> : <p className="mt-2 text-xs text-[var(--color-text-muted)]">No phone number provided.</p>}
                </div>
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-bold text-[var(--color-text)]"><MapPin className="size-4 text-[var(--color-primary)]" aria-hidden="true" /> Shipping address</h3>
                  <div className="mt-3"><ShippingAddress value={order.shippingAddress} /></div>
                </div>
              </div>
            </section>

            <aside className="h-fit rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)]">
              <h3 className="text-base font-bold text-[var(--color-text)]">Order summary</h3>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-[var(--color-text-secondary)]">Amount</dt><dd className="font-semibold text-[var(--color-text)]">{formatBdt(order.amount)}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-[var(--color-text-secondary)]">Payment</dt><dd className="font-semibold capitalize text-[var(--color-text)]">{order.paymentStatus}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-[var(--color-text-secondary)]">Order status</dt><dd className="font-semibold capitalize text-[var(--color-text)]">{order.status}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-[var(--color-text-secondary)]">Last updated</dt><dd className="text-right font-medium text-[var(--color-text)]">{formatSellerDate(order.updatedAt)}</dd></div>
              </dl>
              <p className="mt-5 rounded-[var(--radius-md)] bg-[var(--color-secondary)] p-3 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                Sellers may update eligible orders to processing and then shipped. Payment and delivery confirmation are managed separately.
              </p>
            </aside>
          </div>
        </>
      )}

      <SellerConfirmDialog
        open={confirmProcessing}
        title="Mark order as processing?"
        message="This will move the order to processing status. The buyer will be notified that preparation has started."
        confirmLabel="Mark as processing"
        busy={processingBusy}
        onConfirm={markProcessed}
        onCancel={() => setConfirmProcessing(false)}
      />
      <SellerConfirmDialog
        open={confirmShipping}
        title="Mark order as shipped?"
        message="This will move the order to shipped status. The buyer can then confirm delivery once they receive the item."
        confirmLabel="Mark as shipped"
        busy={shippingBusy}
        onConfirm={markShipped}
        onCancel={() => setConfirmShipping(false)}
      />
    </div>
  )
}
