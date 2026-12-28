"use client"

import { useCallback, useEffect, useState, type FormEvent } from "react"
import { FolderTree, LoaderCircle, Pencil, Plus, RotateCw, Trash2 } from "lucide-react"
import toast from "react-hot-toast"
import { ApiClientError } from "@/lib/api/client"
import { adminApi } from "@/lib/api/admin"
import type {
  AdminCategory,
  AdminCategoryInput,
  AdminCategoryUpdate,
  PageMeta,
} from "@/types/admin-dashboard"
import { SellerEmpty, SellerError, SellerLoading } from "@/components/seller/SellerUi"
import {
  AdminModal,
  AdminPageIntro,
  AdminPagination,
  AdminSearchField,
  AdminSelectField,
  AdminToolbar,
  ConfirmDialog,
  adminFieldClass,
  formatAdminDateTime,
} from "@/components/admin/AdminUi"

function getMessage(error: unknown, fallback = "Could not load categories."): string {
  return error instanceof ApiClientError ? error.message : fallback
}

const ACTIVE_OPTIONS = [
  { value: "all", label: "All categories" },
  { value: "true", label: "Active only" },
  { value: "false", label: "Inactive only" },
]

interface CategoryFormState {
  name: string
  slug: string
  description: string
  image: string
  isActive: boolean
}

const EMPTY_FORM: CategoryFormState = {
  name: "",
  slug: "",
  description: "",
  image: "",
  isActive: true,
}

