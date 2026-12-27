"use client"

import type { ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, type LucideIcon } from "lucide-react"
import ThemeToggle from "@/components/ThemeToggle"
import { cn } from "@/lib/utils"

export interface AuthHighlight {
  icon: LucideIcon
  label: string
}

interface AuthShellProps {
  imageSrc: string
  imageAlt: string
  maxWidthClassName?: string
  children: ReactNode
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)]"

export default function AuthShell({
  imageSrc,
  imageAlt,
  maxWidthClassName = "max-w-md",
  children,
}: AuthShellProps) {
  return (
    <div className="min-h-screen bg-[var(--color-background)] lg:grid lg:grid-cols-[1.04fr_0.96fr]">
      <aside className="relative hidden overflow-hidden bg-[var(--color-primary-light)] lg:flex lg:min-h-screen lg:flex-col">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-[var(--color-primary-soft)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-20 size-80 rounded-full bg-[var(--color-secondary)]"
        />

        <div className="relative flex items-center justify-between gap-4 px-8 py-7 xl:px-12">
          <Link
            href="/"
            aria-label="BechoKino home"
            className={cn(
              "inline-flex items-center rounded-[var(--radius-md)]",
              focusRing
            )}
          >
            <Image
              src="/main-logo.png"
              alt="BechoKino"
              width={152}
              height={44}
              className="h-8 w-auto object-contain dark:brightness-0 dark:invert"
            />
          </Link>
        </div>

        <div className="relative flex flex-1 items-center px-8 pb-10 xl:px-12">
          <div className="mx-auto w-full max-w-[770px]">
              <Image
                src={imageSrc}
                alt={imageAlt}
                width={1200}
                height={1200}
                priority
                sizes="(min-width: 1224px) 520px, 300vw"
                className="h-auto w-full rounded-[var(--radius-lg)] object-contain"
              />
          </div>
        </div>
      </aside>

      <section className="flex min-h-screen flex-col">
        <header className="flex items-center justify-between gap-3 px-5 py-5 sm:px-8 lg:px-10 xl:px-14">
          <Link
            href="/"
            aria-label="BechoKino home"
            className={cn(
              "inline-flex items-center rounded-[var(--radius-md)] lg:hidden",
              focusRing
            )}
          >
            <Image
              src="/main-logo.png"
              alt="BechoKino"
              width={152}
              height={44}
              priority
              className="h-8 w-auto object-contain dark:brightness-0 dark:invert"
            />
          </Link>

          <div className="ml-auto flex items-center gap-2">
            <Link
              href="/"
              className={cn(
                "bk-transition inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-full)] px-2.5 text-sm font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-primary)] sm:px-3",
                focusRing
              )}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Back to home</span>
              <span className="sr-only sm:hidden">Back to home</span>
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <div className="flex flex-1 items-start justify-center px-4 pt-2 pb-8 sm:items-center sm:px-8 lg:px-10 xl:px-14">
          <div className={cn("w-full", maxWidthClassName)}>
            <div className="rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-md)] sm:p-8">
              {children}
            </div>
          </div>
        </div>

        <footer className="px-4 pb-6 text-center text-xs text-[var(--color-text-muted)]">
          &copy; {new Date().getFullYear()} BechoKino. All rights reserved.
        </footer>
      </section>
    </div>
  )
}
