import Link from "next/link"
import {
  ArrowRight,
  MessageCircle,
  PackageCheck,
  Plus,
  Search,
  ShieldCheck,
  Wallet,
  type LucideIcon,
} from "lucide-react"
import SectionHeading from "@/components/shared/SectionHeading"

interface Step {
  title: string
  description: string
  icon: LucideIcon
}

const BUYER_STEPS: Step[] = [
  {
    title: "Find a product",
    description:
      "Search by name or browse categories and filters to discover something that fits your budget.",
    icon: Search,
  },
  {
    title: "Contact the seller",
    description:
      "Check the listing details, condition and seller information, then reach out to ask questions.",
    icon: MessageCircle,
  },
  {
    title: "Buy your desired product",
    description:
      "Confirm your delivery details, pay securely through checkout and receive your item.",
    icon: PackageCheck,
  },
]

const SELLER_STEPS: Step[] = [
  {
    title: "Create your listing",
    description: "Add clear photos, an honest description and your asking price.",
    icon: Plus,
  },
  {
    title: "Get admin approval",
    description: "Our team reviews the listing before it goes live on the marketplace.",
    icon: ShieldCheck,
  },
  {
    title: "Sell & get paid",
    description: "Ship the item once it sells and receive your earnings securely.",
    icon: Wallet,
  },
]

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)]"

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="border-y border-[var(--color-border)] bg-[var(--color-secondary)] py-16 sm:py-20">
      <div className="bk-container">
        <SectionHeading
          eyebrow="Simple & safe"
          title="How BechoKino works"
          description="Whether you are shopping for a bargain or clearing out space at home, getting started takes just a few easy steps."
          align="center"
        />

        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {BUYER_STEPS.map((step, index) => {
            const Icon = step.icon

            return (
              <li
                key={step.title}
                className="relative flex h-full flex-col rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex size-12 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-primary-light)] text-[var(--color-primary)]">
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                  <span className="text-sm font-semibold tracking-widest text-[var(--color-text-muted)] [font-family:var(--font-mono)]">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-semibold text-[var(--color-text)]">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                  {step.description}
                </p>
              </li>
            )
          })}
        </ol>

        <div className="mt-6 rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-md)] sm:p-8">
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-accent)] [font-family:var(--font-mono)]">
                For sellers
              </p>
              <h3 className="mt-2 text-xl font-bold text-[var(--color-text)] sm:text-2xl">
                Have something you no longer use? List it in minutes.
              </h3>

              <ol className="mt-5 grid gap-4 sm:grid-cols-3">
                {SELLER_STEPS.map((step) => {
                  const Icon = step.icon

                  return (
                    <li key={step.title} className="flex gap-3">
                      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-full)] bg-[var(--color-accent-light)] text-[var(--color-accent)]">
                        <Icon className="size-[18px]" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[var(--color-text)]">{step.title}</p>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                          {step.description}
                        </p>
                      </div>
                    </li>
                  )
                })}
              </ol>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <Link
                href="/become-seller"
                className={`bk-transition inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-accent)] px-6 text-sm font-semibold text-[var(--color-text-inverse)] shadow-[var(--shadow-sm)] hover:bg-[var(--color-accent-hover)] ${focusRing}`}
              >
                Start Selling
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/sign-up"
                className={`bk-transition inline-flex h-12 items-center justify-center rounded-[var(--radius-full)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-6 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] ${focusRing}`}
              >
                Create an account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
