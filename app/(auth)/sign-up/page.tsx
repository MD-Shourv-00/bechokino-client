"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import toast from "react-hot-toast"
import {
  BadgeCheck,
  ChevronDown,
  ImageUp,
  Loader2,
  Mail,
  PackageCheck,
  Store,
  User,
  UserPlus,
  UsersRound,
} from "lucide-react"
import AuthField from "@/components/auth/AuthField"
import AuthShell, { type AuthHighlight } from "@/components/auth/AuthShell"
import AuthSwitchLink from "@/components/auth/AuthSwitchLink"
import FormError from "@/components/auth/FormError"
import PasswordField from "@/components/auth/PasswordField"
import { signUp } from "@/lib/auth-client"
import { getSafeRedirectPath } from "@/lib/currentUserSession/redirects"
import { cn } from "@/lib/utils"

interface ImgBbUploadResponse {
  success: boolean
  data?: {
    url?: string
  }
}

const STRONG_PASSWORD =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{6,}$/

const PANEL_HIGHLIGHTS: AuthHighlight[] = [
  { icon: BadgeCheck, label: "Verified sellers" },
  { icon: PackageCheck, label: "Moderated listings" },
  { icon: Store, label: "Buyer & seller accounts" },
]

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-surface)]"

export default function SignUpPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [fileName, setFileName] = useState("")
  const router = useRouter()

  const handleSignUp = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")
    setLoading(true)

    try {
      const formData = new FormData(event.currentTarget)

      const name = String(formData.get("name") ?? "").trim()
      const email = String(formData.get("email") ?? "").trim()
      const password = String(formData.get("password") ?? "")
      const role = formData.get("role") === "seller" ? "seller" : "buyer"
      const image = formData.get("image")

      if (!name) {
        throw new Error("Please enter your full name.")
      }

      if (!STRONG_PASSWORD.test(password)) {
        throw new Error(
          "Password must contain uppercase, lowercase, number and special character (minimum 6 characters)."
        )
      }

      if (!(image instanceof File) || image.size === 0) {
        throw new Error("Please upload your profile image.")
      }

      if (!image.type.startsWith("image/")) {
        throw new Error("Please upload a valid image.")
      }

      if (image.size > 5 * 1024 * 1024) {
        throw new Error("Image size must be less than 5MB.")
      }

      // Upload the profile image to ImgBB.
      const imageFormData = new FormData()
      imageFormData.append("image", image)

      const imageResponse = await fetch(
        `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_API_KEY}`,
        {
          method: "POST",
          body: imageFormData,
        }
      )

      const imageResult = (await imageResponse.json()) as ImgBbUploadResponse

      if (!imageResponse.ok || !imageResult.success || !imageResult.data?.url) {
        throw new Error("Image upload failed. Please try again.")
      }

      // Sign up with Better Auth (auth configuration is handled separately).
      const result = await signUp.email({
        name,
        email,
        password,
        image: imageResult.data.url,
        role,
      })

      if (result.error) {
        throw new Error(
          result.error.message || "Could not create your account."
        )
      }

      toast.success("Account created successfully!")
      const redirectPath = getSafeRedirectPath(
        new URLSearchParams(window.location.search).get("redirect"),
      )
      router.push(redirectPath ?? "/")
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."

      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      imageSrc="/assets/reg-side-img.png"
      imageAlt="Illustration of a person setting up a profile on a laptop"
      maxWidthClassName="max-w-lg"
    >
      <div>
        <p className="[font-family:var(--font-mono)] text-xs font-semibold tracking-[0.18em] text-[var(--color-primary)] uppercase">
          Create your account
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
          Join BechoKino
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)]">
          Create your account and discover quality pre-owned products around
          you.
        </p>
      </div>

      <form onSubmit={handleSignUp} className="mt-6 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <AuthField
            id="name"
            name="name"
            type="text"
            label="Full name"
            placeholder="Enter your full name"
            icon={<User />}
            required
            autoComplete="name"
          />

          <AuthField
            id="email"
            name="email"
            type="email"
            label="Email address"
            placeholder="you@example.com"
            icon={<Mail />}
            required
            autoComplete="email"
          />
        </div>

        <PasswordField
          id="password"
          name="password"
          label="Password"
          placeholder="Create a strong password"
          autoComplete="new-password"
          minLength={6}
          required
          hint="Minimum 6 characters with uppercase, lowercase, number and special character."
        />

        <div className="space-y-1.5">
          <label
            htmlFor="role"
            className="block text-sm font-medium text-[var(--color-text)]"
          >
            Account type
          </label>
          <div className="relative">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[var(--color-text-muted)]"
            >
              <UsersRound className="size-[18px]" />
            </span>
            <select
              id="role"
              name="role"
              required
              defaultValue="buyer"
              className="bk-transition h-12 w-full cursor-pointer appearance-none rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-background)] pr-10 pl-11 text-sm text-[var(--color-text)] hover:border-[var(--color-border-focus)] focus:border-[var(--color-border-focus)] focus:ring-2 focus:ring-[var(--color-border-focus)] focus:ring-offset-1 focus:ring-offset-[var(--color-surface)] focus:outline-none"
            >
              <option value="buyer">Buyer — I want to buy</option>
              <option value="seller">Seller — I want to sell</option>
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-[var(--color-text-muted)]"
            />
          </div>
          <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
            Seller accounts can apply to list products after admin review.
          </p>
        </div>

        <div className="space-y-1.5">
          <span className="block text-sm font-medium text-[var(--color-text)]">
            Profile image
          </span>
          <div>
            <input
              id="image"
              name="image"
              type="file"
              accept="image/*"
              required
              onChange={(event) =>
                setFileName(event.target.files?.[0]?.name ?? "")
              }
              className="peer sr-only"
            />
            <label
              htmlFor="image"
              className="bk-transition flex h-12 cursor-pointer items-center gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-background)] px-3.5 text-sm text-[var(--color-text-secondary)] peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--color-border-focus)] peer-focus-visible:ring-offset-1 peer-focus-visible:ring-offset-[var(--color-surface)] hover:border-[var(--color-border-focus)]"
            >
              <ImageUp
                aria-hidden="true"
                className="size-[18px] shrink-0 text-[var(--color-text-muted)]"
              />
              <span
                className={cn(
                  "min-w-0 flex-1 truncate",
                  fileName && "text-[var(--color-text)]"
                )}
              >
                {fileName || "Choose a profile image"}
              </span>
              <span className="shrink-0 rounded-[var(--radius-full)] bg-[var(--color-primary-light)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                Browse
              </span>
            </label>
          </div>
          <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
            JPG, PNG or WEBP. Maximum size 5MB.
          </p>
        </div>

        {error && <FormError message={error} />}

        <button
          type="submit"
          disabled={loading}
          className={cn(
            "bk-transition inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-5 text-sm font-semibold text-[var(--color-text-inverse)] shadow-[var(--shadow-primary)] hover:bg-[var(--color-primary-hover)] active:bg-[var(--color-primary-active)] disabled:cursor-not-allowed disabled:opacity-60",
            focusRing
          )}
        >
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Creating account...
            </>
          ) : (
            <>
              <UserPlus className="size-4" aria-hidden="true" />
              Create Account
            </>
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[var(--color-text-secondary)]">
        Already have an account?{" "}
        <AuthSwitchLink
          href="/login"
          className={cn(
            "rounded-[var(--radius-sm)] font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)] hover:underline",
            focusRing
          )}
        >
          Sign in
        </AuthSwitchLink>
      </p>
    </AuthShell>
  )
}
