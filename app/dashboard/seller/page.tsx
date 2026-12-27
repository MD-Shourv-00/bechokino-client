"use client"

import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import Image from "next/image"
import {
  ArrowDownLeft,
  ArrowRight,
  BadgeCheck,
  Boxes,
  CircleDollarSign,
  Clock3,
  ClipboardList,
  PackageCheck,
  PackagePlus,
  RotateCw,
  TrendingUp,
  XCircle,
} from "lucide-react"
import { sellerApi, SellerApiError } from "@/lib/api/seller"
import { formatBdt } from "@/lib/utils"
import type { SellerListing, SellerOrder, SellerOverview } from "@/types/seller-dashboard"
import {
  ListingStatusBadge,
  OrderStatusBadge,
  RevenueStatCard,
  SellerEmpty,
  SellerError,
  SellerLoading,
  SellerStatCard,
  formatSellerDate,
} from "@/components/seller/SellerUi"

function getMessage(error: unknown): string {
  if (error instanceof SellerApiError) return error.message
  return "Unable to load seller dashboard data right now."
}

function RecentListingRow({ listing }: { listing: SellerListing }) {
  return (
    <Link
      href={`/dashboard/seller/listings/${listing.id}/edit`}
      className="bk-transition flex items-center gap-3 rounded-[var(--radius-md)] p-2 hover:bg-[var(--color-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
    >
      <div className="relative size-12 shrink-0 overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-secondary)]">
        {listing.images[0] ? (
          <Image src={listing.images[0]} alt="" fill sizes="48px" unoptimized className="object-cover" />
        ) : (
          <div className="grid size-full place-items-center text-[var(--color-text-muted)]">
            <Boxes className="size-5" aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-[var(--color-text)]">{listing.title}</p>
        <p className="mt-1 text-xs text-[var(--color-text-secondary)]">{formatSellerDate(listing.createdAt)}</p>
      </div>
      <div className="hidden shrink-0 text-right sm:block">
        <p className="text-sm font-bold text-[var(--color-price)]">{formatBdt(listing.price)}</p>
        <div className="mt-1 flex justify-end"><ListingStatusBadge status={listing.status} /></div>
      </div>
    </Link>
  )
}

function RecentOrderRow({ order }: { order: SellerOrder }) {
  return (
    <Link
      href={`/dashboard/seller/orders/${order.id}`}
      className="bk-transition flex items-center gap-3 rounded-[var(--radius-md)] p-2 hover:bg-[var(--color-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
    >
      <div className="relative size-12 shrink-0 overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-secondary)]">
        {order.listing?.image ? (
          <Image src={order.listing.image} alt="" fill sizes="48px" unoptimized className="object-cover" />
        ) : (
          <div className="grid size-full place-items-center text-[var(--color-text-muted)]">
            <PackageCheck className="size-5" aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-[var(--color-text)]">{order.listing?.title ?? "Listing"}</p>
        <p className="mt-1 truncate text-xs text-[var(--color-text-secondary)]">{order.buyer.name} · {formatSellerDate(order.createdAt)}</p>
      </div>
      <div className="hidden shrink-0 text-right sm:block">
        <p className="text-sm font-bold text-[var(--color-price)]">{formatBdt(order.amount)}</p>
        <div className="mt-1 flex justify-end"><OrderStatusBadge status={order.status} /></div>
      </div>
    </Link>
  )
}

export default function SellerOverviewPage() {
  const [overview, setOverview] = useState<SellerOverview | null>(null)
  const [recentListings, setRecentListings] = useState<SellerListing[]>([])
  const [recentOrders, setRecentOrders] = useState<SellerOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const [stats, listings, orders] = await Promise.all([
        sellerApi.getOverview(),
        sellerApi.getListings({ page: 1, limit: 5 }),
        sellerApi.getOrders({ page: 1, limit: 5 }),
      ])
      setOverview(stats)
      setRecentListings(listings.items)
      setRecentOrders(orders.items)
    } catch (loadError) {
      setError(getMessage(loadError))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadDashboard()
  }, [loadDashboard])

  if (loading) return <SellerLoading label="Loading your overview…" />

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)] [font-family:var(--font-mono)]">
            Your shop at a glance
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
            Welcome to your seller center
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--color-text-secondary)]">
            Track your listings, orders and paid sales from one place.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadDashboard()}
          className="bk-transition inline-flex h-10 w-fit cursor-pointer items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
        >
          <RotateCw className="size-4" aria-hidden="true" />
          Refresh
        </button>
      </div>

      {error && <SellerError message={error} onRetry={() => void loadDashboard()} />}

      <section aria-label="Seller statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SellerStatCard label="Total listings" value={overview?.totalListings ?? null} icon={Boxes} />
        <SellerStatCard label="Active listings" value={overview?.activeListings ?? null} icon={BadgeCheck} accent="success" />
        <SellerStatCard label="Pending review" value={overview?.pendingListings ?? null} icon={Clock3} accent="warning" />
        <SellerStatCard label="Rejected listings" value={overview?.rejectedListings ?? null} icon={XCircle} accent="accent" />
        <SellerStatCard label="Sold listings" value={overview?.soldListings ?? null} icon={PackageCheck} accent="info" />
        <SellerStatCard label="Total orders" value={overview?.totalOrders ?? null} icon={ClipboardList} />
        <SellerStatCard label="Orders in progress" value={overview?.pendingOrders ?? null} hint="Awaiting delivery completion" icon={ArrowDownLeft} accent="warning" />
        <SellerStatCard label="Completed orders" value={overview?.completedOrders ?? null} icon={PackagePlus} accent="success" />
        <RevenueStatCard label="Total paid revenue" value={overview?.totalRevenue ?? null} icon={CircleDollarSign} accent="primary" />
        <RevenueStatCard label="This month" value={overview?.monthlyRevenue ?? null} hint="Paid orders created this UTC month" icon={TrendingUp} accent="success" />
      </section>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[var(--color-text)]">Recent listings</h3>
              <p className="mt-1 text-xs text-[var(--color-text-secondary)]">Your newest listings and review status</p>
            </div>
            <Link href="/dashboard/seller/listings" className="bk-transition inline-flex items-center gap-1 rounded-[var(--radius-sm)] text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]">
              View all <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-4 space-y-1">
            {recentListings.length > 0 ? recentListings.map((listing) => <RecentListingRow key={listing.id} listing={listing} />) : (
              <SellerEmpty title="No listings yet" description="Create your first listing to start selling." />
            )}
          </div>
        </section>

        <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[var(--color-text)]">Recent orders</h3>
              <p className="mt-1 text-xs text-[var(--color-text-secondary)]">Latest activity from your sales</p>
            </div>
            <Link href="/dashboard/seller/orders" className="bk-transition inline-flex items-center gap-1 rounded-[var(--radius-sm)] text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]">
              View all <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-4 space-y-1">
            {recentOrders.length > 0 ? recentOrders.map((order) => <RecentOrderRow key={order.id} order={order} />) : (
              <SellerEmpty title="No orders yet" description="Orders for your approved listings will appear here." />
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
