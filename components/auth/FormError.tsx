import { CircleAlert } from "lucide-react"

export default function FormError({ message }: { message: string }) {
  return (
    <p
      role="alert"
      className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-error)] bg-[var(--color-error-light)] p-3.5 text-sm leading-relaxed text-[var(--color-error)]"
    >
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  )
}
