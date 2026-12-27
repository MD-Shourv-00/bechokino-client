import Image from "next/image"
import Link from "next/link"
import { Mail, MapPin } from "lucide-react"

const MARKETPLACE_LINKS = [
  { label: "Browse Listings", href: "/listings" },
  { label: "Categories", href: "/categories" },
  { label: "Featured Listings", href: "/#featured-listings" },
  { label: "Recently Added", href: "/#recent-listings" },
]

const BUYER_LINKS = [
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Why BechoKino", href: "/#why-bechokino" },
  { label: "Log in", href: "/login" },
  { label: "Create an account", href: "/sign-up" },
]

const SELLER_LINKS = [
  { label: "Become a Seller", href: "/become-seller" },
  { label: "How selling works", href: "/#how-it-works" },
  { label: "Why sell on BechoKino", href: "/#why-bechokino" },
]

const linkClass =
  "bk-transition inline-flex w-fit text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)] rounded-[var(--radius-sm)]"

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="bk-container grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:gap-12 lg:py-16">
        <div className="max-w-sm">
          <Link
            href="/"
            aria-label="BechoKino home"
            className="inline-flex rounded-[var(--radius-md)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)]"
          >
            <Image
              src="/main-logo.png"
              alt="BechoKino"
              width={156}
              height={46}
              className="h-9 w-auto object-contain dark:brightness-0 dark:invert"
            />
          </Link>

          <p className="mt-4 text-sm leading-relaxed text-[var(--color-text-secondary)]">
            BechoKino is Bangladesh&apos;s friendly marketplace for pre-owned
            products. Buy and sell electronics, furniture, fashion and more
            with verified sellers, moderated listings and secure payments.
          </p>

          <ul className="mt-5 space-y-2.5 text-sm text-[var(--color-text-secondary)]">
            <li className="flex items-center gap-2">
              <Mail className="size-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
              <a href="mailto:hello@bechokino.com" className={linkClass}>
                hello@bechokino.com
              </a>
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="size-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
              <span>Dhaka, Bangladesh</span>
            </li>
          </ul>
        </div>

        <nav aria-label="Marketplace">
          <h2 className="text-sm font-semibold text-[var(--color-text)]">Marketplace</h2>
          <ul className="mt-4 space-y-3">
            {MARKETPLACE_LINKS.map((link) => (
              <li key={link.href + link.label}>
                <Link href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="For buyers">
          <h2 className="text-sm font-semibold text-[var(--color-text)]">For Buyers</h2>
          <ul className="mt-4 space-y-3">
            {BUYER_LINKS.map((link) => (
              <li key={link.href + link.label}>
                <Link href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="For sellers">
          <h2 className="text-sm font-semibold text-[var(--color-text)]">For Sellers</h2>
          <ul className="mt-4 space-y-3">
            {SELLER_LINKS.map((link) => (
              <li key={link.href + link.label}>
                <Link href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-[var(--color-border)]">
        <div className="bk-container flex flex-col items-center justify-between gap-2 py-5 text-xs text-[var(--color-text-muted)] sm:flex-row">
          <p>&copy; {year} BechoKino. All rights reserved.</p>
          <p>Buy smarter. Sell simpler. Made for Bangladesh.</p>
        </div>
      </div>
    </footer>
  )
}
