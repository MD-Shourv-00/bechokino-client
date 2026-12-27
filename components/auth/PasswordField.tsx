"use client"

import { useState, type ChangeEvent } from "react"
import { Eye, EyeOff, LockKeyhole } from "lucide-react"
import AuthField from "@/components/auth/AuthField"

interface PasswordFieldProps {
  id: string
  name: string
  label: string
  placeholder?: string
  autoComplete?: string
  required?: boolean
  minLength?: number
  hint?: string
  value?: string
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void
}

export default function PasswordField({
  id,
  name,
  label,
  placeholder,
  autoComplete,
  required,
  minLength,
  hint,
  value,
  onChange,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)

  return (
    <AuthField
      id={id}
      name={name}
      type={visible ? "text" : "password"}
      label={label}
      placeholder={placeholder}
      autoComplete={autoComplete}
      required={required}
      minLength={minLength}
      hint={hint}
      value={value}
      onChange={onChange}
      icon={<LockKeyhole />}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? "Hide password" : "Show password"}
          title={visible ? "Hide password" : "Show password"}
          className="bk-transition inline-flex size-9 cursor-pointer items-center justify-center rounded-[var(--radius-full)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
        >
          {visible ? (
            <EyeOff className="size-[18px]" aria-hidden="true" />
          ) : (
            <Eye className="size-[18px]" aria-hidden="true" />
          )}
        </button>
      }
    />
  )
}
