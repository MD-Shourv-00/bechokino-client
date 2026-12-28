"use client"

import { useCallback, useEffect, useState } from "react"
import { Eye, RotateCw } from "lucide-react"
import { ApiClientError } from "@/lib/api/client"
import { adminApi } from "@/lib/api/admin"
import { formatBdt } from "@/lib/utils"
import type { AdminOrder, AdminOrderDetail, PageMeta } from "@/types/admin-dashboard"
import {
  OrderStatusBadge,
  SellerEmpty,
  SellerError,
  SellerLoading,
} from "@/components/seller/SellerUi"
import { PaymentStatusBadge, ProductThumb, RatingStars } from "@/components/buyer/BuyerUi"
import {
  AdminModal,
  AdminNotice,
  AdminPageIntro,
  AdminPagination,
  AdminSearchField,
  AdminSelectField,
  AdminToolbar,
  DetailSection,
  InfoRow,
  TransactionStatusBadge,
  adminFieldClass,
  formatAdminDateTime,
} from "@/components/admin/AdminUi"

function getMessage(error: unknown, fallback = "Could not load orders."): string {
  return error instanceof ApiClientError ? error.message : fallback
}

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
]

const PAYMENT_OPTIONS = [
  { value: "all", label: "All payment states" },
  { value: "unpaid", label: "Unpaid" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
]

function ShippingAddress({ value }: { value: unknown }) {
  if (typeof value === "string" && value.trim()) {
    return (
      <p className="whitespace-pre-line py-2 text-sm leading-relaxed text-[var(--color-text-secondary)]">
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
        <div className="space-y-1 py-2 text-sm text-[var(--color-text-secondary)]">
          {entries.map(([key, item]) => (
            <p key={key}>
              <span className="capitalize text-[var(--color-text-muted)]">
                {key.replace(/([A-Z])/g, " $1")}:{" "}
              </span>
              {String(item)}
            </p>
          ))}
        </div>
      )
    }
  }
  return <p className="py-2 text-sm text-[var(--color-text-muted)]">No shipping address recorded.</p>
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [meta, setMeta] = useState<PageMeta | undefined>()
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState("")
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [paymentStatus, setPaymentStatus] = useState("all")
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const [detail, setDetail] = useState<AdminOrderDetail | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState("")

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 400)
    return () => clearTimeout(timer)
  }, [searchInput])

  const loadOrders = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const result = await adminApi.getOrders({
        page,
        limit: 10,
        search: search || undefined,
        status: status === "all" ? undefined : status,
        paymentStatus: paymentStatus === "all" ? undefined : paymentStatus,
        from: from || undefined,
        to: to || undefined,
      })
      setOrders(result.items)
      setMeta(result.meta)
    } catch (loadError) {
      setError(getMessage(loadError))
    } finally {
      setLoading(false)
    }
  }, [page, search, status, paymentStatus, from, to])

  useEffect(() => {
    void loadOrders()
  }, [loadOrders])

  const openDetail = async (orderId: string) => {
    setDetailOpen(true)
    setDetail(null)
    setDetailError("")
    setDetailLoading(true)
    try {
      setDetail(await adminApi.getOrder(orderId))
    } catch (loadError) {
      setDetailError(getMessage(loadError, "Could not load this order."))
    } finally {
      setDetailLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageIntro
        eyebrow="Fulfilment"
        title="Manage Orders"
        description="Search and inspect orders with their fulfilment status and payment state shown separately."
        actions={
          <button
            type="button"
            onClick={() => void loadOrders()}
            className="bk-transition inline-flex h-10 cursor-pointer items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
          >
            <RotateCw className="size-4" aria-hidden="true" /> Refresh
          </button>
        }
      />

      <AdminNotice>
        Orders are view-only here. Administrative cancel/refund actions are not available because
        the backend does not yet have a Stripe refund workflow, and payment status can never be set
        manually.
      </AdminNotice>

      <AdminToolbar>
        <AdminSearchField
          value={searchInput}
          onChange={setSearchInput}
          placeholder="Order ID, buyer, seller or listing"
          label="Search orders"
        />
        <AdminSelectField
          label="Order status"
          value={status}
          onChange={(value) => {
            setStatus(value)
            setPage(1)
          }}
          options={STATUS_OPTIONS}
        />
        <AdminSelectField
          label="Payment status"
          value={paymentStatus}
          onChange={(value) => {
            setPaymentStatus(value)
            setPage(1)
          }}
          options={PAYMENT_OPTIONS}
        />
        <label className="block w-full sm:w-auto">
          <span className="mb-1.5 block text-xs font-semibold text-[var(--color-text-secondary)]">
            From
          </span>
          <input
            type="date"
            value={from}
            onChange={(event) => {
              setFrom(event.target.value)
              setPage(1)
            }}
            className={adminFieldClass}
          />
        </label>
        <label className="block w-full sm:w-auto">
          <span className="mb-1.5 block text-xs font-semibold text-[var(--color-text-secondary)]">
            To
          </span>
          <input
            type="date"
            value={to}
            onChange={(event) => {
              setTo(event.target.value)
              setPage(1)
            }}
            className={adminFieldClass}
          />
        </label>
      </AdminToolbar>

      {error && <SellerError message={error} onRetry={() => void loadOrders()} />}

      {loading ? (
        <SellerLoading label="Loading orders…" />
      ) : orders.length === 0 ? (
        <SellerEmpty
          title="No orders found"
          description="Try a different search term, status, payment state or date range."
        />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)] lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px] text-left text-sm">
                <thead className="bg-[var(--color-background)] text-xs uppercase tracking-wide text-[var(--color-text-secondary)]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Order</th>
                    <th className="px-4 py-3 font-semibold">Buyer</th>
                    <th className="px-4 py-3 font-semibold">Seller</th>
                    <th className="px-4 py-3 font-semibold">Amount</th>
                    <th className="px-4 py-3 font-semibold">Order status</th>
                    <th className="px-4 py-3 font-semibold">Payment</th>
                    <th className="px-4 py-3 font-semibold">Placed</th>
                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-[var(--color-surface-hover)]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <ProductThumb image={order.listing?.image} />
                          <div className="min-w-0">
                            <p className="max-w-48 truncate font-semibold text-[var(--color-text)]">
                              {order.listing?.title ?? "Listing unavailable"}
                            </p>
                            <p className="text-xs text-[var(--color-text-muted)] [font-family:var(--font-mono)]">
                              {order.id.slice(-8)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-[var(--color-text)]">
                          {order.buyer?.name ?? "Unavailable"}
                        </p>
                        <p className="text-xs text-[var(--color-text-secondary)]">
                          {order.buyer?.email ?? ""}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-[var(--color-text)]">
                          {order.seller?.businessName || order.seller?.name || "Unavailable"}
                        </p>
                        <p className="text-xs text-[var(--color-text-secondary)]">
                          {order.seller?.email ?? ""}
                        </p>
                      </td>
                      <td className="px-4 py-3 font-bold text-[var(--color-price)]">
                        {formatBdt(order.amount)}
                      </td>
                      <td className="px-4 py-3">
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="px-4 py-3">
                        <PaymentStatusBadge status={order.paymentStatus} />
                      </td>
                      <td className="px-4 py-3 text-xs text-[var(--color-text-secondary)]">
                        {formatAdminDateTime(order.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => void openDetail(order.id)}
                          className="bk-transition inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--radius-full)] border border-[var(--color-border)] px-3 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
                        >
                          <Eye className="size-3.5" aria-hidden="true" /> View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-3 lg:hidden">
            {orders.map((order) => (
              <article
                key={order.id}
                className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)]"
              >
                <div className="flex items-start gap-3">
                  <ProductThumb image={order.listing?.image} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-[var(--color-text)]">
                      {order.listing?.title ?? "Listing unavailable"}
                    </p>
                    <p className="break-all text-xs text-[var(--color-text-muted)] [font-family:var(--font-mono)]">
                      {order.id}
                    </p>
                    <p className="mt-1 text-base font-bold text-[var(--color-price)]">
                      {formatBdt(order.amount)}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <OrderStatusBadge status={order.status} />
                  <PaymentStatusBadge status={order.paymentStatus} />
                </div>
                <div className="mt-2 space-y-0.5 text-xs text-[var(--color-text-secondary)]">
                  <p>Buyer: {order.buyer?.name ?? "Unavailable"}</p>
                  <p>Seller: {order.seller?.businessName || order.seller?.name || "Unavailable"}</p>
                  <p>Placed {formatAdminDateTime(order.createdAt)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void openDetail(order.id)}
                  className="bk-transition mt-3 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[var(--radius-full)] border border-[var(--color-border)] px-3.5 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                >
                  <Eye className="size-3.5" aria-hidden="true" /> View details
                </button>
              </article>
            ))}
          </div>

          <AdminPagination page={page} meta={meta} onPageChange={setPage} noun="orders" />
        </>
      )}

      <AdminModal
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        title={detail ? `Order ${detail.id}` : "Order details"}
        description={detail?.listing?.title}
        size="lg"
      >
        {detailLoading ? (
          <SellerLoading label="Loading order details…" />
        ) : detailError ? (
          <SellerError message={detailError} />
        ) : detail ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <OrderStatusBadge status={detail.status} />
              <span className="text-xs text-[var(--color-text-secondary)]">Order status</span>
              <span className="mx-1 text-[var(--color-border-strong)]">|</span>
              <PaymentStatusBadge status={detail.paymentStatus} />
              <span className="text-xs text-[var(--color-text-secondary)]">Payment status</span>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <DetailSection title="Order">
                <InfoRow label="Order ID" mono>{detail.id}</InfoRow>
                <InfoRow label="Amount">{formatBdt(detail.amount)}</InfoRow>
                <InfoRow label="Created">{formatAdminDateTime(detail.createdAt)}</InfoRow>
                <InfoRow label="Updated">{formatAdminDateTime(detail.updatedAt)}</InfoRow>
              </DetailSection>
              <DetailSection title="Listing">
                <InfoRow label="Title">{detail.listing?.title ?? "Unavailable"}</InfoRow>
                <InfoRow label="Price">
                  {detail.listing ? formatBdt(detail.listing.price) : "—"}
                </InfoRow>
                <InfoRow label="Listing status">{detail.listing?.status ?? "—"}</InfoRow>
                <InfoRow label="Listing ID" mono>{detail.listing?.id ?? "—"}</InfoRow>
              </DetailSection>
              <DetailSection title="Buyer">
                <InfoRow label="Name">{detail.buyer?.name ?? "Unavailable"}</InfoRow>
                <InfoRow label="Email">{detail.buyer?.email ?? "—"}</InfoRow>
                <InfoRow label="Buyer ID" mono>{detail.buyer?.id ?? "—"}</InfoRow>
              </DetailSection>
              <DetailSection title="Seller">
                <InfoRow label="Name">{detail.seller?.name ?? "Unavailable"}</InfoRow>
                <InfoRow label="Business name">{detail.seller?.businessName || "—"}</InfoRow>
                <InfoRow label="Email">{detail.seller?.email ?? "—"}</InfoRow>
                <InfoRow label="Seller ID" mono>{detail.seller?.id ?? "—"}</InfoRow>
              </DetailSection>
            </div>

            <DetailSection title="Shipping address">
              <ShippingAddress value={detail.shippingAddress} />
            </DetailSection>

            <section>
              <h4 className="text-sm font-bold text-[var(--color-text)]">
                Payment records ({detail.payments.length})
              </h4>
              <div className="mt-2 space-y-2">
                {detail.payments.length === 0 ? (
                  <p className="rounded-[var(--radius-md)] border border-dashed border-[var(--color-border-strong)] p-4 text-sm text-[var(--color-text-secondary)]">
                    No payment records exist for this order yet.
                  </p>
                ) : (
                  detail.payments.map((payment) => (
                    <div
                      key={payment.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-background)] p-3"
                    >
                      <div className="min-w-0">
                        <p className="break-all text-xs font-semibold text-[var(--color-text)] [font-family:var(--font-mono)]">
                          {payment.transactionId}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">
                          {payment.method} · {formatAdminDateTime(payment.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[var(--color-price)]">
                          {formatBdt(payment.amount)}
                        </span>
                        <TransactionStatusBadge status={payment.status} />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section>
              <h4 className="text-sm font-bold text-[var(--color-text)]">Buyer review</h4>
              <div className="mt-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-background)] p-3">
                {detail.review ? (
                  <>
                    <div className="flex flex-wrap items-center gap-2">
                      <RatingStars rating={detail.review.rating} />
                      <span className="text-xs text-[var(--color-text-secondary)]">
                        {formatAdminDateTime(detail.review.createdAt)}
                      </span>
                    </div>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[var(--color-text-secondary)]">
                      {detail.review.comment}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-[var(--color-text-secondary)]">
                    No review has been submitted for this order.
                  </p>
                )}
              </div>
            </section>
          </div>
        ) : null}
      </AdminModal>
    </div>
  )
}
