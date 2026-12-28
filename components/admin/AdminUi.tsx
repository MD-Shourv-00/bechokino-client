"use client"

import { useEffect, type ReactNode } from "react"
import { AlertTriangle, ArrowLeft, ArrowRight, LoaderCircle, Search, X } from "lucide-react"
import { cn } from "@/lib/utils"
import type { PageMeta } from "@/types/seller-dashboard"
import type {
  AdminPaymentRecordStatus,
  AdminSellerApplicationStatus,
} from "@/types/admin-dashboard"

export function formatAdminDate(value: string | null | undefined): string {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return new Intl.DateTimeFormat("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date)
}

export function formatAdminDateTime(value: string | null | undefined): string {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return new Intl.DateTimeFormat("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)
}

const PAYMENT_RECORD_STYLES: Record<AdminPaymentRecordStatus, string> = {
  pending: "bg-[var(--color-warning-light)] text-[var(--color-warning)]",
  paid: "bg-[var(--color-success-light)] text-[var(--color-success)]",
  failed: "bg-[var(--color-error-light)] text-[var(--color-error)]",
  refunded: "bg-[var(--color-secondary)] text-[var(--color-text-secondary)]",
}

const APPLICATION_STYLES: Record<AdminSellerApplicationStatus, string> = {
  pending: "bg-[var(--color-warning-light)] text-[var(--color-warning)]",
  approved: "bg-[var(--color-success-light)] text-[var(--color-success)]",
  rejected: "bg-[var(--color-error-light)] text-[var(--color-error)]",
}

export function TransactionStatusBadge({ status }: { status: AdminPaymentRecordStatus }) {
  return (
    <span
      className={`inline-flex w-fit items-center rounded-[var(--radius-full)] px-2.5 py-1 text-xs font-semibold capitalize ${PAYMENT_RECORD_STYLES[status]}`}
    >
      {status}
    </span>
  )
}

export function AdminApplicationStatusBadge({
  status,
}: {
  status: AdminSellerApplicationStatus
}) {
  return (
    <span
      className={`inline-flex w-fit items-center rounded-[var(--radius-full)] px-2.5 py-1 text-xs font-semibold capitalize ${APPLICATION_STYLES[status]}`}
    >
      {status}
    </span>
  )
}

export function AdminPageIntro({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string
  title: string
  description?: string
  actions?: ReactNode
}) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)] [font-family:var(--font-mono)]">
          {eyebrow}
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
          {title}
        </h2>
        {description && (
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--color-text-secondary)]">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export const adminFieldClass =
  "bk-transition h-10 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-background)] px-3 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-border-focus)] disabled:cursor-not-allowed disabled:opacity-60"

export function AdminToolbar({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)]">
      <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-end">{children}</div>
    </div>
  )
}

export function AdminSearchField({
  value,
  onChange,
  placeholder,
  label = "Search",
}: {
  value: string
  onChange: (value: string) => void
  placeholder: string
  label?: string
}) {
  return (
    <label className="block min-w-0 flex-1 lg:min-w-60">
      <span className="mb-1.5 block text-xs font-semibold text-[var(--color-text-secondary)]">
        {label}
      </span>
      <span className="relative block">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--color-text-muted)]"
          aria-hidden="true"
        />
        <input
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className={`${adminFieldClass} pl-9`}
        />
      </span>
    </label>
  )
}

