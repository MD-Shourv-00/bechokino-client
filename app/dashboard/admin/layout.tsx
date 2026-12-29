import { headers } from "next/headers"
import { redirect } from "next/navigation"
import type { ReactNode } from "react"
import SellerDashboardShell from "@/components/seller/SellerDashboardShell"
import { auth } from "@/lib/auth"
import {
  getDashboardRoleRedirect,
  type RoleAccessUser,
} from "@/lib/currentUserSession/roles"
import { redirectToLoginPreservingDestination } from "@/lib/currentUserSession/serverRedirects"

export default async function AdminDashboardLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    return redirectToLoginPreservingDestination()
  }

  const sessionUser = session.user as unknown as RoleAccessUser & {
    name?: unknown
    image?: unknown
  }
  const redirectPath = getDashboardRoleRedirect(sessionUser, "admin")

  if (redirectPath) {
    redirect(redirectPath)
  }

  return (
    <SellerDashboardShell
      workspace="admin"
      user={{
        name: typeof sessionUser.name === "string" ? sessionUser.name : "Administrator",
        image: typeof sessionUser.image === "string" ? sessionUser.image : null,
      }}
    >
      {children}
    </SellerDashboardShell>
  )
}
