"use client"

import Image from "next/image"
import { motion } from "framer-motion"
import { BadgeCheck, LockKeyhole, MapPin, ShieldCheck, Sparkles, Star } from "lucide-react"
import { formatBdt } from "@/lib/utils"
import type { ListingCondition, MarketplaceListing } from "@/types/marketplace"

const CONDITION_LABELS: Record<ListingCondition, string> = {
  new: "New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
}

export default function HeroVisual({ listing }: { listing: MarketplaceListing }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="relative mx-auto w-full max-w-lg lg:max-w-none"
    >
      <div className="relative overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-primary-light)] p-4 shadow-[var(--shadow-md)] sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-14 -top-14 size-44 rounded-full bg-[var(--color-secondary)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -left-12 size-48 rounded-full bg-[var(--color-primary-soft)]"
        />

        <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-full)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--color-primary)] shadow-[var(--shadow-sm)]">
              <Sparkles className="size-3.5" aria-hidden="true" />
              Featured near you
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-text)]">
              <BadgeCheck className="size-4 text-[var(--color-primary)]" aria-hidden="true" />
              Verified seller
            </span>
          </div>

          <div className="mt-4 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-lg)]">
            <div className="relative aspect-[16/9] overflow-hidden bg-[var(--color-secondary)]">
              <Image
                src={listing.image}
                alt={listing.imageAlt}
                fill
                priority
                sizes="(min-width: 1024px) 520px, (min-width: 640px) 512px, 90vw"
                className="object-cover"
              />
              {listing.isFeatured && (
                <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-[var(--radius-full)] bg-[var(--color-featured-light)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-warning)] shadow-[var(--shadow-sm)]">
                  <Star className="size-3 fill-current text-[var(--color-featured)]" aria-hidden="true" />
                  Featured
                </span>
              )}
            </div>

            <div className="p-4 sm:p-5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                {listing.category}
              </p>
              <h2 className="mt-1 line-clamp-1 text-lg font-bold text-[var(--color-text)]">
                {listing.title}
              </h2>

              <div className="mt-2 flex items-center justify-between gap-3">
                <p className="text-2xl font-bold tracking-tight text-[var(--color-price)]">
                  {formatBdt(listing.price)}
                </p>
                <span className="shrink-0 rounded-[var(--radius-full)] bg-[var(--color-success-light)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-success)]">
                  {CONDITION_LABELS[listing.condition]}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3 border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-text-secondary)]">
                <span className="inline-flex min-w-0 items-center gap-1">
                  <MapPin className="size-3.5 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                  <span className="truncate">{listing.location}</span>
                </span>
                <span className="shrink-0 text-[var(--color-text-muted)]">{listing.postedAt}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="flex min-w-0 items-center gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-3 shadow-[var(--shadow-sm)]">
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-full)] bg-[var(--color-success-light)] text-[var(--color-success)]">
                <ShieldCheck className="size-[18px]" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[var(--color-text)]">Secure payments</p>
                <p className="truncate text-[11px] text-[var(--color-text-secondary)]">Protected checkout</p>
              </div>
            </div>

            <div className="flex min-w-0 items-center gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-3 shadow-[var(--shadow-sm)]">
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-full)] bg-[var(--color-primary-light)] text-[var(--color-primary)]">
                <LockKeyhole className="size-[18px]" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[var(--color-text)]">Moderated listings</p>
                <p className="truncate text-[11px] text-[var(--color-text-secondary)]">Reviewed by admin</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
