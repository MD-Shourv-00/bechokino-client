"use client"

import Link from "next/link"
import { useCallback, useEffect, useState, type FormEvent } from "react"
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Clock3,
  FileText,
  LoaderCircle,
  RotateCw,
  Send,
  Store,
  XCircle,
} from "lucide-react"
import toast from "react-hot-toast"
import { ApiClientError } from "@/lib/api/client"
import { buyerApi } from "@/lib/api/buyer"
import { cn } from "@/lib/utils"
import type {
  SellerApplicationState,
  SellerApplicationStatus,
} from "@/types/buyer-dashboard"
import { SellerError, SellerLoading } from "@/components/seller/SellerUi"
import {
  ApplicationStatusBadge,
  formatBuyerDate,
} from "@/components/buyer/BuyerUi"

function getMessage(error: unknown): string {
  return error instanceof ApiClientError ? error.message : "Could not load your seller application."
}

const fieldClass =
  "bk-transition h-11 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-background)] px-3.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-border-focus)]"

const BUYER_ROLES = new Set(["user", "buyer", "customer"])

const STATUS_COPY: Record<SellerApplicationStatus, { title: string; description: string }> = {
  pending: {
    title: "Application under review",
    description:
      "An administrator will review your details. You will be able to create listings once your seller account is approved.",
  },
  approved: {
    title: "You are an approved seller",
    description:
      "Your seller account is active. Open the seller dashboard to create listings and manage orders.",
  },
  rejected: {
    title: "Application not approved",
    description:
      "Your previous application was not approved. You can review your details below and submit a new application.",
  },
}

function StatusIcon({ status }: { status: SellerApplicationStatus | "seller" }) {
  if (status === "approved") {
    return <BadgeCheck className="size-5" aria-hidden="true" />
  }
  if (status === "rejected") {
    return <XCircle className="size-5" aria-hidden="true" />
  }
  if (status === "seller") {
    return <Store className="size-5" aria-hidden="true" />
  }
  return <Clock3 className="size-5" aria-hidden="true" />
}

