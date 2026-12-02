"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { authClient, signIn } from "@/lib/auth-client";
import { INSTITUTE_INFO } from "@/lib/constants";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect");

  const [portalRole, setPortalRole] = useState<"admin" | "user">("admin");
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
      const userRole =
        ((sessionRes.data?.user as { role?: string } | undefined)?.role as
          | "admin"
          | "user"
          | undefined) ?? "user";

      if (userRole !== portalRole) {
        await authClient.signOut();
        setErrorMessage(
          `This account is registered as "${userRole}", not "${portalRole}". Switch portal role and try again.`
        );
        setSubmitting(false);
        return;
      }

      if (redirectTarget && redirectTarget.startsWith("/")) {
        router.push(redirectTarget);
      } else {
        router.push(userRole === "admin" ? "/dashboard" : "/user");
      }
      router.refresh();
    } catch {
      setErrorMessage("Unable to reach authentication service. Try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-between">
      <header className="pt-4 px-4 sm:px-6">
        <div className="container flex items-center justify-between min-h-[64px]">
          <Link href="/" className="flex items-center gap-3 no-underline">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7c5cfc] to-[#4c2fe0] p-0.5 overflow-hidden">
              <Image
                src="/ice_logo.jpg"
                alt=""
                width={32}
                height={32}
                className="w-full h-full object-cover rounded-[10px]"
              />
            </div>
            <span className="font-[family-name:var(--font-display)] font-bold text-base text-[var(--color-ink)]">
              {INSTITUTE_INFO.name}
            </span>
          </Link>
          <Link href="/" className="btn-quiet min-h-[38px] px-4 text-xs">
            Back to campus page
          </Link>
        </div>
      </header>

      <main className="container py-10 flex items-center justify-center flex-1">
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-[440px] glass-panel p-8"
        >
          <div className="pb-5 border-b border-[var(--color-rule)]">
            <span className="inline-flex px-3 py-1 rounded-full bg-[#ebe6ff] text-[#5b38e6] text-xs font-semibold mb-3">
              Institute Access
            </span>
            <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--color-ink)]">
              Welcome back
            </h1>
            <p className="mt-1.5 text-sm text-[var(--color-muted)]">
              Sign in to manage student admissions, fee receipts, and lab attendance.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            <div>
              <span className="block font-medium text-xs text-[var(--color-muted)] mb-2">
                Account role
              </span>
              <div
                className="grid grid-cols-2 gap-1.5 glass-pill p-1"
                role="radiogroup"
                aria-label="Account role"
              >
                {(["admin", "user"] as const).map((roleOption) => {
                  const active = portalRole === roleOption;
                  return (
                    <button
                      key={roleOption}
                      type="button"
                      onClick={() => setPortalRole(roleOption)}
                      aria-pressed={active}
                      className={`relative min-h-[40px] px-3 rounded-full text-sm font-medium cursor-pointer transition-colors ${
                        active
                          ? "text-white"
                          : "text-[var(--color-ink-2)] hover:text-[var(--color-accent)]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="login-role-pill"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-[#221a58]"
                        />
                      )}
                      <span className="relative z-10">
                        {roleOption === "admin" ? "Administrator" : "Desk Staff"}
                      </span>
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
                placeholder="name@iceinstitute.in"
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
                className="p-3 rounded-2xl border border-red-200 bg-red-50/90 text-sm text-[var(--color-error)]"
              >
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              aria-busy={submitting}
              className="btn-primary w-full min-h-[46px]"
            >
              <span>{submitting ? "Signing in…" : "Sign in to portal"}</span>
              {!submitting && <ArrowUpRight size={16} />}
            </button>
          </form>

          <p className="mt-6 pt-4 border-t border-[var(--color-rule)] text-xs text-[var(--color-muted)]">
            Need an account or role update? Contact your ICE Computer Institute administrator.
          </p>
        </motion.div>
      </main>

      <footer className="py-4 px-4">
        <div className="container flex flex-wrap justify-between gap-2 text-xs text-[var(--color-muted)]">
          <span>{INSTITUTE_INFO.name}</span>
          <span>
            {INSTITUTE_INFO.addressLine1}, {INSTITUTE_INFO.addressLine2}
          </span>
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
