"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  X,
} from "lucide-react"
import toast from "react-hot-toast"
import ThemeToggle from "@/components/ThemeToggle"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { signOut } from "@/lib/auth-client"
import {
  getLoginHref,
  SELL_PRODUCT_REDIRECT_PATH,
} from "@/lib/currentUserSession/redirects"
import {
  getDashboardHref,
  getSessionUserSummary,
  getUserInitials,
  type UserRole,
} from "@/lib/currentUserSession/roles"
import { useSessionClient } from "@/lib/currentUserSession/useSessionClient"
import { cn } from "@/lib/utils"
import type { MarketplaceCategory } from "@/types/marketplace"

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/listings" },
]

const GUEST_SELL_HREF = getLoginHref(SELL_PRODUCT_REDIRECT_PATH)
const BUYER_SELL_HREF = "/dashboard/user/become-seller"

const ROLE_BADGE_STYLES: Record<UserRole, string> = {
  buyer: "bg-[var(--color-primary-light)] text-[var(--color-primary)]",
  seller: "bg-[var(--color-success-light)] text-[var(--color-success)]",
  admin: "bg-[var(--color-info-light)] text-[var(--color-info)]",
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)]"

function RoleBadge({ role, className }: { role: UserRole | null; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-[var(--radius-full)] px-2 py-0.5 text-[10px] font-semibold [font-family:var(--font-mono)]",
        role ? ROLE_BADGE_STYLES[role] : "bg-[var(--color-secondary)] text-[var(--color-text-secondary)]",
        className,
      )}
    >
      {role ?? "member"}
    </span>
  )
}

