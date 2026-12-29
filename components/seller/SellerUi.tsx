import { AlertCircle, Inbox, LoaderCircle, RefreshCw, X } from "lucide-react"
import { cn, formatBdt } from "@/lib/utils"
import type { SellerListingStatus, SellerOrderStatus } from "@/types/seller-dashboard"

export function formatSellerDate(value: string | null | undefined): string {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return new Intl.DateTimeFormat("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date)
}

const LISTING_STATUS_STYLES: Record<SellerListingStatus, string> = {
  pending: "bg-[var(--color-warning-light)] text-[var(--color-warning)]",
  approved: "bg-[var(--color-success-light)] text-[var(--color-success)]",
  active: "bg-[var(--color-success-light)] text-[var(--color-success)]",
  rejected: "bg-[var(--color-error-light)] text-[var(--color-error)]",
  sold: "bg-[var(--color-info-light)] text-[var(--color-info)]",
}

const ORDER_STATUS_STYLES: Record<SellerOrderStatus, string> = {
  pending: "bg-[var(--color-warning-light)] text-[var(--color-warning)]",
  confirmed: "bg-[var(--color-info-light)] text-[var(--color-info)]",
  processing: "bg-[var(--color-warning-light)] text-[var(--color-warning)]",
  shipped: "bg-[var(--color-primary-light)] text-[var(--color-primary)]",
  delivered: "bg-[var(--color-success-light)] text-[var(--color-success)]",
  cancelled: "bg-[var(--color-error-light)] text-[var(--color-error)]",
  refunded: "bg-[var(--color-secondary)] text-[var(--color-text-secondary)]",
}

export function ListingStatusBadge({ status }: { status: SellerListingStatus }) {
  return (
    <span className={`inline-flex w-fit items-center rounded-[var(--radius-full)] px-2.5 py-1 text-xs font-semibold capitalize ${LISTING_STATUS_STYLES[status]}`}>
      {status}
    </span>
  )
}

export function OrderStatusBadge({ status }: { status: SellerOrderStatus }) {
  return (
    <span className={`inline-flex w-fit items-center rounded-[var(--radius-full)] px-2.5 py-1 text-xs font-semibold capitalize ${ORDER_STATUS_STYLES[status]}`}>
      {status}
    </span>
  )
}

export function SellerStatCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = "primary",
}: {
  label: string
  value: number | string | null
  hint?: string
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>
  accent?: "primary" | "success" | "warning" | "accent" | "info"
}) {
  const iconStyles = {
    primary: "bg-[var(--color-primary-light)] text-[var(--color-primary)]",
    success: "bg-[var(--color-success-light)] text-[var(--color-success)]",
    warning: "bg-[var(--color-warning-light)] text-[var(--color-warning)]",
    accent: "bg-[var(--color-accent-light)] text-[var(--color-accent)]",
    info: "bg-[var(--color-info-light)] text-[var(--color-info)]",
  }[accent]

  return (
    <article className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-[var(--color-text-secondary)]">{label}</p>
          <p className="mt-2 truncate text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-[1.75rem]">
            {value === null ? "—" : typeof value === "number" ? value.toLocaleString("en-BD") : value}
          </p>
          {hint && <p className="mt-1 text-xs text-[var(--color-text-muted)]">{hint}</p>}
        </div>
        <span className={`inline-flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] ${iconStyles}`}>
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </div>
    </article>
  )
}

export function RevenueStatCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = "primary",
}: {
  label: string
  value: number | null
  hint?: string
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>
  accent?: "primary" | "success" | "warning" | "accent" | "info"
}) {
  return (
    <SellerStatCard
      label={label}
      value={value === null ? null : formatBdt(value)}
      hint={hint}
      icon={Icon}
      accent={accent}
    />
  )
}

export function SellerLoading({ label = "Loading seller data…" }: { label?: string }) {
  return (
    <div role="status" className="flex min-h-44 flex-col items-center justify-center gap-3 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-center">
      <LoaderCircle className="size-7 animate-spin text-[var(--color-primary)]" aria-hidden="true" />
      <p className="text-sm text-[var(--color-text-secondary)]">{label}</p>
    </div>
  )
}

export function SellerError({
  message,
  onRetry,
}: {
  message: string
  onRetry?: () => void
}) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 rounded-[var(--radius-lg)] border border-[var(--color-error)] bg-[var(--color-error-light)] p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-2.5">
        <AlertCircle className="mt-0.5 size-5 shrink-0 text-[var(--color-error)]" aria-hidden="true" />
        <p className="text-sm leading-relaxed text-[var(--color-error)]">{message}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="bk-transition inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-error)] px-3 text-xs font-semibold text-[var(--color-error)] hover:bg-[var(--color-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
        >
          <RefreshCw className="size-3.5" aria-hidden="true" />
          Try again
        </button>
      )}
    </div>
  )
}

export function SellerEmpty({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <div className="flex min-h-52 flex-col items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface)] px-6 py-10 text-center">
      <span className="inline-flex size-12 items-center justify-center rounded-[var(--radius-full)] bg-[var(--color-secondary)] text-[var(--color-text-secondary)]">
        <Inbox className="size-6" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-base font-semibold text-[var(--color-text)]">{title}</h3>
      <p className="mt-1 max-w-md text-sm leading-relaxed text-[var(--color-text-secondary)]">{description}</p>
    </div>
  )
}

export function SellerConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean
  title: string
  message: string
  confirmLabel: string
  busy?: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onCancel}
        className="absolute inset-0 cursor-default bg-[var(--color-overlay)]"
      />
      <div className="relative z-10 flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-lg)] sm:rounded-[var(--radius-xl)] sm:max-w-lg">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--color-border)] px-4 py-3.5 sm:px-5">
          <h3 className="text-base font-bold text-[var(--color-text)]">{title}</h3>
          <button
            type="button"
            aria-label="Close dialog"
            onClick={busy ? () => undefined : onCancel}
            className="bk-transition inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5">
          <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">{message}</p>
        </div>
        <div className="flex flex-col-reverse gap-2 border-t border-[var(--color-border)] bg-[var(--color-background)] px-4 py-3 sm:flex-row sm:justify-end sm:px-5">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="bk-transition inline-flex h-10 cursor-pointer items-center justify-center rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={cn(
              "bk-transition inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-full)] px-4 text-sm font-semibold text-[var(--color-text-inverse)] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]",
              "bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)]",
            )}
          >
            {busy && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
