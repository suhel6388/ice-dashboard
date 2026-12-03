import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  CalendarClock,
  Clock,
  CreditCard,
  Globe,
  Headphones,
  Layers,
  Lock,
  Mail,
  MessageSquare,
  Phone,
  Receipt,
  RefreshCw,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { SubscriptionPricing } from "@/components/landing/SubscriptionPricing";
import { ContactInquiryForm } from "@/components/landing/ContactInquiryForm";
import {
  AnimatedSectionBand,
  HeroTextReveal,
  HeroVisualFloat,
  InteractiveFeatureCard,
} from "@/components/landing/LandingMotion";
import "./landing.css";

const FEATURE_CARDS = [
  {
    icon: Users,
    title: "Student Management",
    desc: "Admit, search, edit, and maintain complete student profiles and fee history in one place.",
  },
  {
    icon: Clock,
    title: "Attendance Tracking",
    desc: "Simple check-in and check-out lab registers with batch filters and Excel exports.",
  },
  {
    icon: Receipt,
    title: "Serial Fee Collection",
    desc: "Auto-numbered sequential receipts per institute paired with downloadable A5 PDF printouts.",
  },
  {
    icon: CalendarClock,
    title: "Installment Schedules",
    desc: "Split course fees into monthly due dates settled FIFO with automatic overdue status.",
  },
  {
    icon: BarChart3,
    title: "Reports & Analytics",
    desc: "Live KPI cards, revenue vs expense trends, and course-wise breakdowns across 5 date windows.",
  },
  {
    icon: ShieldCheck,
    title: "Multi-User Access",
    desc: "Separate portals for Super Admin, Institute Admin, and read-write Desk Staff accounts.",
  },
];

const GUARANTEES = [
  { icon: Layers, title: "Isolated Tenants", sub: "Dedicated workspace per institute" },
  { icon: Lock, title: "Serial Integrity", sub: "Server-assigned receipt numbers" },
  { icon: Headphones, title: "Direct Support", sub: "Onboarding and migration help" },
  { icon: RefreshCw, title: "Regular Updates", sub: "Continuous workflow improvements" },
];

const ABOUT_PILLARS = [
  {
    icon: BookOpen,
    title: "Built for institute owners",
    desc: "Designed around daily coaching desk routines, admissions, and fee collections.",
  },
  {
    icon: Users,
    title: "Simple for front-desk staff",
    desc: "Clean workflows staff can operate immediately without complex training.",
  },
  {
    icon: ShieldCheck,
    title: "Reliable & role-gated",
    desc: "Strict database isolation between institutes with admin and staff permissions.",
  },
  {
    icon: Wallet,
    title: "Flexible billing cycles",
    desc: "Activate 1, 3, 6, or 12 month plans or tailor a custom multi-branch setup.",
  },
];

