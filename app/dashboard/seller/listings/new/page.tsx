import ListingForm from "@/components/seller/ListingForm"

export default function NewSellerListingPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)] [font-family:var(--font-mono)]">Grow your shop</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">Add a new listing</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--color-text-secondary)]">
          Share accurate details and clear photos. Your listing will stay pending until an admin reviews it.
        </p>
      </div>
      <ListingForm mode="create" />
    </div>
  )
}
