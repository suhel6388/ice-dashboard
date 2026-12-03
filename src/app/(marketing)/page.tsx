import Link from "next/link";
import { ArrowUpRight, CheckCircle2, FileText, Lock, Users } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { SubscriptionPricing } from "@/components/landing/SubscriptionPricing";
import "./landing.css";

const FAQS = [
  {
    q: "How does multi-tenant isolation work?",
    a: "Every institute operates inside its own isolated tenant boundary with dedicated student registers, serial fee receipts, installment ledgers, expenses, and attendance logs.",
  },
  {
    q: "How are receipt numbers assigned?",
    a: "Fee receipts increment sequentially inside a database transaction (1, 2, 3...) per institute with your custom receipt prefix, preventing manual edits or duplicate serials.",
  },
  {
    q: "What permissions do the three roles have?",
    a: "Super Admin oversees all institutes and subscription plans. Institute Admin holds full Read, Write, Edit, and Delete rights for their centre. Staff members hold Read and Write access only.",
  },
  {
    q: "How do subscriptions and custom plans work?",
    a: "Choose from 1, 3, 6, or 12 month plans billed cleanly in INR, or submit a Contact Sales inquiry for multi-branch institutes requiring higher limits.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen text-[var(--color-ink)]">
      <header className="im-header">
        <div className="container flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 no-underline">
            <span className="w-8 h-8 rounded-[9px] bg-[var(--color-accent)] text-[var(--color-accent-ink)] flex items-center justify-center font-bold text-xs">
              IM
            </span>
            <span className="font-[family-name:var(--font-display)] font-bold text-base text-[var(--color-ink)]">
              Institute Manager
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--color-ink-2)]">
            <a href="#features" className="no-underline hover:text-[var(--color-accent)]">
              Workflows
            </a>
            <a href="#roles" className="no-underline hover:text-[var(--color-accent)]">
              Roles
            </a>
            <a href="#pricing" className="no-underline hover:text-[var(--color-accent)]">
              Plans
            </a>
            <a href="#questions" className="no-underline hover:text-[var(--color-accent)]">
              Questions
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/login" className="btn-primary min-h-[38px] px-4 text-xs sm:text-sm">
              <span>Portal Login</span>
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="im-hero">
          <div className="container grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <h1
                className="font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
                style={{ fontSize: "var(--text-display)" }}
              >
                Clear daily software for training institutes.
              </h1>
              <p className="text-[var(--text-lead)] text-[var(--color-ink-2)] max-w-[58ch] leading-relaxed">
                Manage student admissions, sequential serial fee receipts, monthly installments,
                expenses, and lab attendance across separate institute workspaces with zero spreadsheet
                clutter.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a href="#pricing" className="btn-primary min-h-[44px] px-6">
                  View Subscription Plans
                </a>
                <Link href="/login" className="btn-quiet min-h-[44px] px-5">
                  Sign in to Workspace
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="im-preview-card space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[var(--color-rule)]">
                  <div>
                    <div className="text-xs text-[var(--color-muted)]">Serial Receipt Ledger</div>
                    <div className="font-bold text-sm text-[var(--color-ink)] mt-0.5">
                      Auto-Numbered A5 Receipt
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-[6px] bg-[var(--color-accent-soft)] text-[var(--color-accent)] font-[family-name:var(--font-outlier)] text-xs font-semibold">
                    REC-0001
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="well-surface p-3 flex items-center justify-between">
                    <span className="text-[var(--color-muted)]">FIFO Installment Settlement</span>
                    <span className="font-semibold text-[var(--color-success)]">Automatic</span>
                  </div>
                  <div className="well-surface p-3 flex items-center justify-between">
                    <span className="text-[var(--color-muted)]">Data Isolation</span>
                    <span className="font-semibold text-[var(--color-ink)]">Per Institute</span>
                  </div>
                  <div className="well-surface p-3 flex items-center justify-between">
                    <span className="text-[var(--color-muted)]">Display Theme</span>
                    <span className="font-semibold text-[var(--color-ink)]">Light &amp; Dark</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Simple Workflows */}
        <section id="features" className="im-band">
          <div className="container grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4 space-y-3">
              <h2
                className="font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
                style={{ fontSize: "var(--text-section)" }}
              >
                Built for the front desk and director alike.
              </h2>
              <p className="text-sm text-[var(--color-muted)] leading-relaxed">
                Every task opens in two clicks: admit a student, print an official serial receipt,
                check due installments, or export monthly registers to Excel.
              </p>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sheet-surface p-5 space-y-2">
                <div className="w-9 h-9 rounded-[9px] bg-[var(--color-accent-soft)] text-[var(--color-accent)] flex items-center justify-center">
                  <FileText size={18} />
                </div>
                <h3 className="text-base font-bold">Serial Receipts &amp; A4 Forms</h3>
                <p className="text-xs text-[var(--color-muted)] leading-relaxed">
                  Server-enforced serial numbers increment cleanly per institute, generating
                  downloadable A5 fee receipts and A4 admission printouts.
                </p>
              </div>

              <div className="sheet-surface p-5 space-y-2">
                <div className="w-9 h-9 rounded-[9px] bg-[var(--color-accent-soft)] text-[var(--color-accent)] flex items-center justify-center">
                  <CheckCircle2 size={18} />
                </div>
                <h3 className="text-base font-bold">FIFO Fee &amp; Due Ledgers</h3>
                <p className="text-xs text-[var(--color-muted)] leading-relaxed">
                  Collect any partial or full payment and installments settle automatically in
                  chronological order with live overdue visibility.
                </p>
              </div>

              <div className="sheet-surface p-5 space-y-2">
                <div className="w-9 h-9 rounded-[9px] bg-[var(--color-accent-soft)] text-[var(--color-accent)] flex items-center justify-center">
                  <Users size={18} />
                </div>
                <h3 className="text-base font-bold">Lab Attendance Timestamps</h3>
                <p className="text-xs text-[var(--color-muted)] leading-relaxed">
                  Record check-in and check-out times per practical batch to monitor active lab
                  occupancy throughout the day.
                </p>
              </div>

              <div className="sheet-surface p-5 space-y-2">
                <div className="w-9 h-9 rounded-[9px] bg-[var(--color-accent-soft)] text-[var(--color-accent)] flex items-center justify-center">
                  <Lock size={18} />
                </div>
                <h3 className="text-base font-bold">Subscription-Ready SaaS</h3>
                <p className="text-xs text-[var(--color-muted)] leading-relaxed">
                  Control institute access, active plan validity, and seat quotas directly from the
                  Super Admin console.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3 Role Tiers */}
        <section id="roles" className="im-band">
          <div className="container space-y-6">
            <div className="max-w-xl">
              <h2
                className="font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
                style={{ fontSize: "var(--text-section)" }}
              >
                Clear permission levels for every login.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="sheet-surface p-6 space-y-2">
                <h3 className="text-base font-bold text-[var(--color-ink)]">Super Admin</h3>
                <p className="text-xs font-semibold text-[var(--color-accent)]">
                  Full platform and subscription control
                </p>
                <p className="text-xs text-[var(--color-muted)] leading-relaxed pt-1">
                  Create tenant institutes, assign 1, 3, 6, 12 month or custom plans, suspend
                  expired accounts, and manage inbound sales leads.
                </p>
              </div>

              <div className="sheet-surface p-6 space-y-2">
                <h3 className="text-base font-bold text-[var(--color-ink)]">Institute Admin</h3>
                <p className="text-xs font-semibold text-[var(--color-accent)]">
                  Read, Write, Edit (PATCH), and Delete
                </p>
                <p className="text-xs text-[var(--color-muted)] leading-relaxed pt-1">
                  Manage students, receipts, expenses, attendance corrections, financial reports,
                  receipt prefixes, and desk staff logins for your institute.
                </p>
              </div>

              <div className="sheet-surface p-6 space-y-2">
                <h3 className="text-base font-bold text-[var(--color-ink)]">Institute Staff</h3>
                <p className="text-xs font-semibold text-[var(--color-accent)]">
                  Read and Write permissions only
                </p>
                <p className="text-xs text-[var(--color-muted)] leading-relaxed pt-1">
                  Admit students, collect fees, print serial receipts, mark check-ins, and log daily
                  expenses without destructive edit or delete access.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="im-band">
          <div className="container space-y-8">
            <div className="max-w-2xl">
              <h2
                className="font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
                style={{ fontSize: "var(--text-section)" }}
              >
                Simple plans for 1, 3, 6, or 12 months.
              </h2>
              <p className="mt-2 text-sm text-[var(--color-muted)]">
                Pick a fixed duration plan or request a custom enterprise plan for multiple campus
                branches.
              </p>
            </div>

            <SubscriptionPricing />
          </div>
        </section>

        {/* Questions */}
        <section id="questions" className="im-band border-b-0">
          <div className="container grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4">
              <h2
                className="font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
                style={{ fontSize: "var(--text-section)" }}
              >
                Common questions
              </h2>
            </div>

            <div className="lg:col-span-8 divide-y divide-[var(--color-rule)] border-t border-b border-[var(--color-rule)]">
              {FAQS.map((item) => (
                <div key={item.q} className="py-5">
                  <h3 className="text-sm font-bold text-[var(--color-ink)]">{item.q}</h3>
                  <p className="mt-1.5 text-sm text-[var(--color-muted)] leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--color-rule)] py-6">
        <div className="container flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--color-muted)]">
          <span>Institute Manager Multi-Tenant Platform</span>
          <span>Light and Dark modes supported</span>
        </div>
      </footer>
    </div>
  );
}
