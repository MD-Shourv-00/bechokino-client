import { headers } from "next/headers"
import { redirect } from "next/navigation"
import type { ReactNode } from "react"
import SellerDashboardShell from "@/components/seller/SellerDashboardShell"
import { auth } from "@/lib/auth"

export default async function SellerDashboardLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    redirect("/login")
  }

  const sessionUser = session.user as unknown as {
    role?: unknown
    sellerStatus?: unknown
    name?: unknown
    image?: unknown
    isBan?: unknown
    isBanned?: unknown
  }

  if (sessionUser.isBanned === true || sessionUser.isBan === true) {
    redirect("/block-user")
  }

  if (sessionUser.role !== "seller" || sessionUser.sellerStatus !== "approved") {
    redirect("/unauthorized")
  }

  return (
    <SellerDashboardShell
      user={{
        name: typeof sessionUser.name === "string" ? sessionUser.name : "Seller",
        image: typeof sessionUser.image === "string" ? sessionUser.image : null,
      }}
    >
      {children}
    </SellerDashboardShell>
  )
}
