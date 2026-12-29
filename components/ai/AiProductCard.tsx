import Image from "next/image"
import Link from "next/link"
import { ImageIcon, MapPin } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  CONDITION_LABELS,
  CONDITION_STYLES,
} from "@/components/listings/listingUi"
import type { AiProductRecommendation } from "@/lib/api/ai"
import { cn, formatBdt } from "@/lib/utils"

function isDisplayableImageUrl(value: string): boolean {
  return /^https:\/\/\S+$/i.test(value) || /^\/(?!\/)\S*$/.test(value)
}

export default function AiProductCard({
  product,
}: {
  product: AiProductRecommendation
}) {
  const imageUrl = isDisplayableImageUrl(product.image) ? product.image : ""
  const detailHref = `/listings/${encodeURIComponent(product.id)}`

  return (
    <article className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-2.5 shadow-[var(--shadow-sm)]">
      <div className="flex gap-3">
        <div className="relative size-20 shrink-0 overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-secondary)]">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={`${product.title} product image`}
              fill
              sizes="80px"
              className="object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex h-full w-full items-center justify-center text-[var(--color-text-muted)]"
            >
              <ImageIcon className="size-6" />
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h4 className="line-clamp-2 text-sm font-semibold leading-snug text-[var(--color-text)]">
            {product.title}
          </h4>
          <p className="mt-1 text-base font-bold tracking-tight text-[var(--color-price)] [font-family:var(--font-heading)]">
            {formatBdt(product.price)}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span
              className={cn(
                "shrink-0 rounded-[var(--radius-full)] px-2 py-0.5 text-[10px] font-semibold",
                CONDITION_STYLES[product.condition],
              )}
            >
              {CONDITION_LABELS[product.condition]}
            </span>
            <span className="inline-flex min-w-0 items-center gap-1 text-[11px] text-[var(--color-text-secondary)]">
              <MapPin
                className="size-3 shrink-0 text-[var(--color-primary)]"
                aria-hidden="true"
              />
              <span className="truncate">{product.location}</span>
            </span>
          </div>
        </div>
      </div>

      <Button
        asChild
        className="mt-2.5 h-9 w-full bg-[var(--color-primary)] text-xs font-semibold text-[var(--color-text-inverse)] hover:bg-[var(--color-primary-hover)]"
      >
        <Link href={detailHref}>View Details</Link>
      </Button>
    </article>
  )
}
