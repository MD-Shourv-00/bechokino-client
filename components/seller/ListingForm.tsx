"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState, type FormEvent } from "react"
import { ArrowLeft, CheckCircle2, ImagePlus, LoaderCircle, Save } from "lucide-react"
import toast from "react-hot-toast"
import { SellerApiError, sellerApi } from "@/lib/api/seller"
import { categoriesApi } from "@/lib/api/categories"
import type { CategoryDto } from "@/lib/api/categories"
import type { ListingCondition, ListingInput, ListingUpdate, SellerListing } from "@/types/seller-dashboard"
import { ListingStatusBadge, SellerError } from "@/components/seller/SellerUi"

const CONDITIONS: Array<{ value: ListingCondition; label: string }> = [
  { value: "new", label: "New" },
  { value: "like-new", label: "Like new" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
]

const fieldClass =
  "bk-transition h-11 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-background)] px-3.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-border-focus)]"

const labelClass = "block text-sm font-semibold text-[var(--color-text)]"

interface ListingFormProps {
  mode: "create" | "edit"
  listing?: SellerListing
}

function getMessage(error: unknown): string {
  return error instanceof SellerApiError ? error.message : "Could not save the listing."
}

export default function ListingForm({ mode, listing }: ListingFormProps) {
  const router = useRouter()
  const [title, setTitle] = useState(listing?.title ?? "")
  const [description, setDescription] = useState(listing?.description ?? "")
  const [price, setPrice] = useState(listing ? String(listing.price) : "")
  const [categoryId, setCategoryId] = useState(listing?.categoryId ?? "")
  const [condition, setCondition] = useState<ListingCondition>(listing?.condition ?? "used")
  const [categories, setCategories] = useState<CategoryDto[]>([])
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  const [categoriesError, setCategoriesError] = useState("")
  const [location, setLocation] = useState(listing?.location ?? "")
  const [imageText, setImageText] = useState(listing?.images.join("\n") ?? "")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [created, setCreated] = useState<SellerListing | null>(null)

  const images = imageText.split(/[\n,]+/).map((url) => url.trim()).filter(Boolean)
  const imagePreview = images[0]

  useEffect(() => {
    let cancelled = false
    async function loadCategories() {
      setCategoriesLoading(true)
      setCategoriesError("")
      try {
        const result = await categoriesApi.getCategories()
        if (cancelled) return
        setCategories(result)
        // In edit mode, keep the listing's current category only when it is
        // still among the active categories; otherwise fall back to the first.
        if (mode === "edit" && listing && !result.some((category) => category.id === listing.categoryId)) {
          setCategoryId(result[0]?.id ?? "")
        }
      } catch (loadError) {
        if (!cancelled) setCategoriesError(loadError instanceof Error ? loadError.message : "Could not load categories.")
      } finally {
        if (!cancelled) setCategoriesLoading(false)
      }
    }
    void loadCategories()
    return () => {
      cancelled = true
    }
  }, [mode, listing])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")

    const parsedPrice = Number(price)
    if (!Number.isSafeInteger(parsedPrice) || parsedPrice <= 0) {
      setError("Enter a positive whole-number price in BDT.")
      return
    }
    if (!categoryId.trim()) {
      setError("Select a category.")
      return
    }
    if (images.length < 1 || images.length > 6) {
      setError("Add between 1 and 6 product image URLs.")
      return
    }

    const input: ListingInput = {
      title: title.trim(),
      description: description.trim(),
      price: parsedPrice,
      categoryId: categoryId.trim(),
      condition,
      location: location.trim(),
      images,
    }

    setSubmitting(true)
    try {
      if (mode === "create") {
        const result = await sellerApi.createListing(input)
        setCreated(result)
        toast.success("Listing submitted for admin review.")
      } else if (listing) {
        const update: ListingUpdate = input
        const result = await sellerApi.updateListing(listing.id, update)
        toast.success(result.status === "pending" && listing.status !== "pending"
          ? "Changes saved. Your listing is pending review again."
          : "Listing updated.")
        router.push("/dashboard/seller/listings")
        router.refresh()
      }
    } catch (submitError) {
      setError(getMessage(submitError))
    } finally {
      setSubmitting(false)
    }
  }

  if (created) {
    return (
      <section className="mx-auto max-w-2xl rounded-[var(--radius-xl)] border border-[var(--color-success)] bg-[var(--color-success-light)] p-6 text-center sm:p-9">
        <span className="mx-auto inline-flex size-14 items-center justify-center rounded-[var(--radius-full)] bg-[var(--color-surface)] text-[var(--color-success)]">
          <CheckCircle2 className="size-7" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-xl font-bold text-[var(--color-text)]">Listing submitted</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[var(--color-text-secondary)]">
          “{created.title}” is pending admin approval. It won&apos;t appear in the public marketplace until it is approved.
        </p>
        <div className="mt-4 flex justify-center"><ListingStatusBadge status={created.status} /></div>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/dashboard/seller/listings" className="bk-transition inline-flex h-11 items-center justify-center rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-5 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]">Go to my listings</Link>
          <Link href="/dashboard/seller/listings/new" onClick={() => setCreated(null)} className="bk-transition inline-flex h-11 items-center justify-center rounded-[var(--radius-full)] bg-[var(--color-primary)] px-5 text-sm font-semibold text-[var(--color-text-inverse)] hover:bg-[var(--color-primary-hover)]">Add another listing</Link>
        </div>
      </section>
    )
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <form onSubmit={handleSubmit} className="space-y-6 rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-7">
        {error && <SellerError message={error} />}

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <label className={labelClass} htmlFor="listing-title">Product title</label>
            <input id="listing-title" value={title} onChange={(event) => setTitle(event.target.value)} required minLength={3} maxLength={120} placeholder="e.g. Mirrorless camera with kit lens" className={fieldClass} />
            <p className="text-xs text-[var(--color-text-muted)]">3–120 characters</p>
          </div>

          <div className="space-y-2 sm:col-span-2">
            <label className={labelClass} htmlFor="listing-description">Description</label>
            <textarea id="listing-description" value={description} onChange={(event) => setDescription(event.target.value)} required minLength={20} maxLength={5000} rows={6} placeholder="Describe the item honestly, including its features and any signs of use." className="bk-transition min-h-36 w-full resize-y rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-background)] px-3.5 py-3 text-sm leading-relaxed text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-border-focus)]" />
            <p className="text-xs text-[var(--color-text-muted)]">20–5000 characters</p>
          </div>

          <div className="space-y-2">
            <label className={labelClass} htmlFor="listing-price">Price (BDT)</label>
            <div className="relative">
              <span className="absolute top-1/2 left-3.5 -translate-y-1/2 font-semibold text-[var(--color-price)]" aria-hidden="true">৳</span>
              <input id="listing-price" type="number" inputMode="numeric" min={1} step={1} value={price} onChange={(event) => setPrice(event.target.value)} required placeholder="0" className={`${fieldClass} pl-9`} />
            </div>
          </div>

          <div className="space-y-2">
            <label className={labelClass} htmlFor="listing-condition">Condition</label>
            <select id="listing-condition" value={condition} onChange={(event) => setCondition(event.target.value as ListingCondition)} className={fieldClass}>
              {CONDITIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </div>

          <div className="space-y-2 sm:col-span-2">
            <label className={labelClass} htmlFor="listing-category">Category</label>
            <select
              id="listing-category"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              required
              disabled={categoriesLoading || categoriesError !== ""}
              className={fieldClass}
            >
              <option value="" disabled>{categoriesLoading ? "Loading categories…" : "Select a category"}</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
            <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
              {categoriesError || "Choose one of the active categories."}
            </p>
          </div>

          <div className="space-y-2 sm:col-span-2">
            <label className={labelClass} htmlFor="listing-location">Location</label>
            <input id="listing-location" value={location} onChange={(event) => setLocation(event.target.value)} required minLength={2} maxLength={120} placeholder="Area, city" className={fieldClass} />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <label className={labelClass} htmlFor="listing-images">Product image URLs</label>
            <textarea id="listing-images" value={imageText} onChange={(event) => setImageText(event.target.value)} required rows={4} placeholder="https://example.com/product-photo.jpg&#10;Add one HTTP(S) URL per line, up to 6 images." className="bk-transition min-h-28 w-full resize-y rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-background)] px-3.5 py-3 text-sm leading-relaxed text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-border-focus)]" />
            <p className="text-xs text-[var(--color-text-secondary)]">Upload services are not part of the documented backend; provide existing HTTP(S) image URLs (1–6).</p>
          </div>
        </div>

        {mode === "edit" && listing && (
          <div className="rounded-[var(--radius-md)] border border-[var(--color-warning)] bg-[var(--color-warning-light)] p-3.5 text-sm leading-relaxed text-[var(--color-warning)]">
            Current status: <span className="font-semibold capitalize">{listing.status}</span>. Editing a reviewed listing sends it back to pending admin review.
          </div>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-[var(--color-border)] pt-5 sm:flex-row sm:justify-between">
          <Link href="/dashboard/seller/listings" className="bk-transition inline-flex h-11 items-center justify-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-border)] px-5 text-sm font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)]">
            <ArrowLeft className="size-4" aria-hidden="true" /> Cancel
          </Link>
          <button type="submit" disabled={submitting} className="bk-transition inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-primary)] px-6 text-sm font-semibold text-[var(--color-text-inverse)] shadow-[var(--shadow-primary)] hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60">
            {submitting ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : mode === "create" ? <ImagePlus className="size-4" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
            {submitting ? "Saving…" : mode === "create" ? "Submit for review" : "Save changes"}
          </button>
        </div>
      </form>

      <aside className="h-fit rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)]">
        <h2 className="text-base font-bold text-[var(--color-text)]">Image preview</h2>
        <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-secondary)]">The first image URL will be used as the listing thumbnail.</p>
        <div className="relative mt-4 aspect-[4/3] overflow-hidden rounded-[var(--radius-lg)] bg-[var(--color-secondary)]">
          {imagePreview ? (
            <Image src={imagePreview} alt="Product preview" fill sizes="(min-width: 1280px) 300px, 100vw" unoptimized className="object-cover" />
          ) : (
            <div className="grid size-full place-items-center text-[var(--color-text-muted)]"><ImagePlus className="size-8" aria-hidden="true" /></div>
          )}
        </div>
        <div className="mt-4 flex items-start gap-2 rounded-[var(--radius-md)] bg-[var(--color-primary-light)] p-3 text-xs leading-relaxed text-[var(--color-primary)]">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          Every new listing begins as pending and requires admin approval before it becomes public.
        </div>
      </aside>
    </div>
  )
}
