import { headers } from "next/headers"
import type { ReactNode } from "react"
import { auth } from "@/lib/auth"
import { redirectToLoginPreservingDestination } from "@/lib/currentUserSession/serverRedirects"

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    return redirectToLoginPreservingDestination()
  }

  return children
}
