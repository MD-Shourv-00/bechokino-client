"use client"

import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import {
  ArrowRight,
  Boxes,
  ClipboardList,
  Clock3,
  FolderTree,
  RotateCw,
  ShieldCheck,
  Store,
  Users,
  Wallet,
} from "lucide-react"
import { ApiClientError } from "@/lib/api/client"
import { adminApi } from "@/lib/api/admin"
import { formatBdt } from "@/lib/utils"
import type { AdminStats } from "@/types/admin-dashboard"
import {
  OrderStatusBadge,
  RevenueStatCard,
  SellerEmpty,
  SellerError,
  SellerLoading,
  SellerStatCard,
} from "@/components/seller/SellerUi"
import {
  AdminApplicationStatusBadge,
  AdminPageIntro,
  formatAdminDate,
} from "@/components/admin/AdminUi"

function getMessage(error: unknown): string {
  return error instanceof ApiClientError ? error.message : "Unable to load admin analytics."
}

function shortMonth(month: string): string {
  const [year, monthPart] = month.split("-")
  const date = new Date(Number(year), Number(monthPart) - 1, 1)
  if (Number.isNaN(date.getTime())) return month
  return new Intl.DateTimeFormat("en-BD", { month: "short" }).format(date)
}

function RevenueChart({ data }: { data: AdminStats["revenue"]["monthly"] }) {
  const max = Math.max(1, ...data.map((row) => row.revenue))
  return (
    <div>
      <div
        className="flex h-44 items-end gap-1.5 sm:gap-2"
        role="img"
        aria-label="Monthly verified revenue for the last 12 months"
      >
        {data.map((row, index) => {
          const height = row.revenue > 0 ? Math.max(6, Math.round((row.revenue / max) * 100)) : 2
          return (
            <div key={row.month} className="group flex h-full min-w-0 flex-1 flex-col justify-end">
              <div className="relative flex h-full items-end">
                <div
                  className="w-full rounded-t-[var(--radius-sm)] bg-[var(--color-primary)] transition-opacity group-hover:opacity-80"
                  style={{ height: `${height}%` }}
                  title={`${row.month}: ${formatBdt(row.revenue)} · ${row.paidOrders} paid order${row.paidOrders === 1 ? "" : "s"}`}
                />
              </div>
              <span className="mt-2 truncate text-center text-[10px] text-[var(--color-text-muted)]">
                {index % 2 === 0 ? shortMonth(row.month) : ""}
              </span>
            </div>
          )
        })}
      </div>
      <div className="mt-3 flex flex-wrap justify-between gap-2 border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-text-secondary)]">
        <span>Peak month: {formatBdt(max)}</span>
        <span>
          Last 12 months:{" "}
          {formatBdt(data.reduce((sum, row) => sum + row.revenue, 0))}
        </span>
      </div>
    </div>
  )
}

