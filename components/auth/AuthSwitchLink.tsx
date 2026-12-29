"use client"

import Link from "next/link"
import { Suspense, type ReactNode } from "react"
import { useSearchParams } from "next/navigation"
import { getSafeRedirectPath } from "@/lib/currentUserSession/redirects"

interface AuthSwitchLinkProps {
  href: "/login" | "/sign-up"
  className?: string
  children: ReactNode
}

function AuthSwitchLinkInner({
  href,
  className,
  children,
}: AuthSwitchLinkProps) {
  const searchParams = useSearchParams()
  const redirectPath = getSafeRedirectPath(searchParams.get("redirect"))
  const destination = redirectPath
    ? `${href}?redirect=${encodeURIComponent(redirectPath)}`
    : href

  return (
    <Link href={destination} className={className}>
      {children}
    </Link>
  )
}

/**
 * Link between /login and /sign-up that keeps a validated dashboard redirect
 * destination so the intended flow survives switching between the auth pages.
 */
export default function AuthSwitchLink(props: AuthSwitchLinkProps) {
  return (
    <Suspense
      fallback={
        <Link href={props.href} className={props.className}>
          {props.children}
        </Link>
      }
    >
      <AuthSwitchLinkInner {...props} />
    </Suspense>
  )
}
