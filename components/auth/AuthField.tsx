import type { InputHTMLAttributes, ReactNode } from "react"
import { cn } from "@/lib/utils"

interface AuthFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  label: string
  icon: ReactNode
  hint?: string
  trailing?: ReactNode
}

export default function AuthField({
  id,
  label,
  icon,
  hint,
  trailing,
  className,
  ...props
}: AuthFieldProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-[var(--color-text)]">
        {label}
      </label>

      <div className="relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] [&>svg]:size-[18px]"
        >
          {icon}
        </span>

        <input
          id={id}
          {...props}
          className={cn(
            "bk-transition h-12 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-background)] pl-11 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] hover:border-[var(--color-border-focus)] focus:border-[var(--color-border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-border-focus)] focus:ring-offset-1 focus:ring-offset-[var(--color-surface)]",
            trailing ? "pr-12" : "pr-3.5",
            className
          )}
        />

        {trailing && (
          <div className="absolute right-1.5 top-1/2 -translate-y-1/2">{trailing}</div>
        )}
      </div>

      {hint && (
        <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">{hint}</p>
      )}
    </div>
  )
}
