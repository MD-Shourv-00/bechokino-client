import { headers } from "next/headers"
import { redirect } from "next/navigation"
import type { ReactNode } from "react"
import SellerDashboardShell from "@/components/seller/SellerDashboardShell"
import { auth } from "@/lib/auth"

export default async function AdminDashboardLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    redirect("/login")
  }

  const sessionUser = session.user as unknown as {
    role?: unknown
    name?: unknown
    image?: unknown
    isBanned?: unknown
    isBan?: unknown
  }

  if (sessionUser.role !== "admin") {
    redirect("/unauthorized")
  }

  if (sessionUser.isBanned === true || sessionUser.isBan === true) {
    redirect("/block-user")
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
