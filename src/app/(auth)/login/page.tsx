"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { authClient, signIn } from "@/lib/auth-client";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

type LoginRoleOption = "INSTITUTE_ADMIN" | "STAFF" | "SUPER_ADMIN";

function normalizeClientRole(raw?: string | null): LoginRoleOption {
  const upper = (raw ?? "STAFF").toUpperCase();
  if (upper === "SUPER_ADMIN") return "SUPER_ADMIN";
  if (upper === "ADMIN" || upper === "INSTITUTE_ADMIN") return "INSTITUTE_ADMIN";
  return "STAFF";
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect");

  const [portalRole, setPortalRole] = useState<LoginRoleOption>("INSTITUTE_ADMIN");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage(null);
    setSubmitting(true);

    try {
      const result = await signIn.email({
        email: email.trim(),
        password,
      });

      if (result.error) {
        setErrorMessage(result.error.message ?? "Invalid email or password.");
        setSubmitting(false);
        return;
      }

      const sessionRes = await authClient.getSession();
      const userRole = normalizeClientRole(
        (sessionRes.data?.user as { role?: string } | undefined)?.role
      );

      if (userRole !== portalRole) {
        await authClient.signOut();
        setErrorMessage(
          `This login belongs to ${userRole.replace("_", " ")}. Switch the role tab above and try again.`
        );
        setSubmitting(false);
        return;
      }

      if (redirectTarget && redirectTarget.startsWith("/")) {
        router.push(redirectTarget);
      } else if (userRole === "SUPER_ADMIN") {
        router.push("/super-admin");
      } else if (userRole === "INSTITUTE_ADMIN") {
        router.push("/dashboard");
      } else {
        router.push("/user");
      }
      router.refresh();
    } catch {
      setErrorMessage("Unable to reach authentication service. Try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-between">
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-paper)] px-4 sm:px-6">
        <div className="container flex items-center justify-between min-h-[64px]">
          <Link href="/" className="flex items-center gap-2.5 no-underline">
            <span className="w-8 h-8 rounded-[9px] bg-[var(--color-accent)] text-[var(--color-accent-ink)] flex items-center justify-center font-bold text-xs">
              IM
            </span>
            <span className="font-[family-name:var(--font-display)] font-bold text-base text-[var(--color-ink)]">
              Institute Manager
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/" className="btn-quiet min-h-[36px] px-3 text-xs">
              Back to home
            </Link>
          </div>
        </div>
      </header>

      <main className="container py-10 flex items-center justify-center flex-1">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-[460px] sheet-surface p-7 sm:p-8"
        >
          <div className="pb-5 border-b border-[var(--color-rule)]">
            <span className="inline-flex px-2.5 py-1 rounded-[6px] bg-[var(--color-accent-soft)] text-[var(--color-accent)] text-xs font-semibold mb-3">
              Multi-Tenant Portal Sign In
            </span>
            <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-[var(--color-ink)]">
              Sign in to Institute Manager
            </h1>
            <p className="mt-1.5 text-sm text-[var(--color-muted)]">
              Choose your portal role and enter your institute credentials.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            <div>
              <span className="block font-medium text-xs text-[var(--color-muted)] mb-2">
                Select role
              </span>
              <div
                className="grid grid-cols-3 gap-1 p-1 rounded-[12px] border border-[var(--color-rule)] bg-[var(--color-paper-2)]"
                role="radiogroup"
                aria-label="Account role"
              >
                {(
                  [
                    { id: "INSTITUTE_ADMIN", label: "Admin" },
                    { id: "STAFF", label: "Staff" },
                    { id: "SUPER_ADMIN", label: "Super Admin" },
                  ] as const
                ).map((roleOption) => {
                  const active = portalRole === roleOption.id;
                  return (
                    <button
                      key={roleOption.id}
                      type="button"
                      onClick={() => setPortalRole(roleOption.id)}
                      aria-pressed={active}
                      className={`relative min-h-[38px] px-2 rounded-[9px] text-xs font-semibold cursor-pointer transition-colors ${
                        active
                          ? "text-[var(--color-accent-ink)]"
                          : "text-[var(--color-ink-2)] hover:text-[var(--color-accent)]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="login-role-pill"
                          transition={{ type: "spring", stiffness: 420, damping: 34 }}
                          className="absolute inset-0 rounded-[9px] bg-[var(--color-accent)]"
                        />
                      )}
                      <span className="relative z-10">{roleOption.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="login-email"
                className="block font-medium text-xs text-[var(--color-muted)] mb-1.5"
              >
                Email address
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@yourinstitute.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="field-input"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block font-medium text-xs text-[var(--color-muted)] mb-1.5"
              >
                Password
              </label>
              <input
                id="login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="field-input"
              />
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="p-3 rounded-[10px] border border-[var(--color-error)] bg-[var(--color-paper-2)] text-sm text-[var(--color-error)]"
              >
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              aria-busy={submitting}
              className="btn-primary w-full min-h-[44px]"
            >
              <span>{submitting ? "Signing in…" : "Sign in"}</span>
              {!submitting && <ArrowUpRight size={16} />}
            </button>
          </form>

          <p className="mt-6 pt-4 border-t border-[var(--color-rule)] text-xs text-[var(--color-muted)]">
            New institute?{" "}
            <Link href="/#pricing" className="text-[var(--color-accent)] font-semibold">
              View subscription plans &amp; contact sales
            </Link>
            .
          </p>
        </motion.div>
      </main>

      <footer className="py-4 px-4 border-t border-[var(--color-rule)]">
        <div className="container flex flex-wrap justify-between gap-2 text-xs text-[var(--color-muted)]">
          <span>Institute Manager SaaS</span>
          <span>Isolated tenant databases · Role-based access control</span>
        </div>
      </footer>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <LoginForm />
    </Suspense>
  );
}
