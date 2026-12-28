import { Check, PackageCheck, Star, XCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import type {
  PaymentStatus,
  SellerApplicationStatus,
  SellerOrderStatus,
} from "@/types/buyer-dashboard"

export function formatBuyerDate(value: string | null | undefined): string {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return new Intl.DateTimeFormat("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date)
}

const PAYMENT_STATUS_STYLES: Record<PaymentStatus, string> = {
  unpaid: "bg-[var(--color-warning-light)] text-[var(--color-warning)]",
  paid: "bg-[var(--color-success-light)] text-[var(--color-success)]",
  failed: "bg-[var(--color-error-light)] text-[var(--color-error)]",
  refunded: "bg-[var(--color-secondary)] text-[var(--color-text-secondary)]",
}

const APPLICATION_STATUS_STYLES: Record<SellerApplicationStatus, string> = {
  pending: "bg-[var(--color-warning-light)] text-[var(--color-warning)]",
  approved: "bg-[var(--color-success-light)] text-[var(--color-success)]",
  rejected: "bg-[var(--color-error-light)] text-[var(--color-error)]",
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <span
      className={`inline-flex w-fit items-center rounded-[var(--radius-full)] px-2.5 py-1 text-xs font-semibold capitalize ${PAYMENT_STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  )
}

export function ApplicationStatusBadge({ status }: { status: SellerApplicationStatus }) {
  return (
    <span
      className={`inline-flex w-fit items-center rounded-[var(--radius-full)] px-2.5 py-1 text-xs font-semibold capitalize ${APPLICATION_STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  )
}

export function RatingStars({
  rating,
  label,
}: {
  rating: number
  label?: string
}) {
  const rounded = Math.max(0, Math.min(5, Math.round(rating)))
  return (
    <span
      className="inline-flex items-center gap-0.5"
      role="img"
      aria-label={label ?? `${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          className={cn(
            "size-4",
            index < rounded
              ? "fill-[var(--color-featured)] text-[var(--color-featured)]"
              : "text-[var(--color-border-strong)]",
          )}
          aria-hidden="true"
        />
      ))}
    </span>
  )
}

export function RatingInput({
  value,
  onChange,
  disabled,
}: {
  value: number
  onChange: (value: number) => void
  disabled?: boolean
}) {
  return (
    <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
      {Array.from({ length: 5 }, (_, index) => {
        const starValue = index + 1
        const selected = starValue <= value
        return (
          <button
            key={starValue}
            type="button"
            role="radio"
            aria-checked={value === starValue}
            aria-label={`${starValue} star${starValue === 1 ? "" : "s"}`}
            disabled={disabled}
            onClick={() => onChange(starValue)}
            className="bk-transition inline-flex size-9 cursor-pointer items-center justify-center rounded-[var(--radius-md)] hover:bg-[var(--color-surface-hover)] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
          >
            <Star
              className={cn(
                "size-5",
                selected
                  ? "fill-[var(--color-featured)] text-[var(--color-featured)]"
                  : "text-[var(--color-border-strong)]",
              )}
              aria-hidden="true"
            />
          </button>
        )
      })}
      <span className="ml-2 text-xs text-[var(--color-text-secondary)]">
        {value > 0 ? `${value} / 5` : "Select a rating"}
      </span>
    </div>
  )
}

const ORDER_PROGRESS_STEPS: Array<{ status: SellerOrderStatus; label: string }> = [
  { status: "pending", label: "Placed" },
  { status: "confirmed", label: "Confirmed" },
  { status: "shipped", label: "Shipped" },
  { status: "delivered", label: "Delivered" },
]

export function OrderProgress({ status }: { status: SellerOrderStatus }) {
  if (status === "cancelled" || status === "refunded") {
    return (
      <div className="flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-error)] bg-[var(--color-error-light)] p-3 text-sm text-[var(--color-error)]">
        <XCircle className="size-4 shrink-0" aria-hidden="true" />
        <span>
          This order was <span className="font-semibold capitalize">{status}</span> and is no
          longer in progress.
        </span>
      </div>
    )
  }

  const currentIndex = ORDER_PROGRESS_STEPS.findIndex((step) => step.status === status)

  return (
    <ol className="grid grid-cols-4 gap-2" aria-label="Order progress">
      {ORDER_PROGRESS_STEPS.map((step, index) => {
        const reached = index <= currentIndex
        const isCurrent = index === currentIndex
        return (
          <li key={step.status} className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={cn(
                  "inline-flex size-7 shrink-0 items-center justify-center rounded-[var(--radius-full)] border text-[11px] font-bold",
                  reached
                    ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-text-inverse)]"
                    : "border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-text-muted)]",
                  isCurrent && "ring-2 ring-[var(--color-primary-light)]",
                )}
              >
                {reached ? <Check className="size-3.5" /> : index + 1}
              </span>
              {index < ORDER_PROGRESS_STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-0.5 min-w-2 flex-1 rounded-[var(--radius-full)]",
                    index < currentIndex
                      ? "bg-[var(--color-primary)]"
                      : "bg-[var(--color-border)]",
                  )}
                />
              )}
            </div>
            <p
              className={cn(
                "mt-2 truncate text-xs font-semibold",
                reached ? "text-[var(--color-text)]" : "text-[var(--color-text-muted)]",
              )}
            >
              {step.label}
            </p>
          </li>
        )
      })}
    </ol>
  )
}

export function ProductThumb({
  image,
  size = "sm",
  alt = "",
}: {
  image: string | null | undefined
  size?: "sm" | "md" | "lg"
  alt?: string
}) {
  const sizeClass = {
    sm: "size-12",
    md: "size-14",
    lg: "size-16",
  }[size]

  return (
    <div
      className={`relative ${sizeClass} shrink-0 overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-secondary)]`}
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt={alt} className="size-full object-cover" loading="lazy" />
      ) : (
        <div className="grid size-full place-items-center text-[var(--color-text-muted)]">
          <PackageCheck className="size-5" aria-hidden="true" />
        </div>
      )}
    </div>
  )
}
