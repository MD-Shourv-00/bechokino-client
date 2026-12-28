import type { ListingCondition } from "@/types/marketplace"

export const CONDITION_LABELS: Record<ListingCondition, string> = {
  new: "New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
}

export const CONDITION_STYLES: Record<ListingCondition, string> = {
  new: "bg-[var(--color-primary-light)] text-[var(--color-primary)]",
  "like-new": "bg-[var(--color-success-light)] text-[var(--color-success)]",
  used: "bg-[var(--color-info-light)] text-[var(--color-info)]",
  refurbished: "bg-[var(--color-warning-light)] text-[var(--color-warning)]",
}

export const CONDITION_OPTIONS: ListingCondition[] = [
  "new",
  "like-new",
  "used",
  "refurbished",
]

export const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)]"
