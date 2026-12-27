"use client"

import Image from "next/image"
import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import { ArrowRight, BarChart3, CircleDollarSign, PackageCheck, ShoppingBag } from "lucide-react"
import { sellerApi, SellerApiError } from "@/lib/api/seller"
import { formatBdt } from "@/lib/utils"
import type { SellerAnalytics } from "@/types/seller-dashboard"
import { formatSellerDate, OrderStatusBadge, SellerEmpty, SellerError, SellerLoading } from "@/components/seller/SellerUi"

function messageFrom(error: unknown): string {
  return error instanceof SellerApiError ? error.message : "Could not load sales analytics."
}

function monthLabel(value: string): string {
  const date = new Date(`${value}-01T00:00:00.000Z`)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en", { month: "short", year: "2-digit", timeZone: "UTC" }).format(date)
}

function MonthlyBarChart({
  title,
  description,
  rows,
  metric,
  format,
  icon: Icon,
}: {
  title: string
  description: string
  rows: Array<{ month: string; value: number }>
  metric: string
  format: (value: number) => string
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>
}) {
  const max = Math.max(0, ...rows.map((row) => row.value))
  return (
    <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
      <div className="flex items-start gap-3">
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-primary-light)] text-[var(--color-primary)]"><Icon className="size-5" aria-hidden="true" /></span>
        <div><h3 className="font-bold text-[var(--color-text)]">{title}</h3><p className="mt-1 text-xs text-[var(--color-text-secondary)]">{description}</p></div>
      </div>
      {rows.length === 0 ? <SellerEmpty title="No sales data yet" description="Monthly chart data will appear when paid orders are recorded." /> : (
        <div className="mt-6 overflow-x-auto pb-2">
          <div role="img" aria-label={`${title} by month`} className="flex min-w-[560px] items-end gap-3 border-b border-[var(--color-border)] px-1 pt-3">
            {rows.map((row) => {
              const height = max > 0 ? Math.max(8, (row.value / max) * 100) : 0
              return (
                <div key={row.month} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-2">
                  <span className="max-w-full truncate text-[10px] font-semibold text-[var(--color-text-secondary)]" title={format(row.value)}>{format(row.value)}</span>
                  <div className="flex h-36 w-full items-end justify-center">
                    <div style={{ height: `${height}%` }} className="bk-transition w-full max-w-10 rounded-t-[var(--radius-sm)] bg-[var(--color-primary)]" title={`${metric}: ${format(row.value)}`} />
                  </div>
                  <span className="mb-2 max-w-full truncate text-[10px] text-[var(--color-text-muted)]">{monthLabel(row.month)}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}

function getStatusTone(status: string): string {
  if (status === "delivered") return "bg-[var(--color-success)]"
  if (status === "cancelled" || status === "refunded") return "bg-[var(--color-error)]"
  if (status === "pending") return "bg-[var(--color-warning)]"
  return "bg-[var(--color-info)]"
}

export default function SellerAnalyticsPage() {
  const [analytics, setAnalytics] = useState<SellerAnalytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const loadAnalytics = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      setAnalytics(await sellerApi.getAnalytics())
    } catch (loadError) {
      setError(messageFrom(loadError))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadAnalytics()
  }, [loadAnalytics])

  if (loading) return <SellerLoading label="Loading sales analytics…" />

  const monthlySales = analytics?.monthlySales.map((row) => ({ month: row.month, value: row.paidOrders })) ?? []
  const monthlyRevenue = analytics?.monthlyRevenue.map((row) => ({ month: row.month, value: row.revenue })) ?? []
  const statuses = analytics?.orderStatusDistribution ?? []
  const maxStatus = Math.max(0, ...statuses.map((row) => row.orders))

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)] [font-family:var(--font-mono)]">Performance insights</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">Sales analytics</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--color-text-secondary)]">Charts use paid orders only. Monthly periods are grouped by order creation date in UTC.</p>
        </div>
        <button type="button" onClick={() => void loadAnalytics()} className="bk-transition h-10 w-fit cursor-pointer rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]">Refresh data</button>
      </div>

      {error && <SellerError message={error} onRetry={() => void loadAnalytics()} />}

      <div className="grid gap-5 xl:grid-cols-2">
        <MonthlyBarChart title="Monthly revenue" description="Paid revenue by order-created month" rows={monthlyRevenue} metric="Revenue" format={formatBdt} icon={CircleDollarSign} />
        <MonthlyBarChart title="Monthly sales" description="Count of paid orders by order-created month" rows={monthlySales} metric="Paid orders" format={(value) => value.toLocaleString("en-BD")} icon={ShoppingBag} />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
          <div className="flex items-center gap-3">
            <span className="inline-flex size-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-info-light)] text-[var(--color-info)]"><BarChart3 className="size-5" aria-hidden="true" /></span>
            <div><h3 className="font-bold text-[var(--color-text)]">Order status distribution</h3><p className="mt-1 text-xs text-[var(--color-text-secondary)]">All orders associated with your seller account</p></div>
          </div>
          {statuses.length === 0 ? <div className="mt-5"><SellerEmpty title="No order data yet" description="Order status counts will appear when orders exist." /></div> : (
            <ul className="mt-5 space-y-4">
              {statuses.map((row) => (
                <li key={row.status}>
                  <div className="mb-1.5 flex items-center justify-between gap-3">
                    <OrderStatusBadge status={row.status} />
                    <span className="text-sm font-semibold text-[var(--color-text)]">{row.orders.toLocaleString("en-BD")}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-[var(--radius-full)] bg-[var(--color-secondary)]">
                    <div className={`h-full rounded-[var(--radius-full)] ${getStatusTone(row.status)}`} style={{ width: `${maxStatus > 0 ? (row.orders / maxStatus) * 100 : 0}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="inline-flex size-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-success-light)] text-[var(--color-success)]"><PackageCheck className="size-5" aria-hidden="true" /></span>
              <div><h3 className="font-bold text-[var(--color-text)]">Best-selling listings</h3><p className="mt-1 text-xs text-[var(--color-text-secondary)]">Ranked by paid orders</p></div>
            </div>
            <Link href="/dashboard/seller/listings" aria-label="View listings" className="text-[var(--color-primary)]"><ArrowRight className="size-4" aria-hidden="true" /></Link>
          </div>
          {analytics?.bestSellingListings.length ? (
            <ul className="mt-4 divide-y divide-[var(--color-border)]">
              {analytics.bestSellingListings.map((listing) => (
                <li key={listing.listingId} className="flex items-center gap-3 py-3">
                  <div className="relative size-11 shrink-0 overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-secondary)]">
                    {listing.image && <Image src={listing.image} alt="" fill sizes="44px" unoptimized className="object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-[var(--color-text)]">{listing.title}</p><p className="mt-1 text-xs text-[var(--color-text-secondary)]">{listing.unitsSold} paid {listing.unitsSold === 1 ? "order" : "orders"}</p></div>
                  <p className="shrink-0 text-sm font-bold text-[var(--color-price)]">{formatBdt(listing.revenue)}</p>
                </li>
              ))}
            </ul>
          ) : <div className="mt-5"><SellerEmpty title="No paid sales yet" description="Best-selling listings will appear once orders are paid." /></div>}
        </section>
      </div>

      <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div><h3 className="text-base font-bold text-[var(--color-text)]">Recent paid sales</h3><p className="mt-1 text-xs text-[var(--color-text-secondary)]">Most recent eligible paid orders</p></div>
          <Link href="/dashboard/seller/orders" className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--color-primary)]">All orders <ArrowRight className="size-4" aria-hidden="true" /></Link>
        </div>
        {analytics?.recentSales.length ? (
          <div className="mt-4 divide-y divide-[var(--color-border)]">
            {analytics.recentSales.map((sale) => (
              <Link key={sale.id} href={`/dashboard/seller/orders/${sale.id}`} className="bk-transition flex flex-col gap-2 py-3 hover:bg-[var(--color-surface-hover)] sm:flex-row sm:items-center sm:justify-between sm:px-2">
                <div className="min-w-0"><p className="truncate text-sm font-semibold text-[var(--color-text)]">{sale.listing?.title ?? "Listing"}</p><p className="mt-1 text-xs text-[var(--color-text-secondary)]">{sale.buyer.name} · {formatSellerDate(sale.createdAt)}</p></div>
                <p className="text-sm font-bold text-[var(--color-price)]">{formatBdt(sale.amount)}</p>
              </Link>
            ))}
          </div>
        ) : <div className="mt-5"><SellerEmpty title="No recent sales" description="Paid sales will appear here. No sample analytics are shown." /></div>}
      </section>
    </div>
  )
}
