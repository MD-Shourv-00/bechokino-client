export type UserRole = "buyer" | "seller" | "admin"

export interface SessionUserSummary {
  name: string
  email: string | null
  role: UserRole | null
  image: string | null
}

interface SessionUserInput {
  name?: unknown
  email?: unknown
  role?: unknown
  image?: unknown
}

export function normalizeUserRole(value: unknown): UserRole | null {
  return value === "buyer" || value === "seller" || value === "admin" ? value : null
}

export function getDashboardHref(role: UserRole): string {
  switch (role) {
    case "admin":
      return "/dashboard/admin"
    case "seller":
      return "/dashboard/seller"
    case "buyer":
      return "/dashboard/user"
  }
}

export function getUserInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)

  const initials = parts.map((part) => part[0]?.toUpperCase() ?? "").join("")
  return initials || "BK"
}

export function getSessionUserSummary(
  user: SessionUserInput | null | undefined,
): SessionUserSummary | null {
  if (!user) return null

  const email =
    typeof user.email === "string" && user.email.trim().length > 0
      ? user.email.trim()
      : null
  const rawName = typeof user.name === "string" ? user.name.trim() : ""
  const name = rawName || email?.split("@")[0] || "BechoKino member"
  const image =
    typeof user.image === "string" && user.image.trim().length > 0
      ? user.image.trim()
      : null

  return {
    name,
    email,
    role: normalizeUserRole(user.role),
    image,
  }
}
