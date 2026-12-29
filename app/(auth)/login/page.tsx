"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import toast from "react-hot-toast"
import {
  Heart,
  KeyRound,
  Loader2,
  LockKeyhole,
  LogIn,
  Mail,
  ShieldCheck,
} from "lucide-react"
import AuthField from "@/components/auth/AuthField"
import AuthShell, { type AuthHighlight } from "@/components/auth/AuthShell"
import AuthSwitchLink from "@/components/auth/AuthSwitchLink"
import FormError from "@/components/auth/FormError"
import PasswordField from "@/components/auth/PasswordField"
import { signIn } from "@/lib/auth-client"
import { getSafeRedirectPath } from "@/lib/currentUserSession/redirects"
import { cn } from "@/lib/utils"

/** Demo accounts shown on the login screen so testers don't have to remember them. */
const TEST_ACCOUNTS = [
  { role: "Admin", email: "admin@gmail.com", password: "1q2w3e4r5t@Rabbi" },
]

const STRONG_PASSWORD =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{6,}$/

const PANEL_HIGHLIGHTS: AuthHighlight[] = [
  { icon: ShieldCheck, label: "Verified sellers" },
  { icon: LockKeyhole, label: "Secure payments" },
  { icon: Heart, label: "Save favourites" },
]

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-surface)]"

export default function SignInPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const router = useRouter()

  const handleSignIn = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")
    setLoading(true)

    try {
      if (!STRONG_PASSWORD.test(password)) {
        throw new Error(
          "Please enter a valid password (minimum 6 characters with uppercase, lowercase, number and special character)."
        )
      }

      // Sign in with Better Auth (auth configuration is handled separately).
      const result = await signIn.email({
        email: email.trim(),
        password,
      })

      if (result.error) {
        throw new Error(result.error.message || "Invalid email or password.")
      }

      toast.success("Logged in successfully!")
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
      imageSrc="/assets/login-side-img.png"
      imageAlt="Illustration of a person unlocking a secure account"
      panelEyebrow="Welcome back"
      panelTitle="Your next great find is waiting."
      panelDescription="Sign in to save favourites, manage your listings and check out securely on BechoKino."
      highlights={PANEL_HIGHLIGHTS}
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-primary)] [font-family:var(--font-mono)]">
          Log in to BechoKino
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
          Welcome back!
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)]">
          Sign in to your BechoKino account and pick up where you left off.
        </p>
      </div>

      <form onSubmit={handleSignIn} className="mt-6 space-y-5">
        <AuthField
          id="email"
          name="email"
          type="email"
          label="Email address"
          placeholder="you@example.com"
          icon={<Mail />}
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />

        <PasswordField
          id="password"
          name="password"
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          minLength={6}
          required
          hint="Minimum 6 characters with uppercase, lowercase, number and special character."
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />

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
              Signing in...
            </>
          ) : (
            <>
              <LogIn className="size-4" aria-hidden="true" />
              Sign In
            </>
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[var(--color-text-secondary)]">
        Don&apos;t have an account?{" "}
        <AuthSwitchLink
          href="/sign-up"
          className={cn(
            "rounded-[var(--radius-sm)] font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)] hover:underline",
            focusRing
          )}
        >
          Create account
        </AuthSwitchLink>
      </p>

      {TEST_ACCOUNTS.length > 0 && (
        <div className="mt-6 rounded-[var(--radius-lg)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-secondary)] p-4">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)] [font-family:var(--font-mono)]">
            <KeyRound className="size-3.5 text-[var(--color-primary)]" aria-hidden="true" />
            Test credentials
          </p>

          <div className="mt-3 space-y-2">
            {TEST_ACCOUNTS.map((account) => (
              <div
                key={account.email}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-3"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--color-primary)]">
                    {account.role}
                  </p>
                  <p className="truncate text-xs text-[var(--color-text)] [font-family:var(--font-mono)]">
                    {account.email}
                  </p>
                  <p className="truncate text-xs text-[var(--color-text-muted)] [font-family:var(--font-mono)]">
                    {account.password}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setEmail(account.email)
                    setPassword(account.password)
                    setError("")
                  }}
                  className={cn(
                    "bk-transition inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-full)] border border-[var(--color-primary)] bg-[var(--color-primary-light)] px-4 text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-[var(--color-text-inverse)]",
                    focusRing
                  )}
                >
                  Use
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </AuthShell>
  )
}
