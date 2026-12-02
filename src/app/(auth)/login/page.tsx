"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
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
    <div className="min-h-screen bg-[var(--color-paper)] flex flex-col justify-between">
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-paper)]">
        <div className="container flex items-center justify-between min-h-[64px]">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 font-[family-name:var(--font-display)] font-semibold text-base text-[var(--color-ink)] no-underline"
          >
            <Image
              src="/ice_logo.jpg"
              alt=""
              width={28}
              height={28}
              className="object-cover border border-[var(--color-rule-2)]"
            />
            <span>{INSTITUTE_INFO.name}</span>
          </Link>
          <Link href="/" className="font-[family-name:var(--font-display)] text-sm underline decoration-[var(--color-accent)]">
            Back to campus page
          </Link>
        </div>
      </header>

      <main className="container py-12 flex items-center justify-center flex-1">
        <div className="w-full max-w-[440px] sheet-surface p-8">
          <div className="pb-5 border-b-2 border-[var(--color-ink)]">
            <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--color-ink)]">
              Portal sign-in
            </h1>
            <p className="mt-2 text-sm text-[var(--color-muted)]">
              Access student admissions, fee receipts, and daily attendance registers.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            <div>
              <span className="block font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-ink-2)] mb-2">
                Account role
              </span>
              <div className="grid grid-cols-2 border-2 border-[var(--color-ink)] bg-[var(--color-plate)]" role="radiogroup" aria-label="Account role">
                {(["admin", "user"] as const).map((roleOption, idx) => {
                  const active = portalRole === roleOption;
                  return (
                    <button
                      key={roleOption}
                      type="button"
                      onClick={() => setPortalRole(roleOption)}
                      aria-pressed={active}
                      className={`min-h-[42px] px-3 font-[family-name:var(--font-body)] text-sm font-medium cursor-pointer transition-colors ${
                        idx > 0 ? "border-l-2 border-[var(--color-ink)]" : ""
                      } ${
                        active
                          ? "bg-[var(--color-ink)] text-[var(--color-paper)]"
                          : "bg-[var(--color-plate)] text-[var(--color-ink)] hover:bg-[var(--color-accent-soft)]"
                      }`}
                    >
                      {roleOption === "admin" ? "Administrator" : "Desk Staff"}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="login-email"
                className="block font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-ink-2)] mb-1.5"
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
                className="block font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-ink-2)] mb-1.5"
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
                className="p-3 border border-[var(--color-error)] bg-[var(--color-paper-2)] text-sm text-[var(--color-error)]"
              >
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              aria-busy={submitting}
              className="btn-primary w-full"
            >
              {submitting ? "Signing in…" : "Sign in to portal"}
            </button>
          </form>

          <p className="mt-6 pt-4 border-t border-[var(--color-rule)] text-xs text-[var(--color-muted)]">
            Need an account or role update? Contact your ICE Computer Institute administrator.
          </p>
        </div>
      </main>

      <footer className="border-t border-[var(--color-rule)] py-4">
        <div className="container flex flex-wrap justify-between gap-2 text-xs text-[var(--color-muted)]">
          <span>{INSTITUTE_INFO.name}</span>
          <span>{INSTITUTE_INFO.addressLine1}, {INSTITUTE_INFO.addressLine2}</span>
        </div>
      </footer>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--color-paper)]" />}>
      <LoginForm />
    </Suspense>
  );
}
