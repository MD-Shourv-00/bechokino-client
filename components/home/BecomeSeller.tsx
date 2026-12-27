import Link from "next/link"
import { ArrowRight, CheckCircle2, Plus } from "lucide-react"

const SELLER_POINTS = [
  "Create and manage listings from your seller dashboard",
  "Every listing is reviewed by an admin before going live",
  "Secure online payments through Stripe checkout",
  "Reach buyers looking for pre-owned products across Bangladesh",
]

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-primary)]"

export default function BecomeSeller() {
  return (
    <section id="become-seller" className="bg-[var(--color-background)] pb-16 sm:pb-20">
      <div className="bk-container">
        <div className="relative overflow-hidden rounded-[var(--radius-xl)] bg-[var(--color-primary)] px-6 py-10 shadow-[var(--shadow-lg)] sm:px-10 sm:py-12 lg:px-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-[var(--color-primary-hover)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/4 size-56 rounded-full bg-[var(--color-primary-active)]"
          />

          <div className="relative grid items-center gap-8 lg:grid-cols-[1.25fr_auto] lg:gap-12">
            <div>
              <span className="inline-flex items-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-primary-hover)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-text-inverse)]">
                <Plus className="size-3.5" aria-hidden="true" />
                Sell on BechoKino
              </span>

              <h2 className="mt-4 text-2xl font-bold leading-tight tracking-tight text-[var(--color-text-inverse)] sm:text-3xl lg:text-[2.15rem]">
                Turn your unused items into extra cash.
              </h2>

              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--color-text-inverse)] sm:text-base">
                Apply to become a seller, get verified by our team and start
                listing your pre-owned products for buyers in your community.
              </p>

              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {SELLER_POINTS.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--color-text-inverse)]"
                  >
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <Link
                href="/become-seller"
                className={`bk-transition inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-accent)] px-6 text-sm font-semibold text-[var(--color-text-inverse)] shadow-[var(--shadow-sm)] hover:bg-[var(--color-accent-hover)] ${focusRing}`}
              >
                Become a Seller
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/#how-it-works"
                className={`bk-transition inline-flex h-12 items-center justify-center rounded-[var(--radius-full)] border border-[var(--color-text-inverse)] px-6 text-sm font-semibold text-[var(--color-text-inverse)] hover:bg-[var(--color-primary-hover)] ${focusRing}`}
              >
                See how it works
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
