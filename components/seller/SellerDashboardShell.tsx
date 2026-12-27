"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import {
  BarChart3,
  Boxes,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Store,
  UserRound,
  X,
} from "lucide-react"
import toast from "react-hot-toast"
import ThemeToggle from "@/components/ThemeToggle"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { signOut } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

interface SellerDashboardShellProps {
  user: {
    name: string
    image: string | null
  }
  children: React.ReactNode
}

const NAV_ITEMS = [
  { label: "Overview", href: "/dashboard/seller", icon: LayoutDashboard, exact: true },
  { label: "My Listings", href: "/dashboard/seller/listings", icon: Boxes },
  { label: "Add New Listing", href: "/dashboard/seller/listings/new", icon: Plus },
  { label: "Orders", href: "/dashboard/seller/orders", icon: ClipboardList },
  { label: "Sales Analytics", href: "/dashboard/seller/analytics", icon: BarChart3 },
  { label: "Seller Profile", href: "/dashboard/seller/profile", icon: UserRound },
]

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean).slice(0, 2)
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("") || "S"
}

function getPageTitle(pathname: string): string {
  if (pathname.endsWith("/listings/new")) return "Add New Listing"
  if (pathname.includes("/listings/") && pathname.endsWith("/edit")) return "Edit Listing"
  if (pathname.includes("/orders/")) return "Order Details"
  if (pathname.startsWith("/dashboard/seller/listings")) return "My Listings"
  if (pathname.startsWith("/dashboard/seller/orders")) return "Orders"
  if (pathname.startsWith("/dashboard/seller/analytics")) return "Sales Analytics"
  if (pathname.startsWith("/dashboard/seller/profile")) return "Seller Profile"
  return "Seller Overview"
}

