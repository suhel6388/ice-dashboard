import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  CalendarClock,
  ChevronRight,
  Clock,
  Globe,
  Layers,
  Mail,
  Phone,
  Receipt,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { SubscriptionPricing } from "@/components/landing/SubscriptionPricing";
import {
  AnimatedSectionBand,
  HeroTextReveal,
  HeroVisualFloat,
  InteractiveFeatureCard,
} from "@/components/landing/LandingMotion";
import "./landing.css";

const HIGHLIGHTS = [
  {
    icon: Layers,
    title: "Multi-Tenant",
    sub: "Isolated institute workspaces",
    tone: "bg-[var(--color-accent-soft)] text-[var(--color-accent)]",
  },
  {
    icon: Receipt,
    title: "Serial #1..N",
    sub: "Auto fee receipt numbering",
    tone: "bg-[var(--color-success-soft)] text-[var(--color-success)]",
  },
  {
    icon: ShieldCheck,
    title: "3 User Tiers",
    sub: "Super Admin, Admin, Staff",
    tone: "bg-[var(--color-warning-soft)] text-[var(--color-warning)]",
  },
  {
    icon: Wallet,
    title: "1 to 12 Months",
    sub: "Flexible INR & custom plans",
    tone: "bg-[var(--color-accent-soft)] text-[var(--color-accent)]",
  },
];

const CAPABILITIES = [
  {
    icon: Users,
    title: "Student Admissions & IDs",
    desc: "Admit students with automatic institute-prefixed IDs, course assignments, and printable A4 registration forms.",
    tone: "bg-[var(--color-accent-soft)] text-[var(--color-accent)]",
  },
  {
    icon: Receipt,
    title: "Serial Fee Receipts",
    desc: "Generate sequential server-verified receipt numbers per institute with A5 PDF receipts and payment mode tracking.",
    tone: "bg-[var(--color-success-soft)] text-[var(--color-success)]",
  },
  {
    icon: CalendarClock,
    title: "FIFO Installment Ledgers",
    desc: "Split course balances into monthly installments that settle automatically in chronological order with overdue views.",
    tone: "bg-[var(--color-warning-soft)] text-[var(--color-warning)]",
  },
  {
    icon: BarChart3,
    title: "Interactive Analytics",
    desc: "Monitor 8 live KPIs, monthly fee collections, revenue against expenses, and enrollment trends across 5 time windows.",
    tone: "bg-[var(--color-accent-soft)] text-[var(--color-accent)]",
  },
  {
    icon: Clock,
    title: "Attendance & Expenses",
    desc: "Record daily check-in and check-out lab timestamps alongside utility, rent, and salary expense ledgers.",
    tone: "bg-[var(--color-error-soft)] text-[var(--color-error)]",
  },
  {
    icon: BookOpen,
    title: "Courses & Staff Access",
    desc: "Inspect enrollment totals per program, export Excel workbooks, and restrict desk staff to read-and-write workflows.",
    tone: "bg-[var(--color-success-soft)] text-[var(--color-success)]",
  },
];

