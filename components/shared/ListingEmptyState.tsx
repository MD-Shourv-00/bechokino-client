import { PackageOpen } from "lucide-react"

interface ListingEmptyStateProps {
  title: string
  description: string
}

export default function ListingEmptyState({ title, description }: ListingEmptyStateProps) {
  return (
    <div className="mt-8 flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface)] px-6 py-14 text-center">
      <span className="inline-flex size-14 items-center justify-center rounded-[var(--radius-full)] bg-[var(--color-primary-light)] text-[var(--color-primary)]">
        <PackageOpen className="size-7" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-lg font-semibold text-[var(--color-text)]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-[var(--color-text-secondary)]">{description}</p>
    </div>
  )
}
