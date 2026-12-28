"use client"

import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Heart,
  PackageCheck,
  RotateCw,
  Search,
  Star,
  Store,
  UserRound,
} from "lucide-react"
import { ApiClientError } from "@/lib/api/client"
import { buyerApi } from "@/lib/api/buyer"
import { formatBdt } from "@/lib/utils"
import type { BuyerOrder, BuyerOverview } from "@/types/buyer-dashboard"
import {
  OrderStatusBadge,
  SellerEmpty,
  SellerError,
  SellerLoading,
  SellerStatCard,
} from "@/components/seller/SellerUi"
import { ProductThumb, formatBuyerDate } from "@/components/buyer/BuyerUi"

function getMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message
  return "Unable to load your dashboard right now."
}

const QUICK_ACTIONS = [
  {
    label: "Browse marketplace",
    description: "Find pre-owned deals from approved sellers",
    href: "/",
    icon: Search,
  },
  {
    label: "View my orders",
    description: "Track deliveries and confirm receipt",
    href: "/dashboard/user/orders",
    icon: ClipboardList,
  },
  {
    label: "Open wishlist",
    description: "Revisit listings you saved for later",
    href: "/dashboard/user/wishlist",
    icon: Heart,
  },
  {
    label: "Write a review",
    description: "Rate delivered orders and help other buyers",
    href: "/dashboard/user/reviews",
    icon: Star,
  },
  {
    label: "Become a seller",
    description: "Apply to start selling on BechoKino",
    href: "/dashboard/user/become-seller",
    icon: Store,
  },
  {
    label: "Edit profile",
    description: "Keep your contact and delivery details current",
    href: "/dashboard/user/profile",
    icon: UserRound,
  },
]

function RecentOrderRow({ order }: { order: BuyerOrder }) {
  return (
    <Link
      href={`/dashboard/user/orders/${order.id}`}
      className="bk-transition flex items-center gap-3 rounded-[var(--radius-md)] p-2 hover:bg-[var(--color-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
    >
      <ProductThumb image={order.listing?.image} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-[var(--color-text)]">
          {order.listing?.title ?? "Listing details unavailable"}
        </p>
        <p className="mt-1 truncate text-xs text-[var(--color-text-secondary)]">
          {order.seller ? `${order.seller.businessName || order.seller.name} · ` : ""}
          {formatBuyerDate(order.createdAt)}
        </p>
      </div>
      <div className="hidden shrink-0 text-right sm:block">
        <p className="text-sm font-bold text-[var(--color-price)]">{formatBdt(order.amount)}</p>
        <div className="mt-1 flex justify-end">
          <OrderStatusBadge status={order.status} />
        </div>
      </div>
    </Link>
  )
}

export default function BuyerOverviewPage() {
  const [overview, setOverview] = useState<BuyerOverview | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const loadOverview = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      setOverview(await buyerApi.getOverview())
    } catch (loadError) {
      setError(getMessage(loadError))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadOverview()
  }, [loadOverview])

  if (loading) return <SellerLoading label="Loading your buyer overview…" />

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)] [font-family:var(--font-mono)]">
            Your activity at a glance
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
            Welcome to your buyer center
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--color-text-secondary)]">
            Follow your orders, saved listings and reviews from one place.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadOverview()}
          className="bk-transition inline-flex h-10 w-fit cursor-pointer items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
        >
          <RotateCw className="size-4" aria-hidden="true" />
          Refresh
        </button>
      </div>

      {error && <SellerError message={error} onRetry={() => void loadOverview()} />}

      <section aria-label="Buyer statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SellerStatCard
          label="Total orders"
          value={overview?.totalOrders ?? null}
          icon={ClipboardList}
        />
        <SellerStatCard
          label="Pending orders"
          value={overview?.pendingOrders ?? null}
          hint="Pending, confirmed or shipped"
          icon={Clock3}
          accent="warning"
        />
        <SellerStatCard
          label="Completed orders"
          value={overview?.completedOrders ?? null}
          hint="Marked as delivered"
          icon={CheckCircle2}
          accent="success"
        />
        <SellerStatCard
          label="Wishlist items"
          value={overview?.wishlistCount ?? null}
          hint="Active saved listings"
          icon={Heart}
          accent="accent"
        />
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[var(--color-text)]">Recent orders</h3>
              <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                Your latest five orders and their current status
              </p>
            </div>
            <Link
              href="/dashboard/user/orders"
              className="bk-transition inline-flex items-center gap-1 rounded-[var(--radius-sm)] text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
            >
              View all <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-4 space-y-1">
            {overview && overview.recentOrders.length > 0 ? (
              overview.recentOrders.map((order) => (
                <RecentOrderRow key={order.id} order={order} />
              ))
            ) : !error ? (
              <SellerEmpty
                title="No orders yet"
                description="Orders you place on BechoKino will appear here."
              />
            ) : null}
          </div>
        </section>

        <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5">
          <div>
            <h3 className="text-base font-bold text-[var(--color-text)]">Quick actions</h3>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              Shortcuts to the things buyers do most
            </p>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {QUICK_ACTIONS.map((action) => {
              const Icon = action.icon
              return (
                <Link
                  key={action.href}
                  href={action.href}
                  className="bk-transition flex items-start gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-background)] p-3 hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
                >
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-primary-light)] text-[var(--color-primary)]">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-[var(--color-text)]">
                      {action.label}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-[var(--color-text-secondary)]">
                      {action.description}
                    </span>
                  </span>
                </Link>
              )
            })}
          </div>
        </section>
      </div>

      <p className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
        <PackageCheck className="size-4" aria-hidden="true" />
        Mark an order as delivered from its details page once your shipped item arrives.
      </p>
    </div>
  )
}
