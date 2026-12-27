import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface SectionHeadingProps {
  eyebrow: string
  title: string
  description?: string
  action?: { label: string; href: string }
  note?: string
  align?: "left" | "center"
  className?: string
}

export default function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  note,
  align = "left",
  className,
}: SectionHeadingProps) {
  const centered = align === "center"

  return (
    <div
      className={cn(
        "flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between",
        centered && "sm:flex-col sm:items-center sm:text-center",
        className
      )}
    >
      <div className={cn("max-w-2xl", centered && "mx-auto")}>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-primary)] [font-family:var(--font-mono)]">
          {eyebrow}
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl lg:text-[2.1rem] lg:leading-tight">
          {title}
        </h2>
        {description && (
          <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
            {description}
          </p>
        )}
      </div>

      {(action || note) && (
        <div className={cn("flex flex-col gap-2 sm:items-end", centered && "sm:items-center")}>
          {note && (
            <span className="inline-flex w-fit items-center gap-1.5 rounded-[var(--radius-full)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-secondary)] px-3 py-1 text-[11px] font-medium text-[var(--color-text-secondary)]">
              {note}
            </span>
          )}
          {action && (
            <Link
              href={action.href}
              className="bk-transition inline-flex w-fit items-center gap-1.5 rounded-[var(--radius-full)] px-2 py-1 text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)]"
            >
              {action.label}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
