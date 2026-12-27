import Image from "next/image"
import Link from "next/link"
import { MapPin, Star } from "lucide-react"
import WishlistButton from "@/components/shared/WishlistButton"
import { cn, formatBdt } from "@/lib/utils"
import type { ListingCondition, MarketplaceListing } from "@/types/marketplace"

const CONDITION_LABELS: Record<ListingCondition, string> = {
  new: "New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
}

const CONDITION_STYLES: Record<ListingCondition, string> = {
  new: "bg-[var(--color-primary-light)] text-[var(--color-primary)]",
  "like-new": "bg-[var(--color-success-light)] text-[var(--color-success)]",
  used: "bg-[var(--color-info-light)] text-[var(--color-info)]",
  refurbished: "bg-[var(--color-warning-light)] text-[var(--color-warning)]",
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)]"

interface ProductCardProps {
  listing: MarketplaceListing
  priority?: boolean
}

export default function ProductCard({ listing, priority = false }: ProductCardProps) {
  const detailHref = `/listings/${listing.id}`

  return (
    <article className="bk-transition group flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)] hover:-translate-y-0.5 hover:border-[var(--color-border-strong)] hover:shadow-[var(--shadow-md)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-[var(--color-secondary)]">
        <Link href={detailHref} aria-label={`View details for ${listing.title}`} className={cn("block h-full w-full", focusRing)}>
          <Image
            src={listing.image}
            alt={listing.imageAlt}
            fill
            priority={priority}
            sizes="(min-width: 1280px) 300px, (min-width: 768px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="bk-transition object-cover group-hover:scale-[1.03]"
          />
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
          {listing.isFeatured && (
            <span className="inline-flex items-center gap-1 rounded-[var(--radius-full)] bg-[var(--color-featured-light)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-warning)] shadow-[var(--shadow-sm)]">
              <Star className="size-3 fill-current text-[var(--color-featured)]" aria-hidden="true" />
              Featured
            </span>
          )}
        </div>

        <div className="absolute right-3 top-3">
          <WishlistButton listingTitle={listing.title} />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="truncate text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            {listing.category}
          </span>
          <span
            className={cn(
              "shrink-0 rounded-[var(--radius-full)] px-2.5 py-0.5 text-[11px] font-semibold",
              CONDITION_STYLES[listing.condition]
            )}
          >
            {CONDITION_LABELS[listing.condition]}
          </span>
        </div>

        <h3 className="line-clamp-2 text-base font-semibold leading-snug text-[var(--color-text)]">
          <Link href={detailHref} className={cn("bk-transition rounded-[var(--radius-sm)] hover:text-[var(--color-primary)]", focusRing)}>
            {listing.title}
          </Link>
        </h3>

        <p className="mt-2 text-xl font-bold tracking-tight text-[var(--color-price)] [font-family:var(--font-heading)]">
          {formatBdt(listing.price)}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-text-secondary)]">
          <span className="inline-flex min-w-0 items-center gap-1">
            <MapPin className="size-3.5 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
            <span className="truncate">{listing.location}</span>
          </span>
          <span className="shrink-0 text-[var(--color-text-muted)]">{listing.postedAt}</span>
        </div>
      </div>
    </article>
  )
}
