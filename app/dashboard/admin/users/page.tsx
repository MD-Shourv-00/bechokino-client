"use client"

import { useCallback, useEffect, useState } from "react"
import { Ban, Eye, RotateCw, ShieldCheck, UserCheck, UserCog } from "lucide-react"
import toast from "react-hot-toast"
import { ApiClientError } from "@/lib/api/client"
import { adminApi } from "@/lib/api/admin"
import { formatBdt } from "@/lib/utils"
import type { AdminRole, AdminUser, AdminUserDetail, PageMeta } from "@/types/admin-dashboard"
import {
  OrderStatusBadge,
  SellerEmpty,
  SellerError,
  SellerLoading,
} from "@/components/seller/SellerUi"
import {
  AdminModal,
  AdminPageIntro,
  AdminPagination,
  AdminSearchField,
  AdminSelectField,
  AdminToolbar,
  ConfirmDialog,
  DetailSection,
  InfoRow,
  formatAdminDate,
  formatAdminDateTime,
} from "@/components/admin/AdminUi"

function getMessage(error: unknown, fallback = "Could not load users."): string {
  return error instanceof ApiClientError ? error.message : fallback
}

const ROLE_OPTIONS = [
  { value: "all", label: "All roles" },
  { value: "user", label: "User (buyer)" },
  { value: "seller", label: "Seller" },
  { value: "admin", label: "Admin" },
]

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "banned", label: "Banned" },
]

type PendingAction =
  | { kind: "ban"; user: AdminUser }
  | { kind: "unban"; user: AdminUser }
  | { kind: "promote"; user: AdminUser; role: AdminRole }

