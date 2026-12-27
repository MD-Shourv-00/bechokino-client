"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Menu, Plus, Search, X } from "lucide-react"
import ThemeToggle from "@/components/ThemeToggle"
import type { MarketplaceCategory } from "@/types/marketplace"

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/listings" },
  { label: "Categories", href: "/categories" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
]

const SECTION_LINKS = [
  { label: "How it works", href: "/#how-it-works" },
  { label: "Why BechoKino", href: "/#why-bechokino" },
]

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)]"

function NavSearchForm({ idPrefix }: { idPrefix: string }) {
  const inputId = `${idPrefix}-search`

  return (
    <form action="/listings" method="get" role="search" className="relative w-full">
      <label htmlFor={inputId} className="sr-only">
        Search listings
      </label>
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[var(--color-text-muted)]"
        aria-hidden="true"
      />
      <input
        id={inputId}
        name="q"
        type="search"
        placeholder="Search phones, bikes, furniture..."
        autoComplete="off"
        className="bk-transition h-10 w-full rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] pl-10 pr-4 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] hover:border-[var(--color-border-strong)] focus:border-[var(--color-border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-border-focus)]"
      />
    </form>
  )
}

export default function Navbar({ categories }: { categories: MarketplaceCategory[] }) {
  const [menuOpen, setMenuOpen] = useState(false)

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
    const mediaQuery = window.matchMedia("(min-width: 1024px)")
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false)
    }

    mediaQuery.addEventListener("change", handleChange)
    return () => mediaQuery.removeEventListener("change", handleChange)
  }, [])

  const closeMenu = () => setMenuOpen(false)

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

        <div className="mx-auto hidden min-w-0 flex-1 justify-center lg:flex">
          <div className="w-full max-w-sm xl:max-w-md">
            <NavSearchForm idPrefix="desktop" />
          </div>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />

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
            href="/become-seller"
            onClick={closeMenu}
            className={`bk-transition hidden h-10 items-center gap-1.5 rounded-[var(--radius-full)] bg-[var(--color-accent)] px-4 text-sm font-semibold text-[var(--color-text-inverse)] shadow-[var(--shadow-sm)] hover:bg-[var(--color-accent-hover)] sm:inline-flex ${focusRing}`}
          >
            <Plus className="size-4" aria-hidden="true" />
            Sell Product
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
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
            {SECTION_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`bk-transition rounded-[var(--radius-full)] px-3 py-1.5 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-primary-light)] hover:text-[var(--color-primary)] ${focusRing}`}
              >
                {link.label}
              </Link>
            ))}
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
            <NavSearchForm idPrefix="mobile" />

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
              {SECTION_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMenu}
                  className={`bk-transition rounded-[var(--radius-md)] px-3 py-2.5 text-base font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-primary-light)] hover:text-[var(--color-primary)] ${focusRing}`}
                >
                  {link.label}
                </Link>
              ))}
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

            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[var(--color-border)] pt-5">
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
              href="/become-seller"
              onClick={closeMenu}
              className={`bk-transition mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-accent)] px-5 text-sm font-semibold text-[var(--color-text-inverse)] shadow-[var(--shadow-sm)] hover:bg-[var(--color-accent-hover)] ${focusRing}`}
            >
              <Plus className="size-4" aria-hidden="true" />
              Sell Product
            </Link>
          </div>
        </>
      )}
    </header>
  )
}
