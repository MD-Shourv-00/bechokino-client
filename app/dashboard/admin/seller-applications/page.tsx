"use client"

import { useCallback, useEffect, useState } from "react"
import { CheckCircle2, Eye, ExternalLink, RotateCw, XCircle } from "lucide-react"
import toast from "react-hot-toast"
import { ApiClientError } from "@/lib/api/client"
import { adminApi } from "@/lib/api/admin"
import type { AdminSellerApplication, PageMeta } from "@/types/admin-dashboard"
import { SellerEmpty, SellerError, SellerLoading } from "@/components/seller/SellerUi"
import {
  AdminApplicationStatusBadge,
  AdminModal,
  AdminNotice,
  AdminPageIntro,
  AdminPagination,
  AdminSelectField,
  AdminToolbar,
  ConfirmDialog,
  DetailSection,
  InfoRow,
  adminFieldClass,
  formatAdminDateTime,
} from "@/components/admin/AdminUi"

function getMessage(error: unknown, fallback = "Could not load seller applications."): string {
  return error instanceof ApiClientError ? error.message : fallback
}

const STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "all", label: "All statuses" },
]

type ReviewAction = { kind: "approve" | "reject"; application: AdminSellerApplication }

export default function AdminSellerApplicationsPage() {
  const [status, setStatus] = useState("pending")
  const [page, setPage] = useState(1)
  const [applications, setApplications] = useState<AdminSellerApplication[]>([])
  const [meta, setMeta] = useState<PageMeta | undefined>()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const [detail, setDetail] = useState<AdminSellerApplication | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState("")

  const [reviewAction, setReviewAction] = useState<ReviewAction | null>(null)
  const [rejectReason, setRejectReason] = useState("")
  const [reviewBusy, setReviewBusy] = useState(false)

  const loadApplications = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const result = await adminApi.getSellerApplications({
        page,
        limit: 10,
        status: status === "all" ? undefined : status,
      })
      setApplications(result.items)
      setMeta(result.meta)
    } catch (loadError) {
      setError(getMessage(loadError))
    } finally {
      setLoading(false)
    }
  }, [page, status])

  useEffect(() => {
    void loadApplications()
  }, [loadApplications])

  const openDetail = async (applicationId: string) => {
    setDetailOpen(true)
    setDetail(null)
    setDetailError("")
    setDetailLoading(true)
    try {
      setDetail(await adminApi.getSellerApplication(applicationId))
    } catch (loadError) {
      setDetailError(getMessage(loadError, "Could not load this application."))
    } finally {
      setDetailLoading(false)
    }
  }

  const closeDetail = () => {
    if (reviewBusy) return
    setDetailOpen(false)
  }

  const runReview = async () => {
    if (!reviewAction) return
    const reason = rejectReason.trim()
    if (reviewAction.kind === "reject" && reason.length > 500) {
      toast.error("Rejection reason must be 500 characters or fewer.")
      return
    }
    setReviewBusy(true)
    try {
      if (reviewAction.kind === "approve") {
        await adminApi.approveSellerApplication(reviewAction.application.id)
        toast.success("Seller application approved.")
      } else {
        await adminApi.rejectSellerApplication(reviewAction.application.id, reason || undefined)
        toast.success("Seller application rejected.")
      }
      setReviewAction(null)
      setRejectReason("")
      await loadApplications()
      if (detail && detail.id === reviewAction.application.id) {
        try {
          setDetail(await adminApi.getSellerApplication(detail.id))
        } catch {
          setDetailOpen(false)
        }
      }
    } catch (actionError) {
      toast.error(getMessage(actionError, "The application could not be reviewed."))
    } finally {
      setReviewBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageIntro
        eyebrow="Seller onboarding"
        title="Seller Applications"
        description="Review seller applications, inspect applicant details and approve or reject pending requests."
        actions={
          <button
            type="button"
            onClick={() => void loadApplications()}
            className="bk-transition inline-flex h-10 cursor-pointer items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
          >
            <RotateCw className="size-4" aria-hidden="true" /> Refresh
          </button>
        }
      />

      <AdminToolbar>
        <AdminSelectField
          label="Application status"
          value={status}
          onChange={(value) => {
            setStatus(value)
            setPage(1)
          }}
          options={STATUS_OPTIONS}
        />
        <p className="text-xs text-[var(--color-text-secondary)] lg:pb-2 lg:pl-2">
          Application details and applicant info are loaded from the live admin API.
        </p>
      </AdminToolbar>

      {error && <SellerError message={error} onRetry={() => void loadApplications()} />}

      {loading ? (
        <SellerLoading label="Loading seller applications…" />
      ) : applications.length === 0 ? (
        <SellerEmpty
          title="No seller applications found"
          description={
            status === "pending"
              ? "There are no pending applications to review right now."
              : "No applications match this status filter."
          }
        />
      ) : (
        <>
          <div className="space-y-3">
            {applications.map((application) => (
              <article
                key={application.id}
                className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-base font-bold text-[var(--color-text)]">
                        {application.businessName}
                      </h3>
                      <AdminApplicationStatusBadge status={application.status} />
                    </div>
                    <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                      {application.applicant?.name ?? "Applicant unavailable"} ·{" "}
                      {application.applicant?.email ?? "email unavailable"}
                    </p>
                    <p className="mt-1 line-clamp-2 text-sm text-[var(--color-text-secondary)]">
                      {application.businessDescription}
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                      Submitted {formatAdminDateTime(application.createdAt)}
                      {application.rejectReason ? ` · Reason: ${application.rejectReason}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void openDetail(application.id)}
                      className="bk-transition inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[var(--radius-full)] border border-[var(--color-border)] px-3.5 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
                    >
                      <Eye className="size-3.5" aria-hidden="true" /> View details
                    </button>
                    {application.status === "pending" && (
                      <>
                        <button
                          type="button"
                          onClick={() => setReviewAction({ kind: "approve", application })}
                          className="bk-transition inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[var(--radius-full)] bg-[var(--color-success)] px-3.5 text-xs font-semibold text-[var(--color-text-inverse)] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
                        >
                          <CheckCircle2 className="size-3.5" aria-hidden="true" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRejectReason("")
                            setReviewAction({ kind: "reject", application })
                          }}
                          className="bk-transition inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[var(--radius-full)] border border-[var(--color-error)] px-3.5 text-xs font-semibold text-[var(--color-error)] hover:bg-[var(--color-error-light)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
                        >
                          <XCircle className="size-3.5" aria-hidden="true" /> Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
          <AdminPagination page={page} meta={meta} onPageChange={setPage} noun="applications" />
        </>
      )}

      <AdminModal
        open={detailOpen}
        onClose={closeDetail}
        title={detail?.businessName || "Application details"}
        description={detail ? `Application ${detail.id}` : undefined}
        size="lg"
        footer={
          detail?.status === "pending" ? (
            <>
              <button
                type="button"
                disabled={reviewBusy}
                onClick={() => {
                  setRejectReason("")
                  setReviewAction({ kind: "reject", application: detail })
                }}
                className="bk-transition inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-error)] px-4 text-sm font-semibold text-[var(--color-error)] hover:bg-[var(--color-error-light)] disabled:opacity-60"
              >
                <XCircle className="size-4" aria-hidden="true" /> Reject application
              </button>
              <button
                type="button"
                disabled={reviewBusy}
                onClick={() => setReviewAction({ kind: "approve", application: detail })}
                className="bk-transition inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-success)] px-4 text-sm font-semibold text-[var(--color-text-inverse)] hover:opacity-90 disabled:opacity-60"
              >
                <CheckCircle2 className="size-4" aria-hidden="true" /> Approve application
              </button>
            </>
          ) : undefined
        }
      >
        {detailLoading ? (
          <SellerLoading label="Loading application details…" />
        ) : detailError ? (
          <SellerError message={detailError} />
        ) : detail ? (
          <div className="space-y-4">
            <DetailSection title="Application">
              <InfoRow label="Status">
                <AdminApplicationStatusBadge status={detail.status} />
              </InfoRow>
              <InfoRow label="Application ID" mono>{detail.id}</InfoRow>
              <InfoRow label="Business name">{detail.businessName}</InfoRow>
              <InfoRow label="Business description">
                <span className="whitespace-pre-line">{detail.businessDescription}</span>
              </InfoRow>
              <InfoRow label="Document link">
                <a
                  href={detail.nidOrDocument}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 break-all font-semibold text-[var(--color-primary)] underline-offset-2 hover:underline"
                >
                  Open submitted document <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
                </a>
              </InfoRow>
              <InfoRow label="Submitted">{formatAdminDateTime(detail.createdAt)}</InfoRow>
              <InfoRow label="Reviewed by" mono>{detail.reviewedBy ?? "—"}</InfoRow>
              <InfoRow label="Reviewed at">{formatAdminDateTime(detail.reviewedAt)}</InfoRow>
              <InfoRow label="Rejection reason">{detail.rejectReason ?? "—"}</InfoRow>
            </DetailSection>

            <DetailSection title="Applicant">
              {detail.applicant ? (
                <>
                  <InfoRow label="Name">{detail.applicant.name || "—"}</InfoRow>
                  <InfoRow label="Email">{detail.applicant.email || "—"}</InfoRow>
                  <InfoRow label="User ID" mono>{detail.applicant.id}</InfoRow>
                  <InfoRow label="Role">
                    {detail.applicant.role || "—"}
                    {detail.applicant.sellerStatus ? ` · ${detail.applicant.sellerStatus}` : ""}
                  </InfoRow>
                  <InfoRow label="Account status">
                    {detail.applicant.isBanned ? "Banned" : "Active"}
                  </InfoRow>
                </>
              ) : (
                <p className="py-2 text-sm text-[var(--color-text-muted)]">
                  The applicant account is no longer available.
                </p>
              )}
            </DetailSection>

            {detail.status === "approved" && (
              <AdminNotice>
                This application has been approved. The applicant now has seller access with role
                seller and status approved.
              </AdminNotice>
            )}
            {detail.status === "rejected" && (
              <AdminNotice tone="warning">
                This application was rejected. The applicant may submit a new application when
                eligible.
              </AdminNotice>
            )}
          </div>
        ) : null}
      </AdminModal>

      <ConfirmDialog
        open={reviewAction !== null}
        busy={reviewBusy}
        tone={reviewAction?.kind === "reject" ? "danger" : "primary"}
        title={
          reviewAction?.kind === "approve" ? "Approve seller application?" : "Reject seller application?"
        }
        message={
          reviewAction?.kind === "approve"
            ? `${reviewAction.application.businessName} will be granted seller access immediately (role seller, status approved).`
            : `${reviewAction?.application.businessName ?? "This application"} will be rejected. You can optionally include a reason for the applicant.`
        }
        confirmLabel={reviewAction?.kind === "approve" ? "Approve" : "Reject application"}
        onCancel={() => {
          if (reviewBusy) return
          setReviewAction(null)
          setRejectReason("")
        }}
        onConfirm={() => void runReview()}
      >
        {reviewAction?.kind === "reject" && (
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-[var(--color-text-secondary)]">
              Rejection reason (optional, max 500 characters)
            </span>
            <textarea
              value={rejectReason}
              onChange={(event) => setRejectReason(event.target.value)}
              rows={3}
              maxLength={500}
              placeholder="Explain why this application is being rejected."
              className={`${adminFieldClass} h-auto py-2`}
            />
          </label>
        )}
      </ConfirmDialog>
    </div>
  )
}
