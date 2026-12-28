"use client"

import { useRouter } from "next/navigation"
import { useCallback, useEffect, useState, type FormEvent } from "react"
import {
  BadgeCheck,
  ImageIcon,
  LoaderCircle,
  Mail,
  MapPin,
  Phone,
  RotateCw,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react"
import toast from "react-hot-toast"
import { ApiClientError } from "@/lib/api/client"
import { buyerApi } from "@/lib/api/buyer"
import { cn } from "@/lib/utils"
import type { BuyerProfile, BuyerProfileUpdate } from "@/types/buyer-dashboard"
import { SellerError, SellerLoading } from "@/components/seller/SellerUi"

const fieldClass =
  "bk-transition h-11 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-background)] px-3.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-border-focus)]"

function getMessage(error: unknown): string {
  return error instanceof ApiClientError ? error.message : "Could not load your profile."
}

function initials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "B"
  )
}

export default function BuyerProfilePage() {
  const router = useRouter()
  const [profile, setProfile] = useState<BuyerProfile | null>(null)
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [address, setAddress] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [formError, setFormError] = useState("")

  const applyProfile = (result: BuyerProfile) => {
    setProfile(result)
    setName(result.name)
    setPhone(result.phone)
    setAddress(result.address)
    setImageUrl(result.image ?? "")
  }

  const loadProfile = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      applyProfile(await buyerApi.getProfile())
    } catch (loadError) {
      setError(getMessage(loadError))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadProfile()
  }, [loadProfile])

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError("")
    if (!profile) return

    const trimmedName = name.trim()
    const trimmedPhone = phone.trim()
    const trimmedAddress = address.trim()
    const trimmedImage = imageUrl.trim()

    if (trimmedName.length < 2 || trimmedName.length > 120) {
      setFormError("Full name must be between 2 and 120 characters.")
      return
    }
    if (trimmedPhone.length > 32) {
      setFormError("Phone number must be 32 characters or fewer.")
      return
    }
    if (trimmedAddress.length > 300) {
      setFormError("Address must be 300 characters or fewer.")
      return
    }

    const update: BuyerProfileUpdate = {}
    if (trimmedName !== profile.name) update.name = trimmedName
    if (trimmedPhone !== profile.phone) update.phone = trimmedPhone
    if (trimmedAddress !== profile.address) update.address = trimmedAddress
    if (trimmedImage !== (profile.image ?? "")) {
      if (!trimmedImage) {
        setFormError("A profile image URL is required to keep an image. The API cannot remove an existing image yet.")
        return
      }
      try {
        const parsed = new URL(trimmedImage)
        if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
          throw new Error("Unsupported protocol")
        }
      } catch {
        setFormError("Profile image must be a valid HTTP(S) URL.")
        return
      }
      update.image = trimmedImage
    }

    if (Object.keys(update).length === 0) {
      toast("Nothing to save — your profile is already up to date.")
      return
    }

    setSaving(true)
    try {
      const result = await buyerApi.updateProfile(update)
      applyProfile(result)
      toast.success("Profile updated.")
      router.refresh()
    } catch (saveError) {
      const message = getMessage(saveError)
      setFormError(message)
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <SellerLoading label="Loading your profile…" />

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)] [font-family:var(--font-mono)]">
            Your buyer account
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
            My Profile
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-text-secondary)]">
            Keep your personal and contact details up to date. Email and account roles are managed
            by the system and cannot be edited here.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadProfile()}
          className="bk-transition inline-flex h-10 w-fit cursor-pointer items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
        >
          <RotateCw className="size-4" aria-hidden="true" />
          Refresh
        </button>
      </div>

      {error && <SellerError message={error} onRetry={() => void loadProfile()} />}

      {profile && (
        <div className="grid gap-5 xl:grid-cols-[300px_minmax(0,1fr)]">
          <aside className="h-fit rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)]">
            <div className="flex flex-col items-center text-center">
              <div className="relative grid size-24 place-items-center overflow-hidden rounded-full border border-[var(--color-border)] bg-[var(--color-primary-light)] text-xl font-bold text-[var(--color-primary)]">
                {profile.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profile.image}
                    alt={`${profile.name} profile`}
                    className="size-full object-cover"
                  />
                ) : (
                  initials(profile.name)
                )}
              </div>
              <h3 className="mt-4 text-lg font-bold text-[var(--color-text)]">
                {profile.name || "Buyer"}
              </h3>
              <p className="mt-1 break-all text-sm text-[var(--color-text-secondary)]">
                {profile.email}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-full)] bg-[var(--color-primary-light)] px-3 py-1.5 text-xs font-semibold capitalize text-[var(--color-primary)]">
                  <BadgeCheck className="size-3.5" aria-hidden="true" />
                  {profile.role || "buyer"}
                </span>
                {profile.sellerStatus && (
                  <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-full)] bg-[var(--color-secondary)] px-3 py-1.5 text-xs font-semibold capitalize text-[var(--color-text-secondary)]">
                    Seller: {profile.sellerStatus}
                  </span>
                )}
              </div>
            </div>

            <div className="mt-6 space-y-3 border-t border-[var(--color-border)] pt-5 text-sm text-[var(--color-text-secondary)]">
              <div className="flex items-start gap-2">
                <UserRound className="mt-0.5 size-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                <span className="min-w-0 break-words">{profile.name || "Name not set"}</span>
              </div>
              <div className="flex items-start gap-2">
                <Mail className="mt-0.5 size-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                <span className="min-w-0 break-all">{profile.email}</span>
              </div>
              <div className="flex items-start gap-2">
                <Phone className="mt-0.5 size-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                <span className="min-w-0 break-words">{profile.phone || "Phone not set"}</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                <span className="min-w-0 break-words">{profile.address || "Address not set"}</span>
              </div>
            </div>
          </aside>

          <form
            onSubmit={saveProfile}
            noValidate
            className="space-y-6 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-7"
          >
            <div>
              <h3 className="text-lg font-bold text-[var(--color-text)]">Personal information</h3>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                Only name, profile image, phone and address can be updated.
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

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <label
                  htmlFor="profile-name"
                  className="block text-sm font-semibold text-[var(--color-text)]"
                >
                  Full name
                </label>
                <input
                  id="profile-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  minLength={2}
                  maxLength={120}
                  required
                  disabled={saving}
                  autoComplete="name"
                  className={fieldClass}
                />
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="profile-email"
                  className="block text-sm font-semibold text-[var(--color-text)]"
                >
                  Email
                </label>
                <input
                  id="profile-email"
                  value={profile.email}
                  readOnly
                  aria-readonly="true"
                  className={cn(fieldClass, "cursor-not-allowed opacity-75")}
                />
                <p className="flex items-center gap-1.5 text-[11px] text-[var(--color-text-muted)]">
                  <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
                  Email is read-only.
                </p>
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="profile-phone"
                  className="block text-sm font-semibold text-[var(--color-text)]"
                >
                  Phone number
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  maxLength={32}
                  disabled={saving}
                  autoComplete="tel"
                  placeholder="e.g. +8801XXXXXXXXX"
                  className={fieldClass}
                />
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="profile-image"
                  className="block text-sm font-semibold text-[var(--color-text)]"
                >
                  Profile image URL
                </label>
                <input
                  id="profile-image"
                  type="url"
                  inputMode="url"
                  value={imageUrl}
                  onChange={(event) => setImageUrl(event.target.value)}
                  disabled={saving}
                  placeholder="https://example.com/avatar.jpg"
                  className={fieldClass}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <label
                  htmlFor="profile-address"
                  className="block text-sm font-semibold text-[var(--color-text)]"
                >
                  Address
                </label>
                <textarea
                  id="profile-address"
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  rows={3}
                  maxLength={300}
                  disabled={saving}
                  autoComplete="street-address"
                  placeholder="House, road, area, city"
                  className="bk-transition w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-background)] px-3.5 py-3 text-sm leading-relaxed text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-border-focus)]"
                />
                <p className="text-[11px] text-[var(--color-text-muted)]">
                  {address.trim().length} / 300 characters. Used as the default delivery address
                  hint when you check out.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-secondary)] p-3.5">
              <ImageIcon className="mt-0.5 size-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-[var(--color-text)]">About profile images</p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                  Paste a public HTTP(S) image URL to change your avatar. File upload and removing
                  an existing image are not supported by the profile API yet.
                </p>
              </div>
            </div>

            <div className="flex justify-end border-t border-[var(--color-border)] pt-5">
              <button
                type="submit"
                disabled={saving}
                className="bk-transition inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-primary)] px-6 text-sm font-semibold text-[var(--color-text-inverse)] hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)] sm:w-auto"
              >
                {saving ? (
                  <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="size-4" aria-hidden="true" />
                )}
                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