const FAQS = [
  {
    q: "How does multi-tenant isolation work across institutes?",
    a: "Each onboarded institute runs inside its own tenant boundary with dedicated student registers, serial receipts, installment schedules, expenses, and attendance logs.",
  },
  {
    q: "How are receipt serial numbers guaranteed to increment cleanly?",
    a: "Receipts are calculated inside a database transaction per institute starting sequentially from 1, preventing manual tampering or duplicate serials.",
  },
  {
    q: "What permissions do Super Admin, Institute Admin, and Staff have?",
    a: "Super Admin oversees institutes and subscription plans. Institute Admin holds full read, write, edit, and delete access. Desk Staff hold read and write access only.",
  },
  {
    q: "Which subscription durations can institutes choose from?",
    a: "Institutes can activate 1 month, 3 months, 6 months, or 12 month plans in INR, or request a custom multi-branch plan through Contact Sales.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)]">
      {/* Sticky Header matching Dashboard Sidebar Surface */}
      <header className="im-header">
        <div className="container flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 no-underline shrink-0">
            <span className="w-9 h-9 rounded-[10px] bg-[var(--color-accent)] text-[var(--color-accent-ink)] flex items-center justify-center font-bold text-xs">
              IM
            </span>
            <div>
              <div className="font-[family-name:var(--font-display)] font-bold text-base leading-tight text-[var(--color-ink)]">
                Institute Manager
              </div>
              <div className="text-[11px] text-[var(--color-muted)]">Multi-Tenant SaaS</div>
            </div>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--color-muted)]"
          >
            <a href="#capabilities" className="no-underline hover:text-[var(--color-ink)] transition-colors">
              Capabilities
            </a>
            <a href="#pricing" className="no-underline hover:text-[var(--color-ink)] transition-colors">
              Plans
            </a>
            <a href="#questions" className="no-underline hover:text-[var(--color-ink)] transition-colors">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle />
            <Link href="/login" className="btn-primary min-h-[38px] px-4 text-xs sm:text-sm">
              <span>Portal Login</span>
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Split Hero + Bridging Highlights Bar */}
        <section className="im-hero">
          <div className="container">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <HeroTextReveal className="lg:col-span-6 space-y-5">
                <h1
                  className="font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
                  style={{ fontSize: "var(--text-display)" }}
                >
                  Run Your Institute With Total Financial Clarity
                </h1>
                <p className="text-[var(--text-lead)] text-[var(--color-ink-2)] max-w-[54ch] leading-relaxed">
                  Manage admissions, sequential fee receipts, dues, and attendance from one workspace.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a href="#pricing" className="btn-primary min-h-[44px] px-6">
                    <span>Explore Plans</span>
                    <ArrowUpRight size={16} />
                  </a>
                  <Link href="/login" className="btn-quiet min-h-[44px] px-5">
                    <span>Open Portal</span>
                  </Link>
                </div>
              </HeroTextReveal>

              <HeroVisualFloat className="lg:col-span-6">
                <div className="im-hero-frame">
                  <Image
                    src="/images/hero-saas.jpg"
                    alt="Institute Manager 3D workspace illustration showing analytics dashboards on a dark desk"
                    width={1024}
                    height={768}
                    priority
                    className="w-full h-auto object-cover"
                  />
                </div>
              </HeroVisualFloat>
            </div>

            {/* 4-Column Highlights Strip (inspired by reference metric bridge) */}
            <AnimatedSectionBand delay={0.12} className="im-strip-wrap">
              <div className="im-strip-grid">
                {HIGHLIGHTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="im-strip-cell">
                      <span
                        className={`w-10 h-10 rounded-[10px] flex items-center justify-center shrink-0 ${item.tone}`}
                      >
                        <Icon size={18} />
                      </span>
                      <div className="min-w-0">
                        <div className="font-[family-name:var(--font-display)] font-bold text-base text-[var(--color-ink)]">
                          {item.title}
                        </div>
                        <div className="text-xs text-[var(--color-muted)] truncate">{item.sub}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </AnimatedSectionBand>
          </div>
        </section>

        {/* Centered 3x2 Feature Cards Grid (inspired by reference showcase) */}
        <section id="capabilities" className="im-band">
          <div className="container space-y-10">
            <AnimatedSectionBand className="max-w-2xl mx-auto text-center space-y-3">
              <h2
                className="font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
                style={{ fontSize: "var(--text-section)" }}
              >
                Built for Front Desks and Institute Directors
              </h2>
              <p className="text-sm sm:text-base text-[var(--color-muted)] leading-relaxed">
                From admission registration forms to monthly analytics and role-based desk logins, every daily workflow shares one fast interface.
              </p>
            </AnimatedSectionBand>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {CAPABILITIES.map((cap, idx) => {
                const Icon = cap.icon;
                return (
                  <InteractiveFeatureCard
                    key={cap.title}
                    delay={idx * 0.05}
                    className="im-feature-card"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-10 h-10 rounded-[10px] flex items-center justify-center shrink-0 ${cap.tone}`}
                        >
                          <Icon size={19} />
                        </span>
                        <h3 className="text-base font-bold text-[var(--color-ink)]">{cap.title}</h3>
                      </div>
                      <p className="text-xs sm:text-sm text-[var(--color-muted)] leading-relaxed">
                        {cap.desc}
                      </p>
                    </div>

                    <div className="flex justify-end">
                      <Link
                        href="/login"
                        aria-label={`Explore ${cap.title}`}
                        className="w-8 h-8 rounded-full border border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink-2)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] flex items-center justify-center transition-colors"
                      >
                        <ChevronRight size={15} />
                      </Link>
                    </div>
                  </InteractiveFeatureCard>
                );
              })}
            </div>
          </div>
        </section>

        {/* Subscription Plans Section */}
        <section id="pricing" className="im-band">
          <div className="container space-y-8">
            <AnimatedSectionBand className="max-w-2xl">
              <h2
                className="font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
                style={{ fontSize: "var(--text-section)" }}
              >
                Transparent 1, 3, 6, and 12 Month Plans
              </h2>
              <p className="mt-2 text-sm text-[var(--color-muted)]">
                Choose a fixed duration subscription in INR or send a custom plan request for multi-branch setups.
              </p>
            </AnimatedSectionBand>

            <SubscriptionPricing />
          </div>
        </section>

        {/* Bottom CTA Banner Card (matching reference bottom showcase banner) */}
        <section className="im-band">
          <div className="container">
            <AnimatedSectionBand>
              <div className="im-cta-banner grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5">
                  <div className="im-hero-frame">
                    <Image
                      src="/images/hero-saas.jpg"
                      alt="Institute Manager live analytics preview"
                      width={640}
                      height={480}
                      className="w-full h-auto object-cover"
                    />
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-4">
                  <h2
                    className="font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
                    style={{ fontSize: "var(--text-section)" }}
                  >
                    Ready to Launch Your Institute Workspace?
                  </h2>
                  <p className="text-sm sm:text-base text-[var(--color-muted)] max-w-[54ch] leading-relaxed">
                    Sign in with your Super Admin, Institute Admin, or Staff credentials, or submit a plan inquiry above to onboard a new branch today.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <Link href="/login" className="btn-primary min-h-[44px] px-6">
                      <span>Sign In Now</span>
                      <ArrowUpRight size={16} />
                    </Link>
                    <a href="#pricing" className="btn-quiet min-h-[44px] px-5">
                      <span>Compare Plans</span>
                    </a>
                  </div>
                </div>
              </div>
            </AnimatedSectionBand>
          </div>
        </section>

        {/* FAQ Section */}
        <section id="questions" className="im-band border-b-0">
          <div className="container grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4">
              <h2
                className="font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
                style={{ fontSize: "var(--text-section)" }}
              >
                Common Questions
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

      {/* Dark SaaS Footer with Social Links */}
      <footer className="im-footer">
        <div className="container space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-5 space-y-3">
              <Link href="/" className="inline-flex items-center gap-2.5 no-underline">
                <span className="w-8 h-8 rounded-[9px] bg-[var(--color-accent)] text-[var(--color-accent-ink)] flex items-center justify-center font-bold text-xs">
                  IM
                </span>
                <span className="font-[family-name:var(--font-display)] font-bold text-base text-[var(--color-ink)]">
                  Institute Manager
                </span>
              </Link>
              <p className="text-xs text-[var(--color-muted)] max-w-[42ch] leading-relaxed">
                Multi-tenant SaaS operations platform built for coaching centres and computer training institutes.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[var(--color-ink-2)]">
                <a
                  href="tel:+916388939189"
                  className="inline-flex items-center gap-1.5 no-underline hover:text-[var(--color-accent)] transition-colors"
                >
                  <Phone size={13} />
                  <span>+91 63889 39189</span>
                </a>
                <a
                  href="mailto:suhelali72786@gmail.com"
                  className="inline-flex items-center gap-1.5 no-underline hover:text-[var(--color-accent)] transition-colors"
                >
                  <Mail size={13} />
                  <span>suhelali72786@gmail.com</span>
                </a>
              </div>
            </div>

            <div className="md:col-span-4 space-y-2.5">
              <div className="text-xs font-semibold text-[var(--color-ink)]">Navigation</div>
              <nav aria-label="Footer navigation" className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs">
                <a
                  href="#capabilities"
                  className="text-[var(--color-muted)] hover:text-[var(--color-accent)] no-underline transition-colors"
                >
                  Capabilities
                </a>
                <a
                  href="#pricing"
                  className="text-[var(--color-muted)] hover:text-[var(--color-accent)] no-underline transition-colors"
                >
                  Subscription Plans
                </a>
                <a
                  href="#questions"
                  className="text-[var(--color-muted)] hover:text-[var(--color-accent)] no-underline transition-colors"
                >
                  Common Questions
                </a>
                <Link
                  href="/login"
                  className="text-[var(--color-muted)] hover:text-[var(--color-accent)] no-underline transition-colors"
                >
                  Portal Login
                </Link>
              </nav>
            </div>

            <div className="md:col-span-3 space-y-3">
              <div className="text-xs font-semibold text-[var(--color-ink)]">Connect</div>
              <div className="flex flex-wrap items-center gap-2" role="list" aria-label="Social links">
                <a
                  role="listitem"
                  href="https://github.com/suhel6388/ice-dashboard"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub repository"
                  className="im-social-btn"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2C6.48 2 2 6.48 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21.5c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z" />
                  </svg>
                </a>
                <a
                  role="listitem"
                  href="https://www.linkedin.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn profile"
                  className="im-social-btn"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
                  </svg>
                </a>
                <a
                  role="listitem"
                  href="https://www.youtube.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube channel"
                  className="im-social-btn"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M21.58 7.19c-.23-.86-.91-1.54-1.77-1.77C18.25 5 12 5 12 5s-6.25 0-7.81.42c-.86.23-1.54.91-1.77 1.77C2 8.75 2 12 2 12s0 3.25.42 4.81c.23.86.91 1.54 1.77 1.77C5.75 19 12 19 12 19s6.25 0 7.81-.42c.86-.23 1.54-.91 1.77-1.77C22 15.25 22 12 22 12s0-3.25-.42-4.81ZM10 15V9l5.2 3L10 15Z" />
                  </svg>
                </a>
                <a
                  role="listitem"
                  href="mailto:suhelali72786@gmail.com"
                  aria-label="Email support"
                  className="im-social-btn"
                >
                  <Mail size={16} />
                </a>
                <Link
                  role="listitem"
                  href="/login"
                  aria-label="Web portal"
                  className="im-social-btn"
                >
                  <Globe size={16} />
                </Link>
              </div>
            </div>
          </div>

          <div className="pt-5 border-t border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--color-muted)]">
            <span>Institute Manager Multi-Tenant Operations Platform</span>
            <span>Sequential Fee Receipts and Role-Based Access</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
