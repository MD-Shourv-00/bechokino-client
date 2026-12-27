import {
  BadgeCheck,
  CreditCard,
  FileText,
  ShieldCheck,
  Star,
  type LucideIcon,
} from "lucide-react"
import SectionHeading from "@/components/shared/SectionHeading"

interface Benefit {
  title: string
  description: string
  icon: LucideIcon
}

const BENEFITS: Benefit[] = [
  {
    title: "Verified sellers",
    description:
      "Seller applications are reviewed by our admin team before a shop can start listing products.",
    icon: BadgeCheck,
  },
  {
    title: "Moderated listings",
    description:
      "New and edited listings are checked before they appear in the public marketplace.",
    icon: ShieldCheck,
  },
  {
    title: "Secure payments",
    description:
      "Pay through a trusted checkout and get server-verified confirmation before an order is marked paid.",
    icon: CreditCard,
  },
  {
    title: "Transparent product information",
    description:
      "Clear condition labels, real photos and honest descriptions help you know exactly what you are buying.",
    icon: FileText,
  },
  {
    title: "Buyer reviews",
    description:
      "Reviews come only from buyers of delivered orders, so seller reputation stays trustworthy.",
    icon: Star,
  },
]

export default function WhyChooseUs() {
  return (
    <section id="why-bechokino" className="bg-[var(--color-background)] py-16 sm:py-20">
      <div className="bk-container">
        <SectionHeading
          eyebrow="Built on trust"
          title="Why choose BechoKino?"
          description="A community marketplace works best when both sides feel confident. These safeguards are built into every step."
          align="center"
        />

        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {BENEFITS.map((benefit) => {
            const Icon = benefit.icon

            return (
              <li
                key={benefit.title}
                className="bk-transition flex h-full flex-col rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] hover:-translate-y-0.5 hover:border-[var(--color-border-strong)] hover:shadow-[var(--shadow-md)]"
              >
                <span className="inline-flex size-11 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-primary-light)] text-[var(--color-primary)]">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-semibold leading-snug text-[var(--color-text)]">
                  {benefit.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                  {benefit.description}
                </p>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