const QUICK_LINKS = [
  { label: "Manage users", href: "/dashboard/admin/users", icon: Users },
  { label: "Seller applications", href: "/dashboard/admin/seller-applications", icon: Store },
  { label: "Manage listings", href: "/dashboard/admin/listings", icon: Boxes },
  { label: "Manage categories", href: "/dashboard/admin/categories", icon: FolderTree },
  { label: "Manage orders", href: "/dashboard/admin/orders", icon: ClipboardList },
  { label: "Transactions", href: "/dashboard/admin/transactions", icon: Wallet },
]

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const loadStats = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      setStats(await adminApi.getStats())
    } catch (loadError) {
      setError(getMessage(loadError))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadStats()
  }, [loadStats])

  if (loading) return <SellerLoading label="Loading admin analytics…" />

  const orderStatusRows = stats?.orders.statusDistribution ?? []
  const maxStatusCount = Math.max(1, ...orderStatusRows.map((row) => row.count))
  const monthlyOrders = stats?.monthlyOrders ?? []
  const maxMonthlyOrders = Math.max(1, ...monthlyOrders.map((row) => row.orders))

  return (
    <div className="space-y-7">
      <AdminPageIntro
        eyebrow="Platform at a glance"
        title="Admin overview"
        description="Live marketplace health across users, sellers, listings, orders and verified revenue."
        actions={
          <button
            type="button"
            onClick={() => void loadStats()}
            className="bk-transition inline-flex h-10 w-fit cursor-pointer items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
          >
            <RotateCw className="size-4" aria-hidden="true" /> Refresh
          </button>
        }
      />

      {error && <SellerError message={error} onRetry={() => void loadStats()} />}

      <section aria-label="Key statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SellerStatCard
          label="Total users"
          value={stats?.totalUsers ?? null}
          hint={
            stats
              ? `${stats.totalBuyers.toLocaleString("en-BD")} buyers · ${stats.totalSellers.toLocaleString("en-BD")} sellers · ${stats.totalAdmins.toLocaleString("en-BD")} admins`
              : undefined
          }
          icon={Users}
        />
        <RevenueStatCard
          label="Verified revenue"
          value={stats?.revenue.totalVerified ?? null}
          hint={
            stats
              ? `${stats.payments.paidOrders.toLocaleString("en-BD")} paid orders · excludes failed, pending, refunded & duplicates`
              : undefined
          }
          icon={Wallet}
          accent="success"
        />
        <SellerStatCard
          label="Total listings"
          value={stats?.totalListings ?? null}
          hint={
            stats
              ? `${stats.pendingListings.toLocaleString("en-BD")} pending · ${stats.rejectedListings.toLocaleString("en-BD")} rejected`
              : undefined
          }
          icon={Boxes}
          accent="info"
        />
        <SellerStatCard
          label="Pending seller applications"
          value={stats?.pendingSellerApplications ?? null}
          hint={
            stats
              ? `${stats.sellers.approved.toLocaleString("en-BD")} approved sellers`
              : undefined
          }
          icon={Store}
          accent="warning"
        />
      </section>

      <section aria-label="More statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SellerStatCard
          label="Total orders"
          value={stats?.totalOrders ?? null}
          hint={`${stats?.payments.totalTransactions.toLocaleString("en-BD") ?? "—"} payment records`}
          icon={ClipboardList}
          accent="primary"
        />
        <SellerStatCard
          label="Approved listings"
          value={stats?.approvedListings ?? null}
          hint={
            stats
              ? `${stats.listings.active.toLocaleString("en-BD")} active · ${stats.listings.featured.toLocaleString("en-BD")} featured`
              : undefined
          }
          icon={ShieldCheck}
          accent="success"
        />
        <SellerStatCard
          label="Pending listings"
          value={stats?.pendingListings ?? null}
          hint={
            stats ? `${stats.listings.sold.toLocaleString("en-BD")} sold` : undefined
          }
          icon={Clock3}
          accent="warning"
        />
        <SellerStatCard
          label="Total reviews"
          value={stats?.reviews.total ?? null}
          hint={
            stats ? `${stats.bannedUsers.toLocaleString("en-BD")} banned accounts` : undefined
          }
          icon={Store}
          accent="accent"
        />
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[var(--color-text)]">Monthly verified revenue</h3>
              <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                Paid, deduplicated payments over the last 12 UTC months (BDT)
              </p>
            </div>
            <span className="rounded-[var(--radius-full)] bg-[var(--color-success-light)] px-2.5 py-1 text-xs font-semibold text-[var(--color-success)]">
              {formatBdt(stats?.revenue.totalVerified ?? 0)} all time
            </span>
          </div>
          <div className="mt-5">
            {stats && stats.revenue.monthly.length > 0 ? (
              <RevenueChart data={stats.revenue.monthly} />
            ) : (
              <SellerEmpty title="No revenue data yet" description="Verified payments will appear here." />
            )}
          </div>
        </section>

        <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5">
          <h3 className="text-base font-bold text-[var(--color-text)]">Order status distribution</h3>
          <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
            All orders grouped by their current status
          </p>
          <div className="mt-5 space-y-3">
            {orderStatusRows.length > 0 ? (
              orderStatusRows.map((row) => (
                <div key={row.status}>
                  <div className="mb-1 flex items-center justify-between gap-3">
                    <OrderStatusBadge status={row.status} />
                    <span className="text-sm font-semibold text-[var(--color-text)]">
                      {row.count.toLocaleString("en-BD")}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-[var(--radius-full)] bg-[var(--color-secondary)]">
                    <div
                      className="h-full rounded-[var(--radius-full)] bg-[var(--color-primary)]"
                      style={{ width: `${Math.max(2, Math.round((row.count / maxStatusCount) * 100))}%` }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <SellerEmpty title="No orders yet" description="Orders placed on BechoKino will be summarised here." />
            )}
          </div>
        </section>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[var(--color-text)]">Monthly orders</h3>
              <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                Order volume for the last 12 UTC months
              </p>
            </div>
            <Link
              href="/dashboard/admin/orders"
              className="bk-transition inline-flex items-center gap-1 rounded-[var(--radius-sm)] text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
            >
              View orders <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div
            className="mt-5 flex h-36 items-end gap-1.5 sm:gap-2"
            role="img"
            aria-label="Order volume for the last 12 months"
          >
            {monthlyOrders.map((row, index) => (
              <div key={row.month} className="flex h-full min-w-0 flex-1 flex-col justify-end">
                <div className="flex h-full items-end">
                  <div
                    className="w-full rounded-t-[var(--radius-sm)] bg-[var(--color-info)]"
                    style={{
                      height: `${row.orders > 0 ? Math.max(6, Math.round((row.orders / maxMonthlyOrders) * 100)) : 2}%`,
                    }}
                    title={`${row.month}: ${row.orders} order${row.orders === 1 ? "" : "s"}`}
                  />
                </div>
                <span className="mt-2 truncate text-center text-[10px] text-[var(--color-text-muted)]">
                  {index % 2 === 0 ? shortMonth(row.month) : ""}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5">
          <h3 className="text-base font-bold text-[var(--color-text)]">Popular categories</h3>
          <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
            Top categories by non-deleted listings
          </p>
          <div className="mt-4 space-y-2">
            {stats && stats.popularCategories.length > 0 ? (
              stats.popularCategories.map((category, index) => (
                <div
                  key={category.categoryId}
                  className="flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-background)] p-3"
                >
                  <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-primary-light)] text-sm font-bold text-[var(--color-primary)]">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[var(--color-text)]">
                      {category.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">
                      {category.listings.toLocaleString("en-BD")} listings ·{" "}
                      {category.activeListings.toLocaleString("en-BD")} active ·{" "}
                      {category.soldListings.toLocaleString("en-BD")} sold
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <SellerEmpty title="No category data" description="Popular categories will appear once listings exist." />
            )}
          </div>
        </section>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-base font-bold text-[var(--color-text)]">Recent users</h3>
            <Link href="/dashboard/admin/users" className="text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]">
              Manage
            </Link>
          </div>
          <div className="mt-3 space-y-1">
            {stats && stats.recentUsers.length > 0 ? (
              stats.recentUsers.map((user) => (
                <div key={user.id} className="rounded-[var(--radius-md)] p-2 hover:bg-[var(--color-surface-hover)]">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-[var(--color-text)]">
                      {user.name || "Unnamed user"}
                    </p>
                    <span className="shrink-0 rounded-[var(--radius-full)] bg-[var(--color-secondary)] px-2 py-0.5 text-[11px] font-semibold capitalize text-[var(--color-text-secondary)]">
                      {user.role || "buyer"}
                    </span>
                  </div>
                  <p className="truncate text-xs text-[var(--color-text-secondary)]">{user.email}</p>
                  <p className="mt-0.5 text-[11px] text-[var(--color-text-muted)]">
                    Joined {formatAdminDate(user.createdAt)}
                    {user.isBanned ? " · banned" : ""}
                  </p>
                </div>
              ))
            ) : (
              <SellerEmpty title="No users yet" description="Registered accounts will appear here." />
            )}
          </div>
        </section>

        <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-base font-bold text-[var(--color-text)]">Recent orders</h3>
            <Link href="/dashboard/admin/orders" className="text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]">
              Manage
            </Link>
          </div>
          <div className="mt-3 space-y-1">
            {stats && stats.recentOrders.length > 0 ? (
              stats.recentOrders.map((order) => (
                <div key={order.id} className="rounded-[var(--radius-md)] p-2 hover:bg-[var(--color-surface-hover)]">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-[var(--color-text)]">
                      {order.listing?.title ?? "Listing unavailable"}
                    </p>
                    <span className="shrink-0 text-sm font-bold text-[var(--color-price)]">
                      {formatBdt(order.amount)}
                    </span>
                  </div>
                  <p className="truncate text-xs text-[var(--color-text-secondary)]">
                    {order.buyer?.name ?? "Unknown buyer"} · {formatAdminDate(order.createdAt)}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <OrderStatusBadge status={order.status} />
                    <span className="inline-flex w-fit items-center rounded-[var(--radius-full)] bg-[var(--color-secondary)] px-2.5 py-1 text-xs font-semibold capitalize text-[var(--color-text-secondary)]">
                      {order.paymentStatus}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <SellerEmpty title="No orders yet" description="Recent orders will appear here." />
            )}
          </div>
        </section>

        <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-base font-bold text-[var(--color-text)]">Recent seller applications</h3>
            <Link href="/dashboard/admin/seller-applications" className="text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]">
              Review
            </Link>
          </div>
          <div className="mt-3 space-y-1">
            {stats && stats.recentApplications.length > 0 ? (
              stats.recentApplications.map((application) => (
                <div key={application.id} className="rounded-[var(--radius-md)] p-2 hover:bg-[var(--color-surface-hover)]">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-[var(--color-text)]">
                      {application.businessName}
                    </p>
                    <AdminApplicationStatusBadge status={application.status} />
                  </div>
                  <p className="truncate text-xs text-[var(--color-text-secondary)]">
                    {application.applicant?.name ?? "Applicant unavailable"} ·{" "}
                    {formatAdminDate(application.createdAt)}
                  </p>
                </div>
              ))
            ) : (
              <SellerEmpty title="No applications yet" description="Seller applications will appear here." />
            )}
          </div>
        </section>
      </div>

      <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5">
        <h3 className="text-base font-bold text-[var(--color-text)]">Quick actions</h3>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {QUICK_LINKS.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className="bk-transition flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-background)] p-3 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
              >
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-primary-light)] text-[var(--color-primary)]">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                {item.label}
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}