function roleLabel(role: string): string {
  if (role === "buyer" ) return "Buyer"
  if (role === "seller") return "Seller"
  if (role === "admin") return "Admin"
  return role || "—"
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [meta, setMeta] = useState<PageMeta | undefined>()
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState("")
  const [search, setSearch] = useState("")
  const [role, setRole] = useState("all")
  const [status, setStatus] = useState("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const [detail, setDetail] = useState<AdminUserDetail | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState("")
  const [detailOpen, setDetailOpen] = useState(false)

  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null)
  const [actionBusy, setActionBusy] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 400)
    return () => clearTimeout(timer)
  }, [searchInput])

  const loadUsers = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const result = await adminApi.getUsers({
        page,
        limit: 10,
        search: search || undefined,
        role: role === "all" ? undefined : role,
        status: status === "all" ? undefined : status,
      })
      setUsers(result.items)
      setMeta(result.meta)
    } catch (loadError) {
      setError(getMessage(loadError))
    } finally {
      setLoading(false)
    }
  }, [page, search, role, status])

  useEffect(() => {
    void loadUsers()
  }, [loadUsers])

  const openDetail = async (userId: string) => {
    setDetailOpen(true)
    setDetail(null)
    setDetailError("")
    setDetailLoading(true)
    try {
      setDetail(await adminApi.getUser(userId))
    } catch (loadError) {
      setDetailError(getMessage(loadError, "Could not load this user."))
    } finally {
      setDetailLoading(false)
    }
  }

  const closeDetail = () => {
    if (actionBusy) return
    setDetailOpen(false)
  }

  const runAction = async () => {
    if (!pendingAction) return
    setActionBusy(true)
    try {
      if (pendingAction.kind === "ban" || pendingAction.kind === "unban") {
        const { user } = pendingAction
        await adminApi.setUserBan(user.id, pendingAction.kind === "ban")
        toast.success(pendingAction.kind === "ban" ? "User banned." : "User unbanned.")
      } else {
        const { user, role: nextRole } = pendingAction
        await adminApi.promoteUser(user.id, nextRole)
        toast.success(nextRole === "admin" ? "User promoted to admin." : "User promoted to seller.")
      }
      setPendingAction(null)
      await loadUsers()
      if (detail && pendingAction.user.id === detail.id) {
        try {
          setDetail(await adminApi.getUser(detail.id))
        } catch {
          setDetailOpen(false)
        }
      }
    } catch (actionError) {
      toast.error(getMessage(actionError, "The action could not be completed."))
    } finally {
      setActionBusy(false)
    }
  }

  const canPromoteToAdmin = (user: AdminUser) => user.role !== "admin" && !user.isBanned
  const canPromoteToSeller = (user: AdminUser) =>
    canPromoteToAdmin(user) &&
    (["user", "buyer"].includes(user.role) ||
      (user.role === "seller" && user.sellerStatus !== "approved"))

  return (
    <div className="space-y-6">
      <AdminPageIntro
        eyebrow="Access & accounts"
        title="Manage Users"
        description="Search accounts, review activity, ban or unban users and promote eligible accounts."
        actions={
          <button
            type="button"
            onClick={() => void loadUsers()}
            className="bk-transition inline-flex h-10 cursor-pointer items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
          >
            <RotateCw className="size-4" aria-hidden="true" /> Refresh
          </button>
        }
      />

      <AdminToolbar>
        <AdminSearchField
          value={searchInput}
          onChange={setSearchInput}
          placeholder="Name, email or business name"
          label="Search users"
        />
        <AdminSelectField
          label="Role"
          value={role}
          onChange={(value) => {
            setRole(value)
            setPage(1)
          }}
          options={ROLE_OPTIONS}
        />
        <AdminSelectField
          label="Status"
          value={status}
          onChange={(value) => {
            setStatus(value)
            setPage(1)
          }}
          options={STATUS_OPTIONS}
        />
      </AdminToolbar>

      {error && <SellerError message={error} onRetry={() => void loadUsers()} />}

      {loading ? (
        <SellerLoading label="Loading users…" />
      ) : users.length === 0 ? (
        <SellerEmpty
          title="No users found"
          description="Try a different search term or clear the role/status filters."
        />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)] md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="bg-[var(--color-background)] text-xs uppercase tracking-wide text-[var(--color-text-secondary)]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">User</th>
                    <th className="px-4 py-3 font-semibold">Role</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Joined</th>
                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-[var(--color-surface-hover)]">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[var(--color-text)]">
                          {user.name || "Unnamed user"}
                        </p>
                        <p className="text-xs text-[var(--color-text-secondary)]">{user.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-[var(--radius-full)] bg-[var(--color-secondary)] px-2.5 py-1 text-xs font-semibold text-[var(--color-text-secondary)]">
                          {roleLabel(user.role)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {user.isBanned ? (
                          <span className="inline-flex rounded-[var(--radius-full)] bg-[var(--color-error-light)] px-2.5 py-1 text-xs font-semibold text-[var(--color-error)]">
                            Banned
                          </span>
                        ) : (
                          <span className="inline-flex rounded-[var(--radius-full)] bg-[var(--color-success-light)] px-2.5 py-1 text-xs font-semibold text-[var(--color-success)]">
                            Active
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-[var(--color-text-secondary)]">
                        {formatAdminDate(user.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => void openDetail(user.id)}
                            className="bk-transition inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--radius-full)] border border-[var(--color-border)] px-3 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
                          >
                            <Eye className="size-3.5" aria-hidden="true" /> View
                          </button>
                          {user.role !== "admin" && (
                            <button
                              type="button"
                              onClick={() =>
                                setPendingAction(
                                  user.isBanned
                                    ? { kind: "unban", user }
                                    : { kind: "ban", user },
                                )
                              }
                              className="bk-transition inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--radius-full)] border border-[var(--color-border)] px-3 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-error)] hover:text-[var(--color-error)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
                            >
                              {user.isBanned ? (
                                <UserCheck className="size-3.5" aria-hidden="true" />
                              ) : (
                                <Ban className="size-3.5" aria-hidden="true" />
                              )}
                              {user.isBanned ? "Unban" : "Ban"}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-3 md:hidden">
            {users.map((user) => (
              <article
                key={user.id}
                className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[var(--color-text)]">
                      {user.name || "Unnamed user"}
                    </p>
                    <p className="truncate text-xs text-[var(--color-text-secondary)]">
                      {user.email}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-[var(--radius-full)] px-2.5 py-1 text-xs font-semibold ${
                      user.isBanned
                        ? "bg-[var(--color-error-light)] text-[var(--color-error)]"
                        : "bg-[var(--color-success-light)] text-[var(--color-success)]"
                    }`}
                  >
                    {user.isBanned ? "Banned" : "Active"}
                  </span>
                </div>
                <p className="mt-2 text-xs text-[var(--color-text-secondary)]">
                  {roleLabel(user.role)} · Joined {formatAdminDate(user.createdAt)}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void openDetail(user.id)}
                    className="bk-transition inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[var(--radius-full)] border border-[var(--color-border)] px-3 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                  >
                    <Eye className="size-3.5" aria-hidden="true" /> View
                  </button>
                  {user.role !== "admin" && (
                    <button
                      type="button"
                      onClick={() =>
                        setPendingAction(
                          user.isBanned ? { kind: "unban", user } : { kind: "ban", user },
                        )
                      }
                      className="bk-transition inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[var(--radius-full)] border border-[var(--color-border)] px-3 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-error)] hover:text-[var(--color-error)]"
                    >
                      {user.isBanned ? "Unban" : "Ban"}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>

          <AdminPagination page={page} meta={meta} onPageChange={setPage} noun="users" />
        </>
      )}

      <AdminModal
        open={detailOpen}
        onClose={closeDetail}
        title={detail?.name || "User details"}
        description={detail?.email}
        size="lg"
        footer={
          detail && (
            <>
              {detail.role !== "admin" && (
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() =>
                    setPendingAction(
                      detail.isBanned
                        ? { kind: "unban", user: detail }
                        : { kind: "ban", user: detail },
                    )
                  }
                  className="bk-transition inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-error)] px-4 text-sm font-semibold text-[var(--color-error)] hover:bg-[var(--color-error-light)] disabled:opacity-60"
                >
                  {detail.isBanned ? (
                    <UserCheck className="size-4" aria-hidden="true" />
                  ) : (
                    <Ban className="size-4" aria-hidden="true" />
                  )}
                  {detail.isBanned ? "Unban user" : "Ban user"}
                </button>
              )}
              {canPromoteToSeller(detail) && (
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() =>
                    setPendingAction({ kind: "promote", user: detail, role: "seller" })
                  }
                  className="bk-transition inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-primary)] px-4 text-sm font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary-light)] disabled:opacity-60"
                >
                  <UserCog className="size-4" aria-hidden="true" /> Promote to seller
                </button>
              )}
              {canPromoteToAdmin(detail) && (
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() =>
                    setPendingAction({ kind: "promote", user: detail, role: "admin" })
                  }
                  className="bk-transition inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-primary)] px-4 text-sm font-semibold text-[var(--color-text-inverse)] hover:bg-[var(--color-primary-hover)] disabled:opacity-60"
                >
                  <ShieldCheck className="size-4" aria-hidden="true" /> Promote to admin
                </button>
              )}
            </>
          )
        }
      >
        {detailLoading ? (
          <SellerLoading label="Loading user details…" />
        ) : detailError ? (
          <SellerError message={detailError} />
        ) : detail ? (
          <div className="space-y-4">
            <DetailSection title="Account">
              <InfoRow label="User ID" mono>{detail.id}</InfoRow>
              <InfoRow label="Name">{detail.name || "—"}</InfoRow>
              <InfoRow label="Email">{detail.email || "—"}</InfoRow>
              <InfoRow label="Role">
                {roleLabel(detail.role)}
                {detail.sellerStatus ? ` · ${detail.sellerStatus}` : ""}
              </InfoRow>
              <InfoRow label="Status">{detail.isBanned ? "Banned" : "Active"}</InfoRow>
              <InfoRow label="Phone">{detail.phone || "—"}</InfoRow>
              <InfoRow label="Address">{detail.address || "—"}</InfoRow>
              <InfoRow label="Business name">{detail.businessName || "—"}</InfoRow>
              <InfoRow label="Business description">
                {detail.businessDescription || "—"}
              </InfoRow>
              <InfoRow label="Joined">{formatAdminDateTime(detail.createdAt)}</InfoRow>
              <InfoRow label="Last updated">{formatAdminDateTime(detail.updatedAt)}</InfoRow>
            </DetailSection>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {[
                { label: "Orders as buyer", value: detail.stats.ordersAsBuyer },
                { label: "Orders as seller", value: detail.stats.ordersAsSeller },
                { label: "Listings", value: detail.stats.listingsCount },
                { label: "Reviews", value: detail.stats.reviewsCount },
                { label: "Applications", value: detail.stats.applicationsCount },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-background)] p-3"
                >
                  <p className="text-lg font-bold text-[var(--color-text)]">
                    {item.value.toLocaleString("en-BD")}
                  </p>
                  <p className="text-[11px] text-[var(--color-text-secondary)]">{item.label}</p>
                </div>
              ))}
            </div>

            <section>
              <h4 className="text-sm font-bold text-[var(--color-text)]">
                Recent orders as buyer
              </h4>
              <div className="mt-2 space-y-2">
                {detail.recentOrders.length === 0 ? (
                  <p className="rounded-[var(--radius-md)] border border-dashed border-[var(--color-border-strong)] p-4 text-sm text-[var(--color-text-secondary)]">
                    No orders placed by this user yet.
                  </p>
                ) : (
                  detail.recentOrders.map((order) => (
                    <div
                      key={order.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-background)] p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--color-text)]">
                          {order.listing?.title ?? "Listing unavailable"}
                        </p>
                        <p className="text-xs text-[var(--color-text-secondary)]">
                          {formatAdminDate(order.createdAt)} · {order.paymentStatus}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[var(--color-price)]">
                          {formatBdt(order.amount)}
                        </span>
                        <OrderStatusBadge status={order.status} />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        ) : null}
      </AdminModal>

      <ConfirmDialog
        open={pendingAction !== null}
        busy={actionBusy}
        title={
          pendingAction?.kind === "ban"
            ? "Ban this user?"
            : pendingAction?.kind === "unban"
              ? "Unban this user?"
              : pendingAction?.role === "admin"
                ? "Promote to administrator?"
                : "Promote to seller?"
        }
        message={
          pendingAction?.kind === "ban"
            ? `${pendingAction.user.name || pendingAction.user.email} will be blocked from all BechoKino APIs until unbanned.`
            : pendingAction?.kind === "unban"
              ? `${pendingAction.user.name || pendingAction.user.email} will regain API access.`
              : pendingAction?.role === "admin"
                ? `${pendingAction?.user.name || pendingAction?.user.email} will gain full administrator access to every admin endpoint.`
                : `${pendingAction?.user.name || pendingAction?.user.email} will become an approved seller immediately.`
        }
        confirmLabel={
          pendingAction?.kind === "ban"
            ? "Ban user"
            : pendingAction?.kind === "unban"
              ? "Unban user"
              : pendingAction?.role === "admin"
                ? "Promote to admin"
                : "Promote to seller"
        }
        tone={pendingAction?.kind === "ban" ? "danger" : "primary"}
        onCancel={() => setPendingAction(null)}
        onConfirm={() => void runAction()}
      />
    </div>
  )
}
