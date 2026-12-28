"use client"

import { useState } from "react"
import Image from "next/image"
import { ImageOff } from "lucide-react"
import { focusRing } from "@/components/listings/listingUi"
import { cn } from "@/lib/utils"

interface ListingGalleryProps {
  images: string[]
  title: string
}

export default function ListingGallery({ images, title }: ListingGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const safeIndex = Math.min(activeIndex, Math.max(images.length - 1, 0))
  const activeImage = images[safeIndex]

  return (
    <div className="min-w-0">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-secondary)] shadow-[var(--shadow-sm)]">
        {activeImage ? (
          <Image
            src={activeImage}
            alt={`${title} — image ${safeIndex + 1} of ${images.length}`}
            fill
            priority
            sizes="(min-width: 1024px) 640px, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[var(--color-text-muted)]">
            <ImageOff className="size-9" aria-hidden="true" />
            <span className="text-sm">No images available for this listing</span>
          </div>
        )}

        {images.length > 1 && (
          <span className="absolute bottom-3 right-3 rounded-[var(--radius-full)] bg-[var(--color-overlay)] px-3 py-1 text-xs font-semibold text-[var(--color-text-inverse)]">
            {safeIndex + 1} / {images.length}
          </span>
        )}
      </div>

      {images.length > 1 && (
        <ul
          aria-label={`${title} image gallery`}
          className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5 lg:grid-cols-6"
        >
          {images.map((image, index) => {
            const selected = index === safeIndex
            return (
              <li key={`${image}-${index}`}>
                <button
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Show image ${index + 1} of ${images.length}`}
                  aria-current={selected ? "true" : undefined}
                  className={cn(
                    "bk-transition relative block aspect-square w-full cursor-pointer overflow-hidden rounded-[var(--radius-md)] border-2 bg-[var(--color-secondary)]",
                    selected
                      ? "border-[var(--color-primary)] shadow-[var(--shadow-primary)]"
                      : "border-transparent opacity-75 hover:border-[var(--color-border-strong)] hover:opacity-100",
                    focusRing,
                  )}
                >
                  <Image
                    src={image}
                    alt=""
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