export default function SellerDashboardShell({
  user,
  children,
}: SellerDashboardShellProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const title = getPageTitle(pathname)

  useEffect(() => {
    if (!mobileOpen) return

    const previousOverflow = document.body.style.overflow
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false)
    }

    document.body.style.overflow = "hidden"
    document.addEventListener("keydown", handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [mobileOpen])

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)")
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileOpen(false)
    }

    mediaQuery.addEventListener("change", handleChange)
    return () => mediaQuery.removeEventListener("change", handleChange)
  }, [])

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await signOut()
      router.replace("/")
      router.refresh()
    } catch {
      toast.error("Could not sign out. Please try again.")
      setLoggingOut(false)
    }
  }

  const navLinks = (
    <>
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon
        const isNewListingRoute =
          item.href === "/dashboard/seller/listings" &&
          pathname.startsWith(`${item.href}/new`)
        const active = item.exact
          ? pathname === item.href
          : !isNewListingRoute &&
            (pathname === item.href || pathname.startsWith(`${item.href}/`))

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            aria-current={active ? "page" : undefined}
            className={cn(
              "bk-transition flex min-h-11 items-center gap-3 rounded-[var(--radius-md)] px-3.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]",
              active
                ? "bg-[var(--color-primary-light)] text-[var(--color-primary)]"
                : "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)]",
            )}
          >
            <Icon className="size-[18px] shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        )
      })}
    </>
  )

  const sidebar = (
    <div className="flex h-full flex-col bg-[var(--color-surface)]">
      <div className="flex h-[72px] items-center justify-between border-b border-[var(--color-border)] px-5">
        <Link href="/" aria-label="BechoKino marketplace home" className="inline-flex items-center">
          <Image
            src="/main-logo.png"
            alt="BechoKino"
            width={144}
            height={36}
            priority
            className="h-8 w-auto object-contain dark:brightness-0 dark:invert"
          />
        </Link>
        <div className="flex items-center gap-2">
          <span className="rounded-[var(--radius-full)] bg-[var(--color-primary-light)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-primary)] [font-family:var(--font-mono)]">
            Seller
          </span>
          {mobileOpen && (
            <button type="button" aria-label="Close seller navigation" onClick={() => setMobileOpen(false)} className="bk-transition inline-flex size-9 cursor-pointer items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] lg:hidden">
              <X className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <nav aria-label="Seller dashboard" className="flex-1 space-y-1 overflow-y-auto p-4">
        <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)] [font-family:var(--font-mono)]">
          Workspace
        </p>
        {navLinks}
      </nav>

      <div className="border-t border-[var(--color-border)] p-4 pb-2">
        <Link href="/dashboard/seller/profile" onClick={() => setMobileOpen(false)} className="bk-transition flex min-w-0 items-center gap-3 rounded-[var(--radius-lg)] p-2 hover:bg-[var(--color-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]">
          <Avatar className="size-10 shrink-0 border border-[var(--color-border)]" aria-label={`${user.name} avatar`}>
            {user.image && <AvatarImage src={user.image} alt="" />}
            <AvatarFallback className="bg-[var(--color-primary-light)] text-xs font-bold text-[var(--color-primary)]">{initials(user.name)}</AvatarFallback>
          </Avatar>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-[var(--color-text)]">{user.name}</span>
            <span className="mt-0.5 block text-xs text-[var(--color-text-secondary)]">Seller profile</span>
          </span>
          <UserRound className="size-4 shrink-0 text-[var(--color-text-muted)]" aria-hidden="true" />
        </Link>
      </div>

      <div className="space-y-1 border-t border-[var(--color-border)] p-4 pt-2">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="bk-transition flex min-h-11 items-center gap-3 rounded-[var(--radius-md)] px-3.5 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
        >
          <Store className="size-[18px]" aria-hidden="true" />
          Back to Marketplace
        </Link>
        <button
          type="button"
          disabled={loggingOut}
          onClick={handleLogout}
          className="bk-transition flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-[var(--radius-md)] px-3.5 text-sm font-medium text-[var(--color-error)] hover:bg-[var(--color-error-light)] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
        >
          <LogOut className="size-[18px]" aria-hidden="true" />
          {loggingOut ? "Signing out…" : "Log out"}
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-text)] lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[260px] border-r border-[var(--color-border)] lg:block">
        {sidebar}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Seller dashboard navigation">
          <button
            type="button"
            aria-label="Close seller navigation"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 cursor-default bg-[var(--color-overlay)]"
          />
          <aside id="seller-mobile-navigation" className="relative z-10 h-full w-[min(86vw,300px)] border-r border-[var(--color-border)] shadow-[var(--shadow-lg)]">
            {sidebar}
          </aside>
        </div>
      )}

      <div className="min-w-0 lg:col-start-2">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between gap-3 border-b border-[var(--color-border)] bg-[var(--color-background)]/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={mobileOpen}
              aria-controls="seller-mobile-navigation"
              onClick={() => setMobileOpen((open) => !open)}
              className="bk-transition inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] hover:border-[var(--color-primary)] lg:hidden"
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
            <div className="min-w-0">
              <p className="hidden text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)] sm:block [font-family:var(--font-mono)]">
                BechoKino seller center
              </p>
              <h1 className="truncate text-lg font-bold text-[var(--color-text)] sm:mt-0.5 sm:text-xl">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link href="/dashboard/seller/profile" className="bk-transition hidden items-center gap-2 rounded-[var(--radius-full)] pr-1 text-sm font-medium text-[var(--color-text)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)] md:inline-flex">
              <span className="max-w-28 truncate">{user.name}</span>
              <Avatar className="size-9 border border-[var(--color-border)]" aria-label={`${user.name} avatar`}>
                {user.image && <AvatarImage src={user.image} alt="" />}
                <AvatarFallback className="bg-[var(--color-primary-light)] text-xs font-bold text-[var(--color-primary)]">{initials(user.name)}</AvatarFallback>
              </Avatar>
            </Link>
            <ThemeToggle />
            <Link
              href="/dashboard/seller/listings/new"
              className="bk-transition inline-flex h-10 items-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-accent)] px-3.5 text-sm font-semibold text-[var(--color-text-inverse)] shadow-[var(--shadow-sm)] hover:bg-[var(--color-accent-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)] sm:px-4"
            >
              <Plus className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Add listing</span>
              <span className="sm:hidden">Add</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-9">
          {children}
        </main>
      </div>
    </div>
  )
}
