import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import {
  getAuthenticatedLandingPath,
  type RoleAccessUser,
} from "@/lib/currentUserSession/roles"

/**
 * `/dashboard` has no UI of its own; route authenticated users to the
 * dashboard for their validated role.
 */
export default async function DashboardIndexPage() {
  const session = await auth.api.getSession({ headers: await headers() })

  redirect(
    getAuthenticatedLandingPath(
      session?.user ? (session.user as unknown as RoleAccessUser) : null,
    ),
  )
}