export default function BuyerBecomeSellerPage() {
  const [state, setState] = useState<SellerApplicationState | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const [businessName, setBusinessName] = useState("")
  const [businessDescription, setBusinessDescription] = useState("")
  const [documentUrl, setDocumentUrl] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState("")

  const loadState = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      setState(await buyerApi.getSellerApplication())
    } catch (loadError) {
      setError(getMessage(loadError))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadState()
  }, [loadState])

  const application = state?.application ?? null
  const isSellerRole = state?.role === "seller"
  const isApprovedSeller =
    (isSellerRole && state?.sellerStatus === "approved") || application?.status === "approved"
  const isBuyerRole = state !== null && BUYER_ROLES.has(state.role)
  const hasPendingApplication =
    application?.status === "pending" || (isSellerRole && state?.sellerStatus === "pending")
  const canApply =
    state !== null && isBuyerRole && !isApprovedSeller && application?.status !== "pending"

  const submitApplication = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError("")
    const trimmedName = businessName.trim()
    const trimmedDescription = businessDescription.trim()
    const trimmedUrl = documentUrl.trim()

    if (trimmedName.length < 2 || trimmedName.length > 120) {
      setFormError("Business name must be between 2 and 120 characters.")
      return
    }
    if (trimmedDescription.length < 20 || trimmedDescription.length > 2000) {
      setFormError("Business description must be between 20 and 2000 characters.")
      return
    }
    try {
      const parsed = new URL(trimmedUrl)
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        throw new Error("Unsupported protocol")
      }
    } catch {
      setFormError("Document link must be a valid HTTP(S) URL.")
      return
    }

    setSubmitting(true)
    try {
      const created = await buyerApi.createSellerApplication({
        businessName: trimmedName,
        businessDescription: trimmedDescription,
        nidOrDocument: trimmedUrl,
      })
      setState((current) =>
        current
          ? { ...current, application: created }
          : { role: "user", sellerStatus: null, application: created },
      )
      setBusinessName("")
      setBusinessDescription("")
      setDocumentUrl("")
      toast.success("Seller application submitted for review.")
    } catch (submitError) {
      const message = getMessage(submitError)
      setFormError(message)
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <SellerLoading label="Loading your seller application status…" />

  const statusForIcon: SellerApplicationStatus | "seller" = isApprovedSeller
    ? "approved"
    : hasPendingApplication
      ? "pending"
      : application?.status ?? "seller"

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)] [font-family:var(--font-mono)]">
            Start selling on BechoKino
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
            Become a Seller
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-text-secondary)]">
            Apply for a seller account. Once approved by an administrator, you can list items and
            manage orders from the seller dashboard.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadState()}
          className="bk-transition inline-flex h-10 w-fit cursor-pointer items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
        >
          <RotateCw className="size-4" aria-hidden="true" />
          Refresh
        </button>
      </div>

      {error && <SellerError message={error} onRetry={() => void loadState()} />}

      {state && (
        <>
          <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    "inline-flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-md)]",
                    statusForIcon === "approved"
                      ? "bg-[var(--color-success-light)] text-[var(--color-success)]"
                      : statusForIcon === "rejected"
                        ? "bg-[var(--color-error-light)] text-[var(--color-error)]"
                        : "bg-[var(--color-warning-light)] text-[var(--color-warning)]",
                  )}
                >
                  <StatusIcon status={statusForIcon} />
                </span>
                <div>
                  <h3 className="text-base font-bold text-[var(--color-text)]">
                    {isApprovedSeller
                      ? STATUS_COPY.approved.title
                      : hasPendingApplication
                        ? STATUS_COPY.pending.title
                        : application
                          ? STATUS_COPY[application.status].title
                          : isSellerRole
                            ? `Seller account status: ${state.sellerStatus ?? "unknown"}`
                            : "You are currently shopping as a buyer"}
                  </h3>
                  <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--color-text-secondary)]">
                    {isApprovedSeller
                      ? STATUS_COPY.approved.description
                      : hasPendingApplication
                        ? STATUS_COPY.pending.description
                        : application
                          ? application.status === "rejected"
                            ? STATUS_COPY.rejected.description
                            : ""
                          : isSellerRole
                            ? "Your account is already registered as a seller. Seller tools become available after administrator approval."
                            : "Submit an application below to request seller access. Approval is handled by an administrator."}
                  </p>
                </div>
              </div>
              {isApprovedSeller && (
                <Link
                  href="/dashboard/seller"
                  className="bk-transition inline-flex h-10 w-fit shrink-0 items-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-primary)] px-4 text-sm font-semibold text-[var(--color-text-inverse)] hover:bg-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
                >
                  Open seller dashboard <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              )}
            </div>

            <dl className="mt-5 grid gap-3 border-t border-[var(--color-border)] pt-5 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                  Account role
                </dt>
                <dd className="mt-1 font-semibold capitalize text-[var(--color-text)]">
                  {state.role || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                  Seller status
                </dt>
                <dd className="mt-1 font-semibold capitalize text-[var(--color-text)]">
                  {state.sellerStatus ?? "Not a seller yet"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                  Latest application
                </dt>
                <dd className="mt-1 flex items-center gap-2 font-semibold text-[var(--color-text)]">
                  {application ? (
                    <>
                      <ApplicationStatusBadge status={application.status} />
                      <span className="text-xs font-normal text-[var(--color-text-secondary)]">
                        {formatBuyerDate(application.createdAt)}
                      </span>
                    </>
                  ) : (
                    "None yet"
                  )}
                </dd>
              </div>
            </dl>
          </section>

          {application && (
            <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
              <h3 className="text-base font-bold text-[var(--color-text)]">
                {application.status === "pending" ? "Your submitted application" : "Latest application"}
              </h3>
              <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                    Business name
                  </dt>
                  <dd className="mt-1 font-semibold text-[var(--color-text)]">
                    {application.businessName}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                    Document link
                  </dt>
                  <dd className="mt-1 break-all">
                    <a
                      href={application.nidOrDocument}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bk-transition inline-flex items-center gap-1.5 font-medium text-[var(--color-primary)] underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
                    >
                      <FileText className="size-4 shrink-0" aria-hidden="true" /> View document
                    </a>
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                    Business description
                  </dt>
                  <dd className="mt-1 whitespace-pre-line leading-relaxed text-[var(--color-text-secondary)]">
                    {application.businessDescription}
                  </dd>
                </div>
                {application.reviewedAt && (
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                      Reviewed on
                    </dt>
                    <dd className="mt-1 text-[var(--color-text-secondary)]">
                      {formatBuyerDate(application.reviewedAt)}
                    </dd>
                  </div>
                )}
              </dl>
            </section>
          )}

          {canApply && (
            <form
              onSubmit={submitApplication}
              noValidate
              className="space-y-6 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-7"
            >
              <div>
                <h3 className="text-lg font-bold text-[var(--color-text)]">
                  {application?.status === "rejected"
                    ? "Submit a new application"
                    : "Seller application"}
                </h3>
                <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                  Tell us about your business and share a link to your verification document.
                </p>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="rounded-[var(--radius-md)] border border-[var(--color-error)] bg-[var(--color-error-light)] p-3 text-sm text-[var(--color-error)]"
                >
                  {formError}
                </div>
              )}

              <div className="grid gap-5">
                <div className="space-y-2">
                  <label
                    htmlFor="application-business-name"
                    className="block text-sm font-semibold text-[var(--color-text)]"
                  >
                    Business name
                  </label>
                  <input
                    id="application-business-name"
                    value={businessName}
                    onChange={(event) => setBusinessName(event.target.value)}
                    minLength={2}
                    maxLength={120}
                    required
                    disabled={submitting}
                    placeholder="e.g. Rahman Electronics"
                    className={fieldClass}
                  />
                  <p className="text-[11px] text-[var(--color-text-muted)]">2–120 characters.</p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor="application-description"
                      className="block text-sm font-semibold text-[var(--color-text)]"
                    >
                      Business description
                    </label>
                    <span className="text-[11px] text-[var(--color-text-muted)]">
                      {businessDescription.trim().length} / 2000
                    </span>
                  </div>
                  <textarea
                    id="application-description"
                    value={businessDescription}
                    onChange={(event) => setBusinessDescription(event.target.value)}
                    rows={5}
                    minLength={20}
                    maxLength={2000}
                    required
                    disabled={submitting}
                    placeholder="What do you sell, where are you located and how do you handle delivery?"
                    className="bk-transition w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-background)] px-3.5 py-3 text-sm leading-relaxed text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-border-focus)]"
                  />
                  <p className="text-[11px] text-[var(--color-text-muted)]">
                    20–2000 characters.
                  </p>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="application-document"
                    className="block text-sm font-semibold text-[var(--color-text)]"
                  >
                    NID or verification document link
                  </label>
                  <input
                    id="application-document"
                    type="url"
                    inputMode="url"
                    value={documentUrl}
                    onChange={(event) => setDocumentUrl(event.target.value)}
                    required
                    disabled={submitting}
                    placeholder="https://example.com/your-document.jpg"
                    className={fieldClass}
                  />
                  <p className="text-[11px] text-[var(--color-text-muted)]">
                    Provide a public HTTP(S) link to your NID or business document. File uploads
                    are not supported yet.
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-start gap-3 border-t border-[var(--color-border)] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-start gap-2 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                  <CheckCircle2
                    className="mt-0.5 size-4 shrink-0 text-[var(--color-primary)]"
                    aria-hidden="true"
                  />
                  Applications are reviewed by an administrator. You can only have one pending
                  application at a time.
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="bk-transition inline-flex h-11 w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-accent)] px-6 text-sm font-semibold text-[var(--color-text-inverse)] hover:bg-[var(--color-accent-hover)] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)] sm:w-auto"
                >
                  {submitting ? (
                    <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Send className="size-4" aria-hidden="true" />
                  )}
                  {submitting ? "Submitting…" : "Submit application"}
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </div>
  )
}