export default function Navbar({ categories }: { categories: MarketplaceCategory[] }) {
  const router = useRouter()
  const { user, isLoading } = useSessionClient()
  const summary = getSessionUserSummary(user)
  const role = summary?.role ?? null
  const dashboardHref = role ? getDashboardHref(role) : null

  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const profileRef = useRef<HTMLDivElement>(null)

  const closeMenu = () => setMenuOpen(false)

  useEffect(() => {
    if (!menuOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false)
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    document.addEventListener("keydown", handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [menuOpen])

  useEffect(() => {
    if (!profileOpen) return

    const handlePointerDown = (event: PointerEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setProfileOpen(false)
    }

    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [profileOpen])

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)")
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false)
    }

    mediaQuery.addEventListener("change", handleChange)
    return () => mediaQuery.removeEventListener("change", handleChange)
  }, [])

  const handleLogout = async () => {
    if (loggingOut) return

    setLoggingOut(true)
    try {
      await signOut()
      setProfileOpen(false)
      setMenuOpen(false)
      toast.success("You have been logged out.")
      router.refresh()
    } catch {
      toast.error("Could not log out. Please try again.")
    } finally {
      setLoggingOut(false)
    }
  }

  const avatar = summary ? (
    <Avatar
      className="size-8 shrink-0 border border-[var(--color-border)]"
      aria-label={`${summary.name} avatar`}
    >
      {summary.image && <AvatarImage src={summary.image} alt="" />}
      <AvatarFallback className="bg-[var(--color-primary-light)] text-[11px] font-bold text-[var(--color-primary)]">
        {getUserInitials(summary.name)}
      </AvatarFallback>
    </Avatar>
  ) : null

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--color-border)] bg-[var(--color-background)]">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-text-inverse)] focus:not-sr-only focus:absolute focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>

      <div className="bk-container flex h-16 items-center gap-3 lg:h-[72px] lg:gap-5">
        <Link
          href="/"
          onClick={closeMenu}
          aria-label="BechoKino home"
          className={`inline-flex shrink-0 items-center rounded-[var(--radius-md)] ${focusRing}`}
        >
          <Image
            src="/main-logo.png"
            alt="BechoKino"
            width={152}
            height={44}
            priority
            className="h-8 w-auto object-contain dark:brightness-0 dark:invert"
          />
        </Link>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />

          {isLoading ? (
            <>
              <span
                aria-hidden="true"
                className="hidden h-10 w-28 animate-pulse rounded-[var(--radius-full)] bg-[var(--color-secondary)] sm:inline-flex"
              />
              <span
                aria-hidden="true"
                className="inline-flex size-10 animate-pulse rounded-[var(--radius-full)] bg-[var(--color-secondary)]"
              />
              <span className="sr-only" role="status">
                Checking your session…
              </span>
            </>
          ) : summary === null ? (
            <>
              <Link
                href="/login"
                onClick={closeMenu}
                className={`bk-transition hidden h-10 items-center rounded-[var(--radius-full)] px-3 text-sm font-semibold text-[var(--color-text)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-primary)] lg:inline-flex ${focusRing}`}
              >
                Log in
              </Link>

              <Link
                href="/sign-up"
                onClick={closeMenu}
                className={`bk-transition hidden h-10 items-center rounded-[var(--radius-full)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] lg:inline-flex ${focusRing}`}
              >
                Register
              </Link>

              <Link
                href={GUEST_SELL_HREF}
                onClick={closeMenu}
                className={`bk-transition hidden h-10 items-center gap-1.5 rounded-[var(--radius-full)] bg-[var(--color-accent)] px-4 text-sm font-semibold text-[var(--color-text-inverse)] shadow-[var(--shadow-sm)] hover:bg-[var(--color-accent-hover)] sm:inline-flex ${focusRing}`}
              >
                <Plus className="size-4" aria-hidden="true" />
                Sell Product
              </Link>
            </>
          ) : (
            <>
              {role === "buyer" && (
                <Link
                  href={BUYER_SELL_HREF}
                  onClick={closeMenu}
                  className={`bk-transition hidden h-10 items-center gap-1.5 rounded-[var(--radius-full)] bg-[var(--color-accent)] px-4 text-sm font-semibold text-[var(--color-text-inverse)] shadow-[var(--shadow-sm)] hover:bg-[var(--color-accent-hover)] sm:inline-flex ${focusRing}`}
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Sell Product
                </Link>
              )}

              <div ref={profileRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    closeMenu()
                    setProfileOpen((open) => !open)
                  }}
                  aria-haspopup="menu"
                  aria-expanded={profileOpen}
                  aria-controls="navbar-profile-menu"
                  aria-label={`Account menu for ${summary.name}`}
                  className={`bk-transition inline-flex h-10 cursor-pointer items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] pl-1 pr-2 text-left hover:border-[var(--color-primary)] ${focusRing}`}
                >
                  {avatar}
                  <span className="hidden max-w-28 truncate text-sm font-semibold text-[var(--color-text)] md:inline">
                    {summary.name}
                  </span>
                  <RoleBadge role={role} className="hidden lg:inline-flex" />
                  <ChevronDown
                    className={cn(
                      "size-4 shrink-0 text-[var(--color-text-secondary)] transition-transform",
                      profileOpen && "rotate-180",
                    )}
                    aria-hidden="true"
                  />
                </button>

                {profileOpen && (
                  <div
                    id="navbar-profile-menu"
                    role="menu"
                    aria-label="Account menu"
                    className="absolute right-0 top-full z-50 mt-2 w-72 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-lg)]"
                  >
                    <div className="flex items-start gap-3 px-4 py-3.5">
                      <Avatar
                        className="size-10 shrink-0 border border-[var(--color-border)]"
                        aria-label={`${summary.name} avatar`}
                      >
                        {summary.image && <AvatarImage src={summary.image} alt="" />}
                        <AvatarFallback className="bg-[var(--color-primary-light)] text-xs font-bold text-[var(--color-primary)]">
                          {getUserInitials(summary.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[var(--color-text)]">
                          {summary.name}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-[var(--color-text-secondary)]">
                          {summary.email ?? "Email unavailable"}
                        </p>
                        <div className="mt-2 flex items-center gap-1.5">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                            Role
                          </span>
                          <RoleBadge role={role} />
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-[var(--color-border)] p-1.5">
                      {dashboardHref && (
                        <Link
                          href={dashboardHref}
                          role="menuitem"
                          onClick={() => setProfileOpen(false)}
                          className={`bk-transition flex min-h-10 items-center gap-2.5 rounded-[var(--radius-md)] px-3 text-sm font-medium text-[var(--color-text)] hover:bg-[var(--color-primary-light)] hover:text-[var(--color-primary)] ${focusRing}`}
                        >
                          <LayoutDashboard className="size-4" aria-hidden="true" />
                          Dashboard
                        </Link>
                      )}
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className={`bk-transition flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-[var(--radius-md)] px-3 text-left text-sm font-medium text-[var(--color-error)] hover:bg-[var(--color-error-light)] disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`}
                      >
                        <LogOut className="size-4" aria-hidden="true" />
                        {loggingOut ? "Logging out…" : "Log out"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          <button
            type="button"
            onClick={() => {
              setProfileOpen(false)
              setMenuOpen((open) => !open)
            }}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className={`bk-transition inline-flex size-10 items-center justify-center rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] lg:hidden ${focusRing}`}
          >
            {menuOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div className="hidden border-t border-[var(--color-border)] lg:block">
        <nav aria-label="Primary" className="bk-container flex h-11 items-center justify-between">
          <div className="flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`bk-transition rounded-[var(--radius-full)] px-3 py-1.5 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-primary-light)] hover:text-[var(--color-primary)] ${focusRing}`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-1">
            {dashboardHref && (
              <Link
                href={dashboardHref}
                className={`bk-transition rounded-[var(--radius-full)] px-3 py-1.5 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-primary-light)] hover:text-[var(--color-primary)] ${focusRing}`}
              >
                Dashboard
              </Link>
            )}
          </div>
        </nav>
      </div>

      {menuOpen && (
        <>
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={closeMenu}
            className="fixed inset-x-0 bottom-0 top-16 z-30 cursor-default bg-[var(--color-overlay)] lg:hidden"
          />

          <div
            id="mobile-menu"
            className="fixed inset-x-0 top-16 z-40 max-h-[calc(100vh-4rem)] overflow-y-auto border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 pb-6 pt-4 shadow-[var(--shadow-lg)] sm:px-6 lg:hidden"
          >
            <nav aria-label="Mobile" className="mt-4 flex flex-col gap-1 border-t border-[var(--color-border)] pt-4">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMenu}
                  className={`bk-transition rounded-[var(--radius-md)] px-3 py-2.5 text-base font-medium text-[var(--color-text)] hover:bg-[var(--color-primary-light)] hover:text-[var(--color-primary)] ${focusRing}`}
                >
                  {link.label}
                </Link>
              ))}
              {dashboardHref && (
                <Link
                  href={dashboardHref}
                  onClick={closeMenu}
                  className={`bk-transition rounded-[var(--radius-md)] px-3 py-2.5 text-base font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-primary-light)] hover:text-[var(--color-primary)] ${focusRing}`}
                >
                  Dashboard
                </Link>
              )}
            </nav>

            {categories.length > 0 && (
              <div className="mt-4 border-t border-[var(--color-border)] pt-4">
                <p className="px-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                  Popular categories
                </p>
                <div className="mt-2 flex flex-wrap gap-2 px-3">
                  {categories.slice(0, 6).map((category) => (
                    <Link
                      key={category.id}
                      href={`/listings?category=${category.slug}`}
                      onClick={closeMenu}
                      className={`bk-transition rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] ${focusRing}`}
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-5 border-t border-[var(--color-border)] pt-5">
              {isLoading ? (
                <div className="space-y-3" role="status" aria-live="polite">
                  <span className="sr-only">Checking your session…</span>
                  <div
                    aria-hidden="true"
                    className="h-16 animate-pulse rounded-[var(--radius-lg)] bg-[var(--color-secondary)]"
                  />
                  <div
                    aria-hidden="true"
                    className="h-11 animate-pulse rounded-[var(--radius-full)] bg-[var(--color-secondary)]"
                  />
                </div>
              ) : summary === null ? (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      href="/login"
                      onClick={closeMenu}
                      className={`bk-transition inline-flex h-11 items-center justify-center rounded-[var(--radius-full)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] ${focusRing}`}
                    >
                      Log in
                    </Link>
                    <Link
                      href="/sign-up"
                      onClick={closeMenu}
                      className={`bk-transition inline-flex h-11 items-center justify-center rounded-[var(--radius-full)] border border-[var(--color-primary)] bg-[var(--color-primary-light)] text-sm font-semibold text-[var(--color-primary)] hover:border-[var(--color-primary-hover)] hover:text-[var(--color-primary-hover)] ${focusRing}`}
                    >
                      Register
                    </Link>
                  </div>

                  <Link
                    href={GUEST_SELL_HREF}
                    onClick={closeMenu}
                    className={`bk-transition mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-accent)] px-5 text-sm font-semibold text-[var(--color-text-inverse)] shadow-[var(--shadow-sm)] hover:bg-[var(--color-accent-hover)] ${focusRing}`}
                  >
                    <Plus className="size-4" aria-hidden="true" />
                    Sell Product
                  </Link>
                </>
              ) : (
                <>
                  <div className="flex items-start gap-3 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-background)] p-3.5">
                    {avatar}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[var(--color-text)]">
                        {summary.name}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-[var(--color-text-secondary)]">
                        {summary.email ?? "Email unavailable"}
                      </p>
                      <div className="mt-2 flex items-center gap-1.5">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                          Role
                        </span>
                        <RoleBadge role={role} />
                      </div>
                    </div>
                  </div>

                  {dashboardHref && (
                    <Link
                      href={dashboardHref}
                      onClick={closeMenu}
                      className={`bk-transition mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-primary)] bg-[var(--color-primary-light)] px-5 text-sm font-semibold text-[var(--color-primary)] hover:border-[var(--color-primary-hover)] hover:text-[var(--color-primary-hover)] ${focusRing}`}
                    >
                      <LayoutDashboard className="size-4" aria-hidden="true" />
                      Dashboard
                    </Link>
                  )}

                  {role === "buyer" && (
                    <Link
                      href={BUYER_SELL_HREF}
                      onClick={closeMenu}
                      className={`bk-transition mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-accent)] px-5 text-sm font-semibold text-[var(--color-text-inverse)] shadow-[var(--shadow-sm)] hover:bg-[var(--color-accent-hover)] ${focusRing}`}
                    >
                      <Plus className="size-4" aria-hidden="true" />
                      Sell Product
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className={`bk-transition mt-3 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-error)] bg-[var(--color-error-light)] px-5 text-sm font-semibold text-[var(--color-error)] hover:border-[var(--color-error)] disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`}
                  >
                    <LogOut className="size-4" aria-hidden="true" />
                    {loggingOut ? "Logging out…" : "Log out"}
                  </button>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </header>
  )
}