function formFromCategory(category: AdminCategory): CategoryFormState {
  return {
    name: category.name,
    slug: category.slug,
    description: category.description,
    image: category.image,
    isActive: category.isActive,
  }
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<AdminCategory[]>([])
  const [meta, setMeta] = useState<PageMeta | undefined>()
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState("")
  const [search, setSearch] = useState("")
  const [isActive, setIsActive] = useState("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<AdminCategory | null>(null)
  const [form, setForm] = useState<CategoryFormState>(EMPTY_FORM)
  const [formError, setFormError] = useState("")
  const [saving, setSaving] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<AdminCategory | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 400)
    return () => clearTimeout(timer)
  }, [searchInput])

  const loadCategories = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const result = await adminApi.getCategories({
        page,
        limit: 10,
        search: search || undefined,
        isActive: isActive === "all" ? undefined : isActive,
      })
      setCategories(result.items)
      setMeta(result.meta)
    } catch (loadError) {
      setError(getMessage(loadError))
    } finally {
      setLoading(false)
    }
  }, [page, search, isActive])

  useEffect(() => {
    void loadCategories()
  }, [loadCategories])

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setFormError("")
    setFormOpen(true)
  }

  const openEdit = (category: AdminCategory) => {
    setEditing(category)
    setForm(formFromCategory(category))
    setFormError("")
    setFormOpen(true)
  }

  const closeForm = () => {
    if (saving) return
    setFormOpen(false)
  }

  const submitForm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError("")

    const name = form.name.trim()
    const slug = form.slug.trim().toLowerCase()
    const description = form.description.trim()
    const image = form.image.trim()

    if (name.length < 2 || name.length > 80) {
      setFormError("Category name must be between 2 and 80 characters.")
      return
    }
    if (slug) {
      if (slug.length < 2 || slug.length > 80 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
        setFormError(
          "Slug must be 2–80 characters of lowercase letters, numbers and single hyphens.",
        )
        return
      }
    }
    if (description.length > 1000) {
      setFormError("Description must be 1000 characters or fewer.")
      return
    }
    if (image) {
      try {
        const parsed = new URL(image)
        if (parsed.protocol !== "https:" && parsed.protocol !== "http:") throw new Error("protocol")
      } catch {
        setFormError("Image must be a valid HTTP(S) URL or left empty.")
        return
      }
    }

    setSaving(true)
    try {
      if (editing) {
        const update: AdminCategoryUpdate = {}
        if (name !== editing.name) update.name = name
        if (slug && slug !== editing.slug) update.slug = slug
        if (description !== editing.description) update.description = description
        if (image !== editing.image) update.image = image
        if (form.isActive !== editing.isActive) update.isActive = form.isActive
        if (Object.keys(update).length === 0) {
          toast("Nothing to save — the category is already up to date.")
          setSaving(false)
          return
        }
        await adminApi.updateCategory(editing.id, update)
        toast.success("Category updated.")
      } else {
        const input: AdminCategoryInput = {
          name,
          description,
          image,
          isActive: form.isActive,
        }
        if (slug) input.slug = slug
        await adminApi.createCategory(input)
        toast.success("Category created.")
      }
      setFormOpen(false)
      await loadCategories()
    } catch (submitError) {
      const message = getMessage(submitError, "The category could not be saved.")
      setFormError(message)
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await adminApi.deleteCategory(deleteTarget.id)
      toast.success("Category deleted.")
      setDeleteTarget(null)
      await loadCategories()
    } catch (deleteError) {
      const message = getMessage(deleteError, "The category could not be deleted.")
      toast.error(message)
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageIntro
        eyebrow="Catalog structure"
        title="Manage Categories"
        description="Create, edit and remove listing categories. A category can only be deleted when no active listing depends on it."
        actions={
          <>
            <button
              type="button"
              onClick={() => void loadCategories()}
              className="bk-transition inline-flex h-10 cursor-pointer items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
            >
              <RotateCw className="size-4" aria-hidden="true" /> Refresh
            </button>
            <button
              type="button"
              onClick={openCreate}
              className="bk-transition inline-flex h-10 cursor-pointer items-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-primary)] px-4 text-sm font-semibold text-[var(--color-text-inverse)] hover:bg-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
            >
              <Plus className="size-4" aria-hidden="true" /> Add category
            </button>
          </>
        }
      />

      <AdminToolbar>
        <AdminSearchField
          value={searchInput}
          onChange={setSearchInput}
          placeholder="Category name or slug"
          label="Search categories"
        />
        <AdminSelectField
          label="Visibility"
          value={isActive}
          onChange={(value) => {
            setIsActive(value)
            setPage(1)
          }}
          options={ACTIVE_OPTIONS}
        />
      </AdminToolbar>

      {error && <SellerError message={error} onRetry={() => void loadCategories()} />}

      {loading ? (
        <SellerLoading label="Loading categories…" />
      ) : categories.length === 0 ? (
        <SellerEmpty
          title="No categories found"
          description="Create your first category or adjust the search and visibility filters."
        />
      ) : (
        <>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {categories.map((category) => (
              <article
                key={category.id}
                className="flex flex-col rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-primary-light)] text-[var(--color-primary)]">
                      {category.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={category.image} alt="" className="size-full object-cover" loading="lazy" />
                      ) : (
                        <FolderTree className="size-5" aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-[var(--color-text)]">
                        {category.name}
                      </h3>
                      <p className="truncate text-xs text-[var(--color-text-secondary)] [font-family:var(--font-mono)]">
                        /{category.slug}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-[var(--radius-full)] px-2.5 py-1 text-xs font-semibold ${
                      category.isActive
                        ? "bg-[var(--color-success-light)] text-[var(--color-success)]"
                        : "bg-[var(--color-secondary)] text-[var(--color-text-secondary)]"
                    }`}
                  >
                    {category.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <p className="mt-3 line-clamp-2 min-h-10 text-sm text-[var(--color-text-secondary)]">
                  {category.description || "No description provided."}
                </p>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-text-secondary)]">
                  <span>{category.listingCount.toLocaleString("en-BD")} listings</span>
                  <span>Updated {formatAdminDateTime(category.updatedAt)}</span>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(category)}
                    className="bk-transition inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[var(--radius-full)] border border-[var(--color-border)] px-3.5 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
                  >
                    <Pencil className="size-3.5" aria-hidden="true" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(category)}
                    className="bk-transition inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[var(--radius-full)] border border-[var(--color-border)] px-3.5 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-error)] hover:text-[var(--color-error)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" /> Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
          <AdminPagination page={page} meta={meta} onPageChange={setPage} noun="categories" />
        </>
      )}

      <AdminModal
        open={formOpen}
        onClose={closeForm}
        title={editing ? "Edit category" : "Add category"}
        description={
          editing
            ? `Update "${editing.name}". Only changed fields are sent.`
            : "Create a new listing category. Slug is derived from the name when left empty."
        }
        size="md"
      >
        <form onSubmit={(event) => void submitForm(event)} className="space-y-4">
          {formError && (
            <div
              role="alert"
              className="rounded-[var(--radius-md)] border border-[var(--color-error)] bg-[var(--color-error-light)] p-3 text-sm text-[var(--color-error)]"
            >
              {formError}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[var(--color-text-secondary)]">
                Name <span className="text-[var(--color-error)]">*</span>
              </span>
              <input
                type="text"
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                minLength={2}
                maxLength={80}
                required
                placeholder="e.g. Mobile Phones"
                className={adminFieldClass}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[var(--color-text-secondary)]">
                Slug {editing ? "" : "(optional)"}
              </span>
              <input
                type="text"
                value={form.slug}
                onChange={(event) => setForm((current) => ({ ...current, slug: event.target.value }))}
                maxLength={80}
                placeholder="mobile-phones"
                className={`${adminFieldClass} [font-family:var(--font-mono)]`}
              />
              <span className="mt-1 block text-[11px] text-[var(--color-text-muted)]">
                Lowercase letters, numbers and single hyphens.
              </span>
            </label>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-[var(--color-text-secondary)]">
              Description
            </span>
            <textarea
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({ ...current, description: event.target.value }))
              }
              rows={3}
              maxLength={1000}
              placeholder="Short description shown to buyers."
              className={`${adminFieldClass} h-auto py-2`}
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-[var(--color-text-secondary)]">
              Image URL
            </span>
            <input
              type="url"
              value={form.image}
              onChange={(event) => setForm((current) => ({ ...current, image: event.target.value }))}
              placeholder="https://example.com/category.jpg"
              className={adminFieldClass}
            />
            <span className="mt-1 block text-[11px] text-[var(--color-text-muted)]">
              Optional HTTP(S) image URL.
            </span>
          </label>

          <label className="flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-background)] p-3">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(event) =>
                setForm((current) => ({ ...current, isActive: event.target.checked }))
              }
              className="size-4 accent-[var(--color-primary)]"
            />
            <span className="text-sm text-[var(--color-text)]">
              Active — visible for new listings
            </span>
          </label>

          <div className="flex flex-col-reverse gap-2 border-t border-[var(--color-border)] pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={saving}
              onClick={closeForm}
              className="bk-transition inline-flex h-10 cursor-pointer items-center justify-center rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bk-transition inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-full)] bg-[var(--color-primary)] px-4 text-sm font-semibold text-[var(--color-text-inverse)] hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)]"
            >
              {saving && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
              {editing ? "Save changes" : "Create category"}
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={deleteTarget !== null}
        busy={deleting}
        tone="danger"
        title="Delete this category?"
        message={
          deleteTarget
            ? `"${deleteTarget.name}" will be permanently deleted. The backend will refuse if ${deleteTarget.listingCount.toLocaleString("en-BD")} non-deleted listing(s) still depend on it.`
            : ""
        }
        confirmLabel="Delete category"
        onCancel={() => {
          if (!deleting) setDeleteTarget(null)
        }}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  )
}