export function AdminSelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: Array<{ value: string; label: string }>
}) {
  return (
    <label className="block w-full sm:w-auto sm:min-w-44">
      <span className="mb-1.5 block text-xs font-semibold text-[var(--color-text-secondary)]">
        {label}
      </span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={adminFieldClass}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

export function AdminPagination({
  page,
  meta,
  onPageChange,
  noun,
}: {
  page: number
  meta: PageMeta | undefined
  onPageChange: (page: number) => void
  noun: string
}) {
  if (!meta) return null
  return (
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <p className="text-xs text-[var(--color-text-secondary)]">
        {meta.total.toLocaleString("en-BD")} {noun}
        {meta.totalPages > 0 ? ` · page ${page} of ${meta.totalPages}` : ""}
      </p>
      <div className="flex items-center gap-2 self-end">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(Math.max(1, page - 1))}
          className="bk-transition inline-flex h-10 cursor-pointer items-center gap-1 rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> Previous
        </button>
        <span className="min-w-16 text-center text-sm text-[var(--color-text-secondary)]">
          {page} / {Math.max(1, meta.totalPages)}
        </span>
        <button
          type="button"
          disabled={page >= meta.totalPages}
          onClick={() => onPageChange(page + 1)}
          className="bk-transition inline-flex h-10 cursor-pointer items-center gap-1 rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
        >
          Next <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

export function AdminModal({
  open,
  title,
  description,
  onClose,
  children,
  footer,
  size = "md",
}: {
  open: boolean
  title: string
  description?: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  size?: "sm" | "md" | "lg"
}) {
  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    document.body.style.overflow = "hidden"
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [open, onClose])

  if (!open) return null

  const widthClass = { sm: "max-w-md", md: "max-w-2xl", lg: "max-w-4xl" }[size]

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
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-[var(--color-overlay)]"
      />
      <div
        className={`relative z-10 flex max-h-[92vh] w-full ${widthClass} flex-col overflow-hidden rounded-t-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-lg)] sm:rounded-[var(--radius-xl)]`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--color-border)] px-4 py-3.5 sm:px-5">
          <div className="min-w-0">
            <h3 className="text-base font-bold text-[var(--color-text)]">{title}</h3>
            {description && (
              <p className="mt-1 text-xs text-[var(--color-text-secondary)]">{description}</p>
            )}
          </div>
          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            className="bk-transition inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5">{children}</div>
        {footer && (
          <div className="flex flex-col-reverse gap-2 border-t border-[var(--color-border)] bg-[var(--color-background)] px-4 py-3 sm:flex-row sm:justify-end sm:px-5">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  tone = "primary",
  busy = false,
  onConfirm,
  onCancel,
  children,
}: {
  open: boolean
  title: string
  message: string
  confirmLabel: string
  tone?: "primary" | "danger"
  busy?: boolean
  onConfirm: () => void
  onCancel: () => void
  children?: ReactNode
}) {
  return (
    <AdminModal
      open={open}
      title={title}
      onClose={busy ? () => undefined : onCancel}
      size="sm"
      footer={
        <>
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
              tone === "danger"
                ? "bg-[var(--color-error)] hover:opacity-90"
                : "bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)]",
            )}
          >
            {busy && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "inline-flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-full)]",
            tone === "danger"
              ? "bg-[var(--color-error-light)] text-[var(--color-error)]"
              : "bg-[var(--color-primary-light)] text-[var(--color-primary)]",
          )}
        >
          <AlertTriangle className="size-5" aria-hidden="true" />
        </span>
        <p className="pt-1 text-sm leading-relaxed text-[var(--color-text-secondary)]">{message}</p>
      </div>
      {children && <div className="mt-4">{children}</div>}
    </AdminModal>
  )
}

export function InfoRow({
  label,
  children,
  mono = false,
}: {
  label: string
  children: ReactNode
  mono?: boolean
}) {
  return (
    <div className="grid gap-1 py-2.5 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-3">
      <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
        {label}
      </dt>
      <dd
        className={cn(
          "min-w-0 break-words text-sm text-[var(--color-text)]",
          mono && "break-all [font-family:var(--font-mono)] text-xs",
        )}
      >
        {children}
      </dd>
    </div>
  )
}

export function DetailSection({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-background)] p-4">
      <h4 className="text-sm font-bold text-[var(--color-text)]">{title}</h4>
      <div className="mt-2 divide-y divide-[var(--color-border)]">{children}</div>
    </section>
  )
}

export function AdminNotice({
  children,
  tone = "info",
}: {
  children: ReactNode
  tone?: "info" | "warning"
}) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-md)] border p-3 text-xs leading-relaxed",
        tone === "warning"
          ? "border-[var(--color-warning)] bg-[var(--color-warning-light)] text-[var(--color-warning)]"
          : "border-[var(--color-border)] bg-[var(--color-info-light)] text-[var(--color-info)]",
      )}
    >
      {children}
    </div>
  )
}
