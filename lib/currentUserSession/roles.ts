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

export interface RoleAccessUser {
  role?: unknown
  sellerStatus?: unknown
  isBan?: unknown
  isBanned?: unknown
}

export function isUserBanned(
  user: RoleAccessUser | null | undefined,
): boolean {
  return user?.isBan === true || user?.isBanned === true
}

/**
 * Dashboard the user is actually allowed to enter. Pending/rejected sellers
 * have no accessible dashboard until an admin approves them.
 */
export function getAccessibleDashboardHref(
  user: RoleAccessUser | null | undefined,
): string | null {
  if (!user) return null

  const role = normalizeUserRole(user.role)
  if (!role) return null
  if (role === "seller" && user.sellerStatus !== "approved") return null

  return getDashboardHref(role)
}

/** Destination for an already authenticated user visiting login/register or `/dashboard`. */
export function getAuthenticatedLandingPath(
  user: RoleAccessUser | null | undefined,
): string {
  if (!user) return "/login"
  if (isUserBanned(user)) return "/block-user"
  return getAccessibleDashboardHref(user) ?? "/unauthorized"
}

/**
 * Returns a redirect path when the user cannot access a role workspace, or
 * null when access is allowed. Wrong-role users are sent to their own
 * dashboard; banned/blocked states keep their existing dedicated pages.
 */
export function getDashboardRoleRedirect(
  user: RoleAccessUser,
  requiredRole: UserRole,
): string | null {
  if (isUserBanned(user)) return "/block-user"

  const role = normalizeUserRole(user.role)
  if (role === requiredRole) {
    if (requiredRole === "seller" && user.sellerStatus !== "approved") {
      return "/unauthorized"
    }
    return null
  }

  return getAccessibleDashboardHref(user) ?? "/unauthorized"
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
