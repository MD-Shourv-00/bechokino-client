import { headers } from "next/headers"
import { redirect } from "next/navigation"
import type { ReactNode } from "react"
import { auth } from "@/lib/auth"
import {
  getAuthenticatedLandingPath,
  type RoleAccessUser,
} from "@/lib/currentUserSession/roles"

/**
 * Authoritative session check for /login and /sign-up. Authenticated users
 * are sent to their role-specific dashboard (or blocked/unauthorized state)
 * instead of seeing the auth forms again.
 */
export default async function AuthPagesLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const session = await auth.api.getSession({ headers: await headers() })

  if (session?.user) {
    redirect(
      getAuthenticatedLandingPath(session.user as unknown as RoleAccessUser),
    )
  }

  return children
}
