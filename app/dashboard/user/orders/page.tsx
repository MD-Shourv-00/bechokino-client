"use client"

import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import { ArrowLeft, ArrowRight, Eye } from "lucide-react"
import { ApiClientError } from "@/lib/api/client"
import { buyerApi } from "@/lib/api/buyer"
import { formatBdt } from "@/lib/utils"
import type { BuyerOrder, PageMeta } from "@/types/buyer-dashboard"
import {
  OrderStatusBadge,
  SellerEmpty,
  SellerError,
  SellerLoading,
} from "@/components/seller/SellerUi"
import {
  PaymentStatusBadge,
  ProductThumb,
  formatBuyerDate,
} from "@/components/buyer/BuyerUi"

const ORDER_STATUSES: Array<{ value: string; label: string }> = [
  { value: "all", label: "All orders" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
]

function getMessage(error: unknown): string {
  return error instanceof ApiClientError ? error.message : "Could not load your orders."
}

function sellerLabel(order: BuyerOrder): string {
  if (!order.seller) return "Seller unavailable"
  return order.seller.businessName || order.seller.name
}

export default function BuyerOrdersPage() {
  const [orders, setOrders] = useState<BuyerOrder[]>([])
  const [meta, setMeta] = useState<PageMeta | undefined>()
  const [status, setStatus] = useState("all")
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const loadOrders = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const result = await buyerApi.getOrders({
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

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)] [font-family:var(--font-mono)]">
          Purchase history
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
          My Orders
        </h2>
        <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
          Track every purchase. Open an order to see its progress and confirm delivery once your
          item arrives.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-[var(--color-text)]">Order history</p>
          <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
            Filter your orders by their current status.
          </p>
        </div>
        <label className="flex items-center gap-3 text-sm text-[var(--color-text-secondary)]">
          <span>Status</span>
          <select
            value={status}
            onChange={(event) => changeStatus(event.target.value)}
            className="bk-transition h-10 min-w-40 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-background)] px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-border-focus)]"
          >
            {ORDER_STATUSES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && <SellerError message={error} onRetry={() => void loadOrders()} />}

      {loading ? (
        <SellerLoading label="Loading your orders…" />
      ) : orders.length === 0 ? (
        <SellerEmpty
          title="No orders found"
          description={
            status === "all"
              ? "When you buy a listing on BechoKino, your order will appear here."
              : "There are no orders with this status."
          }
        />
      ) : (
        <>
          <div className="space-y-3">
            {orders.map((order) => (
              <article
                key={order.id}
                className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <ProductThumb image={order.listing?.image} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="max-w-full truncate text-sm font-bold text-[var(--color-text)]">
                        {order.listing?.title ?? "Listing details unavailable"}
                      </h3>
                      <OrderStatusBadge status={order.status} />
                    </div>
                    <p className="mt-1 break-all text-xs text-[var(--color-text-secondary)]">
                      Order ID: {order.id}
                    </p>
                    <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                      Seller:{" "}
                      <span className="font-medium text-[var(--color-text)]">
                        {sellerLabel(order)}
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                      Placed {formatBuyerDate(order.createdAt)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-3 sm:border-0 sm:pt-0 sm:text-right">
                    <div className="space-y-1">
                      <p className="text-base font-bold text-[var(--color-price)]">
                        {formatBdt(order.amount)}
                      </p>
                      <div className="flex items-center gap-1.5 sm:justify-end">
                        <span className="text-xs text-[var(--color-text-secondary)]">
                          Payment
                        </span>
                        <PaymentStatusBadge status={order.paymentStatus} />
                      </div>
                    </div>
                    <Link
                      href={`/dashboard/user/orders/${order.id}`}
                      className="bk-transition inline-flex h-9 items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-border)] px-3.5 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
                    >
                      <Eye className="size-3.5" aria-hidden="true" /> Details
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <p className="text-xs text-[var(--color-text-secondary)]">
              {meta ? `${meta.total} total orders` : "Current results"}
            </p>
            <div className="flex items-center gap-2 self-end">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
                className="bk-transition inline-flex h-10 cursor-pointer items-center gap-1 rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ArrowLeft className="size-4" aria-hidden="true" /> Previous
              </button>
              <span className="min-w-16 text-center text-sm text-[var(--color-text-secondary)]">
                {page} / {meta?.totalPages ?? 1}
              </span>
              <button
                type="button"
                disabled={!meta || page >= meta.totalPages || loading}
                onClick={() => setPage((value) => value + 1)}
                className="bk-transition inline-flex h-10 cursor-pointer items-center gap-1 rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
