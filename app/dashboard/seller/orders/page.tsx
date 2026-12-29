"use client"

import Image from "next/image"
import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  PackageCheck,
  Truck,
} from "lucide-react"
import toast from "react-hot-toast"
import { sellerApi, SellerApiError } from "@/lib/api/seller"
import { formatBdt } from "@/lib/utils"
import type { PageMeta, SellerOrder, SellerOrderStatus } from "@/types/seller-dashboard"
import {
  formatSellerDate,
  OrderStatusBadge,
  SellerConfirmDialog,
  SellerEmpty,
  SellerError,
  SellerLoading,
} from "@/components/seller/SellerUi"

const ORDER_STATUSES: Array<{ value: string; label: string }> = [
  { value: "all", label: "All orders" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
]

function getMessage(error: unknown): string {
  return error instanceof SellerApiError ? error.message : "Could not load seller orders."
}

function OrderProductImage({ order }: { order: SellerOrder }) {
  return (
    <div className="relative size-14 shrink-0 overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-secondary)]">
      {order.listing?.image ? (
        <Image src={order.listing.image} alt="" fill sizes="56px" unoptimized className="object-cover" />
      ) : <div className="grid size-full place-items-center text-[var(--color-text-muted)]"><PackageCheck className="size-5" aria-hidden="true" /></div>}
    </div>
  )
}

function isProcessingAction(order: SellerOrder): boolean {
  return order.status === "confirmed" && order.paymentStatus === "paid"
}

function isShippingAction(order: SellerOrder): boolean {
  return order.status === "processing" && order.paymentStatus === "paid"
}

export default function SellerOrdersPage() {
  const [orders, setOrders] = useState<SellerOrder[]>([])
  const [meta, setMeta] = useState<PageMeta | undefined>()
  const [status, setStatus] = useState("all")
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [processingOrderId, setProcessingOrderId] = useState<string | null>(null)
  const [shippingOrderId, setShippingOrderId] = useState<string | null>(null)
  const [processingBusy, setProcessingBusy] = useState(false)
  const [shippingBusy, setShippingBusy] = useState(false)

  const loadOrders = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const result = await sellerApi.getOrders({
        page,
        limit: 10,
        status: status === "all" ? undefined : status,
      })
      setOrders(result.items)
      setMeta(result.meta)
    } catch (loadError) {
      setError(getMessage(loadError))
    } finally {
      setLoading(false)
    }
  }, [page, status])

  useEffect(() => {
    void loadOrders()
  }, [loadOrders])

  const changeStatus = (value: string) => {
    setStatus(value)
    setPage(1)
  }

  const handleProcess = async (orderId: string) => {
    setProcessingOrderId(orderId)
    setProcessingBusy(true)
    try {
      const updated = await sellerApi.markOrderProcessing(orderId)
      toast.success("Order marked as processing.")
      setOrders((current) =>
        current.map((order) => (order.id === orderId ? updated : order)),
      )
      void loadOrders()
    } catch (processError) {
      toast.error(getMessage(processError))
    } finally {
      setProcessingBusy(false)
      setProcessingOrderId(null)
    }
  }

  const handleShip = async (orderId: string) => {
    setShippingOrderId(orderId)
    setShippingBusy(true)
    try {
      const updated = await sellerApi.markOrderShipped(orderId)
      toast.success("Order marked as shipped.")
      setOrders((current) =>
        current.map((order) => (order.id === orderId ? updated : order)),
      )
      void loadOrders()
    } catch (shipError) {
      toast.error(getMessage(shipError))
    } finally {
      setShippingBusy(false)
      setShippingOrderId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)] [font-family:var(--font-mono)]">Order management</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">Orders</h2>
        <p className="mt-2 text-sm text-[var(--color-text-secondary)]">Review buyer and delivery details. Only confirmed, paid orders can be processed or shipped.</p>
      </div>

      <div className="flex flex-col gap-3 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-[var(--color-text)]">Order history</p>
          <p className="mt-1 text-xs text-[var(--color-text-secondary)]">Filter by the current order status.</p>
        </div>
        <label className="flex items-center gap-3 text-sm text-[var(--color-text-secondary)]">
          <span>Status</span>
          <select value={status} onChange={(event) => changeStatus(event.target.value)} className="bk-transition h-10 min-w-40 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-background)] px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-border-focus)]">
            {ORDER_STATUSES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>
      </div>

      {error && <SellerError message={error} onRetry={() => void loadOrders()} />}

      {loading ? <SellerLoading label="Loading orders…" /> : orders.length === 0 ? (
        <SellerEmpty title="No orders found" description={status === "all" ? "Orders for your listings will appear here." : "There are no orders with this status."} />
      ) : (
        <>
          <div className="space-y-3">
            {orders.map((order) => {
              const canProcess = isProcessingAction(order)
              const canShip = isShippingAction(order)
              return (
                <article key={order.id} className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <OrderProductImage order={order} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="max-w-full truncate text-sm font-bold text-[var(--color-text)]">{order.listing?.title ?? "Listing details unavailable"}</h3>
                        <OrderStatusBadge status={order.status as SellerOrderStatus} />
                      </div>
                      <p className="mt-1 text-xs text-[var(--color-text-secondary)]">Order {order.id} · {formatSellerDate(order.createdAt)}</p>
                      <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Buyer: <span className="font-medium text-[var(--color-text)]">{order.buyer.name}</span></p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-3 sm:border-0 sm:pt-0 sm:text-right">
                      <div>
                        <p className="text-base font-bold text-[var(--color-price)]">{formatBdt(order.amount)}</p>
                        <p className="mt-1 text-xs capitalize text-[var(--color-text-secondary)]">Payment: {order.paymentStatus}</p>
                      </div>
                      <div className="flex items-center gap-2 sm:justify-end">
                        <Link href={`/dashboard/seller/orders/${order.id}`} className="bk-transition inline-flex h-9 items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-border)] px-3.5 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]">
                          <Eye className="size-3.5" aria-hidden="true" /> Details
                        </Link>
                        {canProcess && (
                          <button
                            type="button"
                            disabled={processingBusy || processingOrderId !== null}
                            onClick={() => void handleProcess(order.id)}
                            className="bk-transition inline-flex h-9 cursor-pointer items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
                          >
                            {processingOrderId === order.id ? (
                              <Truck className="size-3.5 animate-pulse" aria-hidden="true" />
                            ) : (
                              <Truck className="size-3.5" aria-hidden="true" />
                            )}
                            Process
                          </button>
                        )}
                        {canShip && (
                          <button
                            type="button"
                            disabled={shippingBusy || shippingOrderId !== null}
                            onClick={() => void handleShip(order.id)}
                            className="bk-transition inline-flex h-9 cursor-pointer items-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-primary)] px-3 text-xs font-semibold text-[var(--color-text-inverse)] hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
                          >
                            {shippingOrderId === order.id ? (
                              <Truck className="size-3.5 animate-pulse" aria-hidden="true" />
                            ) : (
                              <Truck className="size-3.5" aria-hidden="true" />
                            )}
                            Ship
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>

          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <p className="text-xs text-[var(--color-text-secondary)]">{meta ? `${meta.total} total orders` : "Current results"}</p>
            <div className="flex items-center gap-2 self-end">
              <button type="button" disabled={page <= 1 || loading} onClick={() => setPage((value) => Math.max(1, value - 1))} className="bk-transition inline-flex h-10 cursor-pointer items-center gap-1 rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] disabled:cursor-not-allowed disabled:opacity-50"><ArrowLeft className="size-4" aria-hidden="true" /> Previous</button>
              <span className="min-w-16 text-center text-sm text-[var(--color-text-secondary)]">{page} / {meta?.totalPages ?? 1}</span>
              <button type="button" disabled={!meta || page >= meta.totalPages || loading} onClick={() => setPage((value) => value + 1)} className="bk-transition inline-flex h-10 cursor-pointer items-center gap-1 rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] disabled:cursor-not-allowed disabled:opacity-50">Next <ArrowRight className="size-4" aria-hidden="true" /></button>
            </div>
          </div>
        </>
      )}

      <SellerConfirmDialog
        open={processingOrderId !== null}
        title="Mark order as processing?"
        message="This will move the order to processing status. The buyer will be notified that preparation has started."
        confirmLabel="Mark as processing"
        busy={processingBusy}
        onConfirm={() => {
          const id = processingOrderId
          if (id) void handleProcess(id)
        }}
        onCancel={() => setProcessingOrderId(null)}
      />
      <SellerConfirmDialog
        open={shippingOrderId !== null}
        title="Mark order as shipped?"
        message="This will move the order to shipped status. The buyer can then confirm delivery once they receive the item."
        confirmLabel="Mark as shipped"
        busy={shippingBusy}
        onConfirm={() => {
          const id = shippingOrderId
          if (id) void handleShip(id)
        }}
        onCancel={() => setShippingOrderId(null)}
      />
    </div>
  )
}