const ARCHITECTURE_STATS = [
  { value: "3 Tiers", label: "Role-based access" },
  { value: "6 Charts", label: "Interactive analytics" },
  { value: "Auto #1..N", label: "Serial receipt sequence" },
  { value: "A4 & A5", label: "Print-ready PDF forms" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)]">
      {/* 1. Sticky SaaS Header (Target Layout + Dashboard Indigo Dark Theme) */}
      <header className="im-header">
        <div className="container flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 no-underline shrink-0">
            <span className="w-9 h-9 rounded-[10px] bg-[var(--color-accent)] text-[var(--color-accent-ink)] flex items-center justify-center font-bold text-xs">
              IM
            </span>
            <span className="font-[family-name:var(--font-display)] font-bold text-base text-[var(--color-ink)]">
              Institute Manager
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
            <a href="#home" className="im-nav-link">
              Home
            </a>
            <a href="#features" className="im-nav-link">
              Features
            </a>
            <a href="#pricing" className="im-nav-link">
              Pricing
            </a>
            <a href="#about" className="im-nav-link">
              About
            </a>
            <a href="#contact" className="im-nav-link">
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle />
            <Link href="/login" className="hidden sm:inline-flex btn-quiet min-h-[38px] px-4 text-xs">
              Log In
            </Link>
            <a href="#pricing" className="btn-primary min-h-[38px] px-4 text-xs sm:text-sm">
              <span>View Plans</span>
              <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </header>

      <main>
        {/* 2. Hero Section: Left Copy & Dual CTAs + Right Layered Visual & Live Dashboard Preview */}
        <section id="home" className="im-hero-section">
          <div className="container grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <HeroTextReveal className="lg:col-span-5 space-y-5">
              <h1
                className="font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
                style={{ fontSize: "var(--text-display)" }}
              >
                Smart Institute Management Software
              </h1>
              <p className="text-[var(--text-lead)] text-[var(--color-ink-2)] max-w-[52ch] leading-relaxed">
                Manage admissions, sequential fee receipts, dues, and attendance in one place.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a href="#pricing" className="btn-primary min-h-[46px] px-6">
                  <span>Explore Plans</span>
                  <ArrowUpRight size={16} />
                </a>
                <Link href="/login" className="btn-quiet min-h-[46px] px-5">
                  <span>Open Portal</span>
                </Link>
              </div>
            </HeroTextReveal>

            {/* Right Composite Visual: Hero Art + Layered App Preview matching target site */}
            <HeroVisualFloat className="lg:col-span-7">
              <div className="im-hero-backdrop">
                <Image
                  src="/images/hero-saas.jpg"
                  alt="Institute Manager 3D workspace scene with live analytics widgets"
                  width={1024}
                  height={768}
                  priority
                  className="w-full max-h-[300px] object-cover object-center"
                />
              </div>

              <div className="im-preview-shell">
                <div className="grid grid-cols-1 sm:grid-cols-12">
                  {/* Mini Preview Sidebar */}
                  <div className="hidden sm:flex sm:col-span-3 flex-col justify-between border-r border-[var(--color-rule)] p-3 bg-[var(--color-sidebar)]">
                    <div className="space-y-1.5 text-[11px]">
                      <div className="font-bold text-[var(--color-ink)] pb-2 border-b border-[var(--color-rule)]">
                        Workspace
                      </div>
                      <div className="px-2 py-1.5 rounded-[7px] bg-[var(--color-accent)] text-[var(--color-accent-ink)] font-semibold">
                        Dashboard
                      </div>
                      <div className="px-2 py-1 text-[var(--color-muted)]">Students</div>
                      <div className="px-2 py-1 text-[var(--color-muted)]">Fee Ledger</div>
                      <div className="px-2 py-1 text-[var(--color-muted)]">Installments</div>
                      <div className="px-2 py-1 text-[var(--color-muted)]">Attendance</div>
                      <div className="px-2 py-1 text-[var(--color-muted)]">Reports</div>
                    </div>
                    <div className="pt-3 border-t border-[var(--color-rule)] text-[10px] text-[var(--color-muted)]">
                      Tenant Isolated
                    </div>
                  </div>

                  {/* Mini Preview Main Area */}
                  <div className="sm:col-span-9 p-4 space-y-3 bg-[var(--color-paper)]">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[var(--color-ink)]">Live Desk Summary</span>
                      <span className="px-2 py-0.5 rounded-[5px] bg-[var(--color-accent-soft)] text-[var(--color-accent)] font-[family-name:var(--font-outlier)] text-[10px] font-semibold">
                        REC-0001
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 text-left">
                      <div className="p-2.5 rounded-[9px] bg-[var(--color-plate-solid)] border border-[var(--color-rule)]">
                        <div className="text-[10px] text-[var(--color-muted)]">Students</div>
                        <div className="text-sm font-bold num text-[var(--color-ink)] mt-0.5">Active</div>
                      </div>
                      <div className="p-2.5 rounded-[9px] bg-[var(--color-plate-solid)] border border-[var(--color-rule)]">
                        <div className="text-[10px] text-[var(--color-muted)]">Receipts</div>
                        <div className="text-sm font-bold num text-[var(--color-success)] mt-0.5">Serial FIFO</div>
                      </div>
                      <div className="p-2.5 rounded-[9px] bg-[var(--color-plate-solid)] border border-[var(--color-rule)]">
                        <div className="text-[10px] text-[var(--color-muted)]">Attendance</div>
                        <div className="text-sm font-bold num text-[var(--color-accent)] mt-0.5">Check-In/Out</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 text-[11px]">
                      <div className="p-2.5 rounded-[9px] bg-[var(--color-plate-solid)] border border-[var(--color-rule)] flex items-center justify-between">
                        <span className="text-[var(--color-muted)]">Admission PDF</span>
                        <span className="text-[var(--color-ink)] font-semibold">A4 Form</span>
                      </div>
                      <div className="p-2.5 rounded-[9px] bg-[var(--color-plate-solid)] border border-[var(--color-rule)] flex items-center justify-between">
                        <span className="text-[var(--color-muted)]">Fee Receipt</span>
                        <span className="text-[var(--color-ink)] font-semibold">A5 Serial</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </HeroVisualFloat>
          </div>
        </section>

        {/* 3. Full-Bleed Split Feature Showcase (Target Section #features) */}
        <section id="features" className="im-band">
          <div className="container grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <AnimatedSectionBand className="lg:col-span-5 space-y-5">
              <h2
                className="font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
                style={{ fontSize: "var(--text-section)" }}
              >
                Six daily workflows to run your institute cleanly
              </h2>
              <p className="text-sm sm:text-base text-[var(--color-muted)] max-w-[44ch] leading-relaxed">
                Replace scattered registers and spreadsheet ledgers with one structured SaaS portal built for speed at the front desk.
              </p>
              <div className="im-hero-backdrop">
                <Image
                  src="/images/hero-saas.jpg"
                  alt="Institute Manager operations preview"
                  width={640}
                  height={480}
                  className="w-full h-auto object-cover"
                />
              </div>
            </AnimatedSectionBand>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {FEATURE_CARDS.map((card, idx) => {
                const Icon = card.icon;
                return (
                  <InteractiveFeatureCard
                    key={card.title}
                    delay={idx * 0.04}
                    className="im-feature-card"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2.5">
                        <span className="w-9 h-9 rounded-[9px] bg-[var(--color-accent-soft)] text-[var(--color-accent)] flex items-center justify-center shrink-0">
                          <Icon size={17} />
                        </span>
                        <h3 className="text-sm font-bold text-[var(--color-ink)]">{card.title}</h3>
                      </div>
                      <p className="text-xs text-[var(--color-muted)] leading-relaxed">{card.desc}</p>
                    </div>
                  </InteractiveFeatureCard>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. Subscription Plans Section + 4-Column Guarantee Strip (Target #pricing) */}
        <section id="pricing" className="im-band">
          <div className="container space-y-8">
            <AnimatedSectionBand className="max-w-2xl mx-auto text-center space-y-2">
              <h2
                className="font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
                style={{ fontSize: "var(--text-section)" }}
              >
                Choose the Right Institute Management Plan
              </h2>
              <p className="text-sm text-[var(--color-muted)]">
                Pick a 1, 3, 6, or 12 month plan in INR, or request a custom enterprise quote.
              </p>
            </AnimatedSectionBand>

            <SubscriptionPricing />

            <div className="im-guarantee-strip">
              {GUARANTEES.map((g) => {
                const Icon = g.icon;
                return (
                  <div key={g.title} className="im-guarantee-item">
                    <span className="w-9 h-9 rounded-[9px] bg-[var(--color-accent-soft)] text-[var(--color-accent)] flex items-center justify-center shrink-0">
                      <Icon size={17} />
                    </span>
                    <div>
                      <div className="text-xs font-bold text-[var(--color-ink)]">{g.title}</div>
                      <div className="text-[11px] text-[var(--color-muted)]">{g.sub}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. About Us Split Section + 2x2 Pillars + 4-Column Stat Bar (Target #about) */}
        <section id="about" className="im-band">
          <div className="container space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <AnimatedSectionBand className="lg:col-span-5 space-y-4">
                <h2
                  className="font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
                  style={{ fontSize: "var(--text-section)" }}
                >
                  We help institutes spend less time on admin and more on students
                </h2>
                <p className="text-sm text-[var(--color-muted)] leading-relaxed">
                  Training centres used to juggle paper admission forms, manual receipt books, and separate spreadsheets for overdue installments and lab attendance.
                </p>
                <p className="text-sm text-[var(--color-muted)] leading-relaxed">
                  Institute Manager brings admissions, serial billing, expenses, analytics, and multi-branch permissions into one consistent workspace.
                </p>

                <div className="flex flex-wrap gap-3 pt-2">
                  <a href="#pricing" className="btn-primary min-h-[42px] px-5 text-xs">
                    <CreditCard size={15} />
                    <span>Explore Subscriptions</span>
                  </a>
                  <a href="#contact" className="btn-quiet min-h-[42px] px-5 text-xs">
                    Talk to Sales
                  </a>
                </div>
              </AnimatedSectionBand>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {ABOUT_PILLARS.map((pillar, idx) => {
                  const Icon = pillar.icon;
                  return (
                    <InteractiveFeatureCard
                      key={pillar.title}
                      delay={idx * 0.05}
                      className="im-feature-card"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-2.5">
                          <span className="w-9 h-9 rounded-[9px] bg-[var(--color-accent-soft)] text-[var(--color-accent)] flex items-center justify-center shrink-0">
                            <Icon size={17} />
                          </span>
                          <h3 className="text-sm font-bold text-[var(--color-ink)]">{pillar.title}</h3>
                        </div>
                        <p className="text-xs text-[var(--color-muted)] leading-relaxed">
                          {pillar.desc}
                        </p>
                      </div>
                    </InteractiveFeatureCard>
                  );
                })}
              </div>
            </div>

            <div className="im-stat-bar">
              {ARCHITECTURE_STATS.map((stat) => (
                <div key={stat.label} className="im-stat-cell">
                  <div className="text-xl sm:text-2xl font-bold text-[var(--color-accent)] num">
                    {stat.value}
                  </div>
                  <div className="mt-1 text-xs text-[var(--color-muted)]">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Contact Us 2-Column Section (Target #contact) */}
        <section id="contact" className="im-band">
          <div className="container space-y-8">
            <AnimatedSectionBand className="max-w-xl mx-auto text-center space-y-2">
              <h2
                className="font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
                style={{ fontSize: "var(--text-section)" }}
              >
                Let&apos;s get your institute running smoothly
              </h2>
              <p className="text-sm text-[var(--color-muted)]">
                Message us directly or submit the inquiry form and our team will respond promptly.
              </p>
            </AnimatedSectionBand>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-3">
                <a
                  href="https://wa.me/916388939189?text=Hi%2C%20I%20want%20to%20set%20up%20Institute%20Manager"
                  target="_blank"
                  rel="noreferrer"
                  className="im-contact-card"
                >
                  <span className="w-10 h-10 rounded-[10px] bg-[var(--color-success-soft)] text-[var(--color-success)] flex items-center justify-center shrink-0">
                    <MessageSquare size={18} />
                  </span>
                  <div>
                    <div className="text-sm font-bold text-[var(--color-ink)]">WhatsApp Support</div>
                    <div className="text-xs text-[var(--color-muted)]">
                      Quick onboarding chat (+91 63889 39189)
                    </div>
                  </div>
                </a>

                <a href="tel:+916388939189" className="im-contact-card">
                  <span className="w-10 h-10 rounded-[10px] bg-[var(--color-accent-soft)] text-[var(--color-accent)] flex items-center justify-center shrink-0">
                    <Phone size={18} />
                  </span>
                  <div>
                    <div className="text-sm font-bold text-[var(--color-ink)]">Phone Line</div>
                    <div className="text-xs text-[var(--color-muted)]">+91 63889 39189</div>
                  </div>
                </a>

                <a href="mailto:suhelali72786@gmail.com" className="im-contact-card">
                  <span className="w-10 h-10 rounded-[10px] bg-[var(--color-warning-soft)] text-[var(--color-warning)] flex items-center justify-center shrink-0">
                    <Mail size={18} />
                  </span>
                  <div>
                    <div className="text-sm font-bold text-[var(--color-ink)]">Email Desk</div>
                    <div className="text-xs text-[var(--color-muted)]">suhelali72786@gmail.com</div>
                  </div>
                </a>
              </div>

              <div className="lg:col-span-7">
                <ContactInquiryForm />
              </div>
            </div>
          </div>
        </section>

        {/* 7. Bottom CTA Banner (Target #reward style) */}
        <section className="im-band border-b-0">
          <div className="container">
            <div className="im-cta-banner">
              <div className="space-y-1.5">
                <h2 className="text-xl sm:text-2xl font-bold text-[var(--color-ink)]">
                  Ready to upgrade your institute operations?
                </h2>
                <p className="text-sm text-[var(--color-accent)]">
                  Pick a subscription plan or sign in to manage students, receipts, and reports today.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a href="#pricing" className="btn-primary min-h-[44px] px-6">
                  <span>View Pricing Plans</span>
                  <ArrowUpRight size={16} />
                </a>
                <Link href="/login" className="btn-quiet min-h-[44px] px-5">
                  <span>Portal Login</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 8. Multi-Column SaaS Footer with Social Links (Target Layout + Dashboard Dark Theme) */}
      <footer className="im-footer">
        <div className="container space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 space-y-3">
              <Link href="/" className="inline-flex items-center gap-2.5 no-underline">
                <span className="w-8 h-8 rounded-[9px] bg-[var(--color-accent)] text-[var(--color-accent-ink)] flex items-center justify-center font-bold text-xs">
                  IM
                </span>
                <span className="font-[family-name:var(--font-display)] font-bold text-base text-[var(--color-ink)]">
                  Institute Manager
                </span>
              </Link>
              <p className="text-xs text-[var(--color-muted)] max-w-[28ch] leading-relaxed">
                Multi-tenant institute operations software for admissions, serial fee receipts, dues, and analytics.
              </p>
            </div>

            <div className="lg:col-span-2 space-y-2.5">
              <div className="text-xs font-semibold text-[var(--color-ink)]">Product</div>
              <nav aria-label="Product links" className="flex flex-col gap-2 text-xs">
                <a href="#features" className="text-[var(--color-muted)] hover:text-[var(--color-accent)] no-underline">
                  Features
                </a>
                <a href="#pricing" className="text-[var(--color-muted)] hover:text-[var(--color-accent)] no-underline">
                  Pricing
                </a>
                <Link href="/login" className="text-[var(--color-muted)] hover:text-[var(--color-accent)] no-underline">
                  Portal Login
                </Link>
              </nav>
            </div>

            <div className="lg:col-span-2 space-y-2.5">
              <div className="text-xs font-semibold text-[var(--color-ink)]">Company</div>
              <nav aria-label="Company links" className="flex flex-col gap-2 text-xs">
                <a href="#about" className="text-[var(--color-muted)] hover:text-[var(--color-accent)] no-underline">
                  About Us
                </a>
                <a href="#contact" className="text-[var(--color-muted)] hover:text-[var(--color-accent)] no-underline">
                  Contact Sales
                </a>
                <a href="#home" className="text-[var(--color-muted)] hover:text-[var(--color-accent)] no-underline">
                  Overview
                </a>
              </nav>
            </div>

            <div className="lg:col-span-2 space-y-2.5">
              <div className="text-xs font-semibold text-[var(--color-ink)]">Support</div>
              <nav aria-label="Support links" className="flex flex-col gap-2 text-xs">
                <a href="tel:+916388939189" className="text-[var(--color-muted)] hover:text-[var(--color-accent)] no-underline">
                  +91 63889 39189
                </a>
                <a href="mailto:suhelali72786@gmail.com" className="text-[var(--color-muted)] hover:text-[var(--color-accent)] no-underline">
                  Email Support
                </a>
              </nav>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <div className="text-xs font-semibold text-[var(--color-ink)]">Follow Us</div>
              <div className="flex flex-wrap items-center gap-2" role="list" aria-label="Social links">
                <a
                  role="listitem"
                  href="https://github.com/suhel6388/ice-dashboard"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub repository"
                  className="im-social-btn"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2C6.48 2 2 6.48 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21.5c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z" />
                  </svg>
                </a>
                <a
                  role="listitem"
                  href="https://www.linkedin.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  className="im-social-btn"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
                  </svg>
                </a>
                <a
                  role="listitem"
                  href="https://www.youtube.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube"
                  className="im-social-btn"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M21.58 7.19c-.23-.86-.91-1.54-1.77-1.77C18.25 5 12 5 12 5s-6.25 0-7.81.42c-.86.23-1.54.91-1.77 1.77C2 8.75 2 12 2 12s0 3.25.42 4.81c.23.86.91 1.54 1.77 1.77C5.75 19 12 19 12 19s6.25 0 7.81-.42c.86-.23 1.54-.91 1.77-1.77C22 15.25 22 12 22 12s0-3.25-.42-4.81ZM10 15V9l5.2 3L10 15Z" />
                  </svg>
                </a>
                <Link
                  role="listitem"
                  href="/login"
                  aria-label="Web Portal"
                  className="im-social-btn"
                >
                  <Globe size={15} />
                </Link>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--color-muted)]">
            <span>Institute Manager Multi-Tenant Platform</span>
            <span>Dark and Light Theme Support</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
