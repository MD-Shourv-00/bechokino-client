import { headers } from "next/headers"
import { redirect } from "next/navigation"
import type { ReactNode } from "react"
import SellerDashboardShell from "@/components/seller/SellerDashboardShell"
import { auth } from "@/lib/auth"

export default async function BuyerDashboardLayout({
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
    isBan?: unknown
    isBanned?: unknown
  }

  if (sessionUser.role !== "buyer") {
    redirect("/unauthorized")
  }

  if (sessionUser.isBanned === true || sessionUser.isBan === true) {
    redirect("/block-user")
  }

  return (
    <SellerDashboardShell
      workspace="buyer"
      user={{
        name: typeof sessionUser.name === "string" ? sessionUser.name : "Buyer",
        image: typeof sessionUser.image === "string" ? sessionUser.image : null,
      }}
    >
      {children}
    </SellerDashboardShell>
  )
}
