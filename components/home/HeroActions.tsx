"use client"

import Link from "next/link"
import { ArrowRight, LayoutDashboard, Plus } from "lucide-react"
import {
  getLoginHref,
  SELL_PRODUCT_REDIRECT_PATH,
} from "@/lib/currentUserSession/redirects"
import {
  getDashboardHref,
  getSessionUserSummary,
} from "@/lib/currentUserSession/roles"
import { useSessionClient } from "@/lib/currentUserSession/useSessionClient"

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)]"

const primaryAction = `bk-transition inline-flex h-12 items-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-accent)] px-6 text-sm font-semibold text-[var(--color-text-inverse)] shadow-[var(--shadow-sm)] hover:bg-[var(--color-accent-hover)] ${focusRing}`

const secondaryAction = `bk-transition inline-flex h-12 items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-primary)] bg-[var(--color-surface)] px-6 text-sm font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary-light)] ${focusRing}`

export default function HeroActions() {
  const { user, isLoading } = useSessionClient()
  const summary = getSessionUserSummary(user)

  if (isLoading) {
    return (
      <div className="mt-6 flex flex-wrap items-center gap-3" role="status" aria-live="polite">
        <span className="sr-only">Loading account actions…</span>
        <span
          aria-hidden="true"
          className="inline-flex h-12 w-40 animate-pulse rounded-[var(--radius-full)] bg-[var(--color-secondary)]"
        />
        <span
          aria-hidden="true"
          className="inline-flex h-12 w-36 animate-pulse rounded-[var(--radius-full)] bg-[var(--color-secondary)]"
        />
      </div>
    )
  }

  const role = summary?.role ?? null
  const dashboardHref = role ? getDashboardHref(role) : null

  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <Link href="/listings" className={primaryAction}>
        Explore Products
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>

      {summary === null ? (
        <Link
          href={getLoginHref(SELL_PRODUCT_REDIRECT_PATH)}
          className={secondaryAction}
        >
          <Plus className="size-4" aria-hidden="true" />
          Start Selling
        </Link>
      ) : role === "buyer" ? (
        <Link href="/dashboard/user/become-seller" className={secondaryAction}>
          <Plus className="size-4" aria-hidden="true" />
          Sell Product
        </Link>
      ) : dashboardHref ? (
        <Link href={dashboardHref} className={secondaryAction}>
          <LayoutDashboard className="size-4" aria-hidden="true" />
          View Dashboard
        </Link>
      ) : null}
    </div>
  )
}
