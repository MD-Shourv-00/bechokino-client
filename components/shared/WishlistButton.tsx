"use client"

import { useState } from "react"
import { Heart } from "lucide-react"
import toast from "react-hot-toast"
import { cn } from "@/lib/utils"

interface WishlistButtonProps {
  listingTitle: string
  className?: string
}

/**
 * Client-side wishlist toggle for the dummy-data phase.
 * Replace the local state with the authenticated wishlist API call later.
 */
export default function WishlistButton({ listingTitle, className }: WishlistButtonProps) {
  const [saved, setSaved] = useState(false)

  const handleToggle = () => {
    const next = !saved
    setSaved(next)
    if (next) {
      toast.success(`Saved "${listingTitle}" to your wishlist`)
    } else {
      toast("Removed from your wishlist")
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${listingTitle} from wishlist` : `Save ${listingTitle} to wishlist`}
      title={saved ? "Remove from wishlist" : "Save to wishlist"}
      className={cn(
        "bk-transition inline-flex size-9 cursor-pointer items-center justify-center rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)]",
        saved ? "text-[var(--color-accent)]" : "text-[var(--color-text-secondary)]",
        className
      )}
    >
      <Heart className="size-[18px]" fill={saved ? "currentColor" : "none"} aria-hidden="true" />
    </button>
  )
}
