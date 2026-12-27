"use client"

import Image from "next/image"
import { useCallback, useEffect, useState, type FormEvent } from "react"
import { BadgeCheck, Building2, ImageIcon, LoaderCircle, Save, UserRound } from "lucide-react"
import toast from "react-hot-toast"
import { sellerApi, SellerApiError } from "@/lib/api/seller"
import { cn } from "@/lib/utils"
import type { SellerProfile } from "@/types/seller-dashboard"
import { SellerError, SellerLoading } from "@/components/seller/SellerUi"

const fieldClass =
  "bk-transition h-11 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-background)] px-3.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-border-focus)]"

function getMessage(error: unknown): string {
  return error instanceof SellerApiError ? error.message : "Could not load seller profile."
}

function initials(name: string): string {
  return name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("") || "S"
}

export default function SellerProfilePage() {
  const [profile, setProfile] = useState<SellerProfile | null>(null)
  const [businessName, setBusinessName] = useState("")
  const [businessDescription, setBusinessDescription] = useState("")
  const [phone, setPhone] = useState("")
  const [address, setAddress] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const loadProfile = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const result = await sellerApi.getProfile()
      setProfile(result)
      setBusinessName(result.businessName)
      setBusinessDescription(result.businessDescription)
      setPhone(result.phone)
      setAddress(result.address)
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
    setSaving(true)
    setError("")
    try {
      const result = await sellerApi.updateProfile({
        businessName,
        businessDescription,
        phone,
        address,
      })
      setProfile(result)
      toast.success("Seller profile updated.")
    } catch (saveError) {
      const message = getMessage(saveError)
      setError(message)
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <SellerLoading label="Loading seller profile…" />

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)] [font-family:var(--font-mono)]">Your seller account</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">Seller profile</h2>
        <p className="mt-2 text-sm text-[var(--color-text-secondary)]">Manage the business details supported by your seller profile.</p>
      </div>

      {error && <SellerError message={error} onRetry={() => void loadProfile()} />}

      {profile && (
        <div className="grid gap-5 xl:grid-cols-[300px_minmax(0,1fr)]">
          <aside className="h-fit rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)]">
            <div className="flex flex-col items-center text-center">
              <div className="relative grid size-24 place-items-center overflow-hidden rounded-full border border-[var(--color-border)] bg-[var(--color-primary-light)] text-xl font-bold text-[var(--color-primary)]">
                {profile.image ? <Image src={profile.image} alt={`${profile.name} profile`} fill sizes="96px" unoptimized className="object-cover" /> : initials(profile.name)}
              </div>
              <h3 className="mt-4 text-lg font-bold text-[var(--color-text)]">{profile.businessName || profile.name}</h3>
              <p className="mt-1 break-all text-sm text-[var(--color-text-secondary)]">{profile.email}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 rounded-[var(--radius-full)] bg-[var(--color-success-light)] px-3 py-1.5 text-xs font-semibold capitalize text-[var(--color-success)]">
                <BadgeCheck className="size-3.5" aria-hidden="true" /> {profile.sellerStatus ?? "Status unavailable"}
              </span>
            </div>

            <div className="mt-6 space-y-3 border-t border-[var(--color-border)] pt-5">
              <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]"><UserRound className="size-4 text-[var(--color-primary)]" aria-hidden="true" /> {profile.name}</div>
              <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]"><Building2 className="size-4 text-[var(--color-primary)]" aria-hidden="true" /> {profile.businessName || "Business name not set"}</div>
            </div>
          </aside>

          <form onSubmit={saveProfile} className="space-y-6 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-7">
            <div>
              <h3 className="text-lg font-bold text-[var(--color-text)]">Business information</h3>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Role and approval status are read-only and can’t be changed here.</p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="profile-name" className="block text-sm font-semibold text-[var(--color-text)]">Account name</label>
                <input id="profile-name" value={profile.name} readOnly className={cn(fieldClass, "cursor-not-allowed opacity-75")} />
              </div>
              <div className="space-y-2">
                <label htmlFor="profile-email" className="block text-sm font-semibold text-[var(--color-text)]">Email</label>
                <input id="profile-email" value={profile.email} readOnly className={cn(fieldClass, "cursor-not-allowed opacity-75")} />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <label htmlFor="profile-business-name" className="block text-sm font-semibold text-[var(--color-text)]">Business name</label>
                <input id="profile-business-name" value={businessName} onChange={(event) => setBusinessName(event.target.value)} minLength={2} maxLength={120} required className={fieldClass} />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <label htmlFor="profile-description" className="block text-sm font-semibold text-[var(--color-text)]">Business description</label>
                <textarea id="profile-description" value={businessDescription} onChange={(event) => setBusinessDescription(event.target.value)} maxLength={2000} rows={5} className="bk-transition w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-background)] px-3.5 py-3 text-sm leading-relaxed text-[var(--color-text)] focus:border-[var(--color-border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-border-focus)]" />
              </div>
              <div className="space-y-2">
                <label htmlFor="profile-phone" className="block text-sm font-semibold text-[var(--color-text)]">Contact phone</label>
                <input id="profile-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} maxLength={32} className={fieldClass} />
              </div>
              <div className="space-y-2">
                <label htmlFor="profile-address" className="block text-sm font-semibold text-[var(--color-text)]">Business address</label>
                <input id="profile-address" value={address} onChange={(event) => setAddress(event.target.value)} maxLength={300} className={fieldClass} />
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-secondary)] p-3.5">
              <ImageIcon className="mt-0.5 size-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
              <div><p className="text-sm font-semibold text-[var(--color-text)]">Profile image</p><p className="mt-1 text-xs leading-relaxed text-[var(--color-text-secondary)]">Your current profile image is shown above. The seller profile API does not support changing it yet.</p></div>
            </div>

            <div className="flex justify-end border-t border-[var(--color-border)] pt-5">
              <button type="submit" disabled={saving} className="bk-transition inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-primary)] px-6 text-sm font-semibold text-[var(--color-text-inverse)] hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60">
                {saving ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
                {saving ? "Saving…" : "Save profile"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
