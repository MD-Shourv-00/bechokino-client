"use client"

import { useCallback, useEffect, useState } from "react"
import { Eye, RotateCw } from "lucide-react"
import { ApiClientError } from "@/lib/api/client"
import { adminApi } from "@/lib/api/admin"
import { formatBdt } from "@/lib/utils"
import type {
  AdminTransactionDetail,
  AdminTransactionRow,
  PageMeta,
} from "@/types/admin-dashboard"
import {
  OrderStatusBadge,
  SellerEmpty,
  SellerError,
  SellerLoading,
} from "@/components/seller/SellerUi"
import { PaymentStatusBadge } from "@/components/buyer/BuyerUi"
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

function getMessage(error: unknown, fallback = "Could not load transactions."): string {
  return error instanceof ApiClientError ? error.message : fallback
}

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
]

function formatGateway(value: unknown): string {
  if (value === null || value === undefined) return "No gateway payload recorded."
  try {
    return JSON.stringify(value, null, 2)
  } catch {
    return String(value)
  }
}

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<AdminTransactionRow[]>([])
  const [meta, setMeta] = useState<PageMeta | undefined>()
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState("")
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [methodInput, setMethodInput] = useState("")
  const [method, setMethod] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const [detail, setDetail] = useState<AdminTransactionDetail | null>(null)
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

  useEffect(() => {
    const timer = setTimeout(() => {
      setMethod(methodInput.trim())
      setPage(1)
    }, 400)
    return () => clearTimeout(timer)
  }, [methodInput])

  const loadTransactions = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const result = await adminApi.getTransactions({
        page,
        limit: 10,
        search: search || undefined,
        status: status === "all" ? undefined : status,
        method: method || undefined,
      })
      setTransactions(result.items)
      setMeta(result.meta)
    } catch (loadError) {
      setError(getMessage(loadError))
    } finally {
      setLoading(false)
    }
  }, [page, search, status, method])

  useEffect(() => {
    void loadTransactions()
  }, [loadTransactions])

  const openDetail = async (transactionId: string) => {
    setDetailOpen(true)
    setDetail(null)
    setDetailError("")
    setDetailLoading(true)
    try {
      setDetail(await adminApi.getTransaction(transactionId))
    } catch (loadError) {
      setDetailError(getMessage(loadError, "Could not load this transaction."))
    } finally {
      setDetailLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageIntro
        eyebrow="Payments"
        title="Transactions"
        description="Inspect payment records with their provider, transaction ID, status and related order."
        actions={
          <button
            type="button"
            onClick={() => void loadTransactions()}
            className="bk-transition inline-flex h-10 cursor-pointer items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
          >
            <RotateCw className="size-4" aria-hidden="true" /> Refresh
          </button>
        }
      />

      <AdminNotice>
        Transactions are read-only. Payment status is controlled exclusively by the verified payment
        flow and cannot be marked paid manually. Refunds are not available because no secure Stripe
        refund workflow exists in the backend yet.
      </AdminNotice>

      <AdminToolbar>
        <AdminSearchField
          value={searchInput}
          onChange={setSearchInput}
          placeholder="Transaction ID or order ID"
          label="Search transactions"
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
        <label className="block w-full sm:w-auto sm:min-w-44">
          <span className="mb-1.5 block text-xs font-semibold text-[var(--color-text-secondary)]">
            Provider / method
          </span>
          <input
            type="text"
            value={methodInput}
            onChange={(event) => setMethodInput(event.target.value)}
            maxLength={40}
            placeholder="e.g. stripe"
            className={adminFieldClass}
          />
        </label>
      </AdminToolbar>

      {error && <SellerError message={error} onRetry={() => void loadTransactions()} />}

      {loading ? (
        <SellerLoading label="Loading transactions…" />
      ) : transactions.length === 0 ? (
        <SellerEmpty
          title="No transactions found"
          description="Try a different search term, status or provider filter."
        />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)] lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-left text-sm">
                <thead className="bg-[var(--color-background)] text-xs uppercase tracking-wide text-[var(--color-text-secondary)]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Transaction ID</th>
                    <th className="px-4 py-3 font-semibold">Provider</th>
                    <th className="px-4 py-3 font-semibold">Amount</th>
                    <th className="px-4 py-3 font-semibold">Payment status</th>
                    <th className="px-4 py-3 font-semibold">Related order</th>
                    <th className="px-4 py-3 font-semibold">Created</th>
                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {transactions.map((transaction) => (
                    <tr key={transaction.id} className="hover:bg-[var(--color-surface-hover)]">
                      <td className="px-4 py-3">
                        <p className="max-w-56 truncate text-xs font-semibold text-[var(--color-text)] [font-family:var(--font-mono)]">
                          {transaction.transactionId}
                        </p>
                      </td>
                      <td className="px-4 py-3 capitalize text-[var(--color-text)]">
                        {transaction.method || "—"}
                      </td>
                      <td className="px-4 py-3 font-bold text-[var(--color-price)]">
                        {formatBdt(transaction.amount)}
                      </td>
                      <td className="px-4 py-3">
                        <TransactionStatusBadge status={transaction.status} />
                      </td>
                      <td className="px-4 py-3">
                        {transaction.order ? (
                          <div>
                            <p className="max-w-48 truncate text-sm text-[var(--color-text)]">
                              {transaction.order.listing?.title ?? "Listing unavailable"}
                            </p>
                            <p className="text-xs text-[var(--color-text-secondary)]">
                              {transaction.order.buyer?.name ?? "Unknown buyer"} ·{" "}
                              {transaction.order.status} · {transaction.order.paymentStatus}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-[var(--color-text-muted)]">
                            Order unavailable
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-[var(--color-text-secondary)]">
                        {formatAdminDateTime(transaction.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => void openDetail(transaction.id)}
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
            {transactions.map((transaction) => (
              <article
                key={transaction.id}
                className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="min-w-0 break-all text-xs font-semibold text-[var(--color-text)] [font-family:var(--font-mono)]">
                    {transaction.transactionId}
                  </p>
                  <TransactionStatusBadge status={transaction.status} />
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="text-base font-bold text-[var(--color-price)]">
                    {formatBdt(transaction.amount)}
                  </span>
                  <span className="text-xs capitalize text-[var(--color-text-secondary)]">
                    {transaction.method || "—"}
                  </span>
                </div>
                <div className="mt-2 space-y-0.5 text-xs text-[var(--color-text-secondary)]">
                  <p>
                    Order:{" "}
                    {transaction.order
                      ? transaction.order.listing?.title ?? transaction.order.id
                      : "Unavailable"}
                  </p>
                  <p>Created {formatAdminDateTime(transaction.createdAt)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void openDetail(transaction.id)}
                  className="bk-transition mt-3 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[var(--radius-full)] border border-[var(--color-border)] px-3.5 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                >
                  <Eye className="size-3.5" aria-hidden="true" /> View details
                </button>
              </article>
            ))}
          </div>

          <AdminPagination
            page={page}
            meta={meta}
            onPageChange={setPage}
            noun="transactions"
          />
        </>
      )}

      <AdminModal
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        title="Transaction details"
        description={detail?.transactionId}
        size="lg"
      >
        {detailLoading ? (
          <SellerLoading label="Loading transaction details…" />
        ) : detailError ? (
          <SellerError message={detailError} />
        ) : detail ? (
          <div className="space-y-4">
            <DetailSection title="Payment">
              <InfoRow label="Transaction ID" mono>{detail.transactionId}</InfoRow>
              <InfoRow label="Payment ID" mono>{detail.id}</InfoRow>
              <InfoRow label="Amount">{formatBdt(detail.amount)}</InfoRow>
              <InfoRow label="Provider / method">{detail.method || "—"}</InfoRow>
              <InfoRow label="Payment status">
                <TransactionStatusBadge status={detail.status} />
              </InfoRow>
              <InfoRow label="Created">{formatAdminDateTime(detail.createdAt)}</InfoRow>
              <InfoRow label="Updated">{formatAdminDateTime(detail.updatedAt)}</InfoRow>
            </DetailSection>

            <DetailSection title="Related order">
              {detail.order ? (
                <>
                  <InfoRow label="Order ID" mono>{detail.order.id}</InfoRow>
                  <InfoRow label="Listing">
                    {detail.order.listing?.title ?? "Listing unavailable"}
                  </InfoRow>
                  <InfoRow label="Amount">{formatBdt(detail.order.amount)}</InfoRow>
                  <InfoRow label="Buyer">
                    {detail.order.buyer
                      ? `${detail.order.buyer.name} (${detail.order.buyer.email})`
                      : "Unavailable"}
                  </InfoRow>
                  <InfoRow label="Seller">
                    {detail.order.seller
                      ? `${detail.order.seller.businessName || detail.order.seller.name} (${detail.order.seller.email})`
                      : "Unavailable"}
                  </InfoRow>
                  <InfoRow label="Order status">
                    <span className="flex flex-wrap items-center gap-2">
                      <OrderStatusBadge status={detail.order.status} />
                      <span className="text-xs text-[var(--color-text-secondary)]">
                        payment
                      </span>
                      <PaymentStatusBadge status={detail.order.paymentStatus} />
                    </span>
                  </InfoRow>
                  <InfoRow label="Placed">{formatAdminDateTime(detail.order.createdAt)}</InfoRow>
                </>
              ) : (
                <p className="py-2 text-sm text-[var(--color-text-muted)]">
                  The related order could not be found.
                </p>
              )}
            </DetailSection>

            <section>
              <h4 className="text-sm font-bold text-[var(--color-text)]">
                All payments for this order ({detail.payments.length})
              </h4>
              <div className="mt-2 space-y-2">
                {detail.payments.map((payment) => (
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
                ))}
              </div>
            </section>

            <section>
              <h4 className="text-sm font-bold text-[var(--color-text)]">Gateway response</h4>
              {detail.gatewayResponse === null || detail.gatewayResponse === undefined ? (
                <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
                  No gateway payload was stored for this payment.
                </p>
              ) : (
                <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-all rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-background)] p-3 text-xs text-[var(--color-text-secondary)] [font-family:var(--font-mono)]">
                  {formatGateway(detail.gatewayResponse)}
                </pre>
              )}
            </section>
          </div>
        ) : null}
      </AdminModal>
    </div>
  )
}
