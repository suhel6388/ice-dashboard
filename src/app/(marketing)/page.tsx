import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Check, Clock, Users, Wallet } from "lucide-react";
import { ATTENDANCE_BATCHES, INSTITUTE_INFO } from "@/lib/constants";
import { CourseCatalogue } from "@/components/landing/CourseCatalogue";
import { PortalSwitcher } from "@/components/landing/PortalSwitcher";
import {
  FadeInUp,
  GlassBentoCard,
  ScrollReveal,
} from "@/components/motion/MotionPrimitives";
import "./landing.css";

const FAQS = [
  {
    q: "How are student IDs generated during admission?",
    a: "Each admitted student receives a sequential institute ID prefixed with the admission year, such as ICE20261, paired with a printable A4 registration form.",
  },
  {
    q: "Can course fees be paid in monthly installments?",
    a: "Yes. Remaining fees are divided into monthly installments at admission, and every receipt settles installments in chronological order.",
  },
  {
    q: "How does daily check-in and check-out attendance work?",
    a: "Front-desk staff check students in by student ID on arrival and check them out on departure, calculating exact session duration per batch.",
  },
  {
    q: "Who can access the dashboard and staff portal?",
    a: "Administrators access analytics, Excel reports, and staff role management; front-desk staff handle admissions, fee receipts, and attendance check-ins.",
  },
];

const MINI_BARS = [
  { label: "M", height: 46 },
  { label: "T", height: 64 },
  { label: "W", height: 78 },
  { label: "T", height: 58 },
  { label: "F", height: 86 },
  { label: "S", height: 96 },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen text-[var(--color-ink)]">
      {/* Floating Glass Pill Navigation */}
      <header className="glass-nav-wrap">
        <div className="container flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 no-underline shrink-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#7c5cfc] to-[#4c2fe0] p-0.5 shadow-md overflow-hidden">
              <Image
                src="/ice_logo.jpg"
                alt=""
                width={36}
                height={36}
                className="w-full h-full object-cover rounded-[14px]"
              />
            </div>
            <div>
              <div className="font-[family-name:var(--font-display)] font-bold text-lg leading-tight text-[var(--color-ink)]">
                {INSTITUTE_INFO.shortName}
              </div>
              <div className="text-[11px] font-medium text-[var(--color-muted)]">
                Bhopa Bazar, Chauri Chaura
              </div>
            </div>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-1 glass-pill p-1.5"
          >
            <a href="#lab" className="px-4 py-2 rounded-full text-sm font-medium text-[var(--color-ink-2)] hover:bg-[#221a58] hover:text-white transition-colors no-underline">
              Campus Lab
            </a>
            <a href="#courses" className="px-4 py-2 rounded-full text-sm font-medium text-[var(--color-ink-2)] hover:bg-[#221a58] hover:text-white transition-colors no-underline">
              Courses
            </a>
            <a href="#portal" className="px-4 py-2 rounded-full text-sm font-medium text-[var(--color-ink-2)] hover:bg-[#221a58] hover:text-white transition-colors no-underline">
              Portal
            </a>
            <a href="#schedule" className="px-4 py-2 rounded-full text-sm font-medium text-[var(--color-ink-2)] hover:bg-[#221a58] hover:text-white transition-colors no-underline">
              Schedule
            </a>
            <a href="#questions" className="px-4 py-2 rounded-full text-sm font-medium text-[var(--color-ink-2)] hover:bg-[#221a58] hover:text-white transition-colors no-underline">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link href="/login" className="btn-primary">
              <span>Portal Login</span>
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero with Glassmorphic Bento Preview */}
        <section className="glass-hero">
          <div className="container grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <FadeInUp className="lg:col-span-5 space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-pill text-xs font-semibold text-[#5b38e6]">
                <span className="w-2 h-2 rounded-full bg-[#6f4df6]" />
                <span>ICE Computer Institute, Gorakhpur</span>
              </div>

              <h1 className="text-4xl sm:text-5xl xl:text-[3.5rem] font-extrabold tracking-tight leading-[1.06] text-[var(--color-ink)]">
                Welcome to <span className="text-[#6f4df6]">ICE Computer</span>
              </h1>

              <p className="text-base sm:text-lg text-[var(--color-muted)] max-w-[44ch] leading-relaxed">
                Practical diplomas, transparent fee installments, and live lab check-in attendance built for students and staff in Bhopa Bazar.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link href="/login" className="btn-primary min-h-[48px] px-6">
                  <span>Open Institute Portal</span>
                  <ArrowUpRight size={16} />
                </Link>
                <a href="#courses" className="btn-quiet min-h-[48px] px-6">
                  Explore Courses
                </a>
              </div>

              {/* Peoplexio-style horizontal pill strip */}
              <div className="pt-2 flex flex-wrap items-center gap-2.5">
                <span className="px-3.5 py-1.5 rounded-full bg-[#221a58] text-white text-xs font-semibold">
                  ADCA · 12M
                </span>
                <span className="px-3.5 py-1.5 rounded-full bg-[#6f4df6] text-white text-xs font-semibold">
                  Tally Prime
                </span>
                <span className="px-3.5 py-1.5 rounded-full glass-pill text-xs font-medium text-[var(--color-ink)]">
                  O Level &amp; Python
                </span>
              </div>
            </FadeInUp>

            {/* Right: Bento Showcase matching uploaded visual */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-12 gap-4">
              {/* Top Left: Campus Photo with Frosted Glass Badge */}
              <GlassBentoCard delay={0.08} className="sm:col-span-6 p-2.5">
                <div className="glass-photo-frame h-[230px]">
                  <img
                    src="/images/campus/cm-deep-ellum-12122018-28-1-1920.jpg"
                    width={1920}
                    height={1280}
                    alt="Students practicing together on laptops"
                    className="w-full h-full object-cover"
                    fetchPriority="high"
                  />
                  <div className="glass-photo-caption">
                    <div>
                      <div className="text-sm font-bold text-[var(--color-ink)]">
                        Bhopa Bazar Lab
                      </div>
                      <div className="text-xs text-[var(--color-muted)]">
                        Mon – Sat Practicals
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-[#221a58] text-white font-[family-name:var(--font-outlier)] text-[11px] font-semibold">
                      4 Batches
                    </span>
                  </div>
                </div>
              </GlassBentoCard>

              {/* Top Right: Violet Pill Bar Preview */}
              <GlassBentoCard delay={0.14} className="sm:col-span-6 p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-[var(--color-ink)]">
                      Batch Attendance
                    </div>
                    <div className="text-xs text-[var(--color-muted)]">
                      Check-in / Check-out
                    </div>
                  </div>
                  <span className="w-8 h-8 rounded-full bg-[#ebe6ff] text-[#6f4df6] inline-flex items-center justify-center">
                    <Clock size={16} />
                  </span>
                </div>

                <div className="mt-4 flex items-end justify-between gap-2 h-[120px] pt-2">
                  {MINI_BARS.map((bar) => (
                    <div key={bar.label + bar.height} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                      <div
                        className="w-3.5 rounded-full bg-gradient-to-b from-[#8b5cf6] to-[#5b38e6]"
                        style={{ height: `${bar.height}%` }}
                      />
                      <span className="text-[11px] font-medium text-[var(--color-muted)]">
                        {bar.label}
                      </span>
                    </div>
                  ))}
                </div>
              </GlassBentoCard>

              {/* Bottom Left: Fee & Receipt Card */}
              <GlassBentoCard delay={0.2} className="sm:col-span-5 p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[var(--color-ink)]">
                    Fee Receipts
                  </span>
                  <span className="w-8 h-8 rounded-full bg-[#f9e8be] text-[#5a4312] inline-flex items-center justify-center">
                    <Wallet size={15} />
                  </span>
                </div>
                <div className="mt-4 space-y-2.5">
                  <div className="p-2.5 rounded-2xl bg-[#f9e8be]/70 flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#5a4312]">Receipt #1001</span>
                    <span className="font-[family-name:var(--font-outlier)] font-semibold text-[#5a4312]">
                      UPI · Paid
                    </span>
                  </div>
                  <div className="p-2.5 rounded-2xl bg-[#ebe6ff]/80 flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#221a58]">Installment FIFO</span>
                    <span className="font-[family-name:var(--font-outlier)] font-semibold text-[#6f4df6]">
                      A6 PDF
                    </span>
                  </div>
                </div>
              </GlassBentoCard>

              {/* Bottom Right: Midnight Indigo Dark Bento Panel */}
              <GlassBentoCard dark delay={0.26} className="sm:col-span-7 p-5">
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <span className="text-sm font-semibold text-white">
                    Live Lab Queue
                  </span>
                  <span className="font-[family-name:var(--font-outlier)] text-xs text-[#c4b5fd]">
                    Sample Desk
                  </span>
                </div>
                <div className="mt-3 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-[#7c5cfc] text-white inline-flex items-center justify-center">
                        <Check size={12} />
                      </span>
                      <span className="text-white/90 font-medium">ICE20261 · Morning Check-In</span>
                    </div>
                    <span className="font-[family-name:var(--font-outlier)] text-white/60">08:02</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-[#7c5cfc] text-white inline-flex items-center justify-center">
                        <Check size={12} />
                      </span>
                      <span className="text-white/90 font-medium">ICE20262 · Forenoon Lab</span>
                    </div>
                    <span className="font-[family-name:var(--font-outlier)] text-[#c4b5fd]">In Lab</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="w-5 h-5 rounded-full border border-white/40 inline-flex items-center justify-center" />
                      <span className="text-white/75">ICE20263 · Check-Out Pending</span>
                    </div>
                    <span className="font-[family-name:var(--font-outlier)] text-white/60">14:00</span>
                  </div>
                </div>
              </GlassBentoCard>
            </div>
          </div>
        </section>

        {/* Campus Lab Showcase */}
        <section id="lab" className="glass-section">
          <div className="container">
            <ScrollReveal className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="text-3xl sm:text-4xl font-bold text-[var(--color-ink)]">
                  Inside the training floor
                </h2>
                <p className="mt-2 text-[var(--color-muted)] max-w-[54ch]">
                  Four scheduled batches six days a week across office accounting, Tally Prime, Python, and web design.
                </p>
              </div>
              <span className="glass-pill px-4 py-2 text-xs font-semibold text-[#5b38e6] inline-flex items-center gap-2">
                <Users size={14} />
                <span>Mon to Sat · 07:30 to 18:30</span>
              </span>
            </ScrollReveal>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <ScrollReveal delay={0.05} className="lg:col-span-7 glass-panel p-3">
                <div className="glass-photo-frame h-[300px] sm:h-[340px]">
                  <img
                    src="/images/campus/cowork-videmonte-1920.jpg"
                    width={1920}
                    height={1440}
                    alt="Bright computer study room with long timber tables and chairs"
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="glass-photo-caption">
                    <span className="font-semibold text-sm text-[var(--color-ink)]">
                      Guided classroom and lab workstations
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#221a58] text-white text-xs font-semibold">
                      Bhopa Bazar
                    </span>
                  </div>
                </div>
              </ScrollReveal>

              <ScrollReveal delay={0.12} className="lg:col-span-5 glass-panel p-3">
                <div className="glass-photo-frame h-[300px] sm:h-[340px]">
                  <img
                    src="/images/campus/backlit-keyboard-1920.jpg"
                    width={1920}
                    height={1080}
                    alt="Hands on a backlit laptop keyboard during coding practice"
                    className="w-full h-full object-cover"
                    style={{ objectPosition: "50% 60%" }}
                    loading="lazy"
                  />
                  <div className="glass-photo-caption">
                    <span className="font-semibold text-sm text-[var(--color-ink)]">
                      Python, O Level &amp; Web Design
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#6f4df6] text-white text-xs font-semibold">
                      Hands-on
                    </span>
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* Course Catalogue */}
        <section id="courses" className="glass-section">
          <div className="container">
            <ScrollReveal className="mb-6">
              <h2 className="text-3xl sm:text-4xl font-bold text-[var(--color-ink)]">
                Course catalogue
              </h2>
              <p className="mt-2 text-[var(--color-muted)] max-w-[54ch]">
                Filter programs by duration to compare syllabus scope and enroll at the desk.
              </p>
            </ScrollReveal>

            <CourseCatalogue />
          </div>
        </section>

        {/* Portal Switcher */}
        <section id="portal" className="glass-section">
          <div className="container">
            <ScrollReveal className="mb-6">
              <h2 className="text-3xl sm:text-4xl font-bold text-[var(--color-ink)]">
                Admissions, receipts, and check-ins
              </h2>
              <p className="mt-2 text-[var(--color-muted)] max-w-[54ch]">
                One connected glassmorphic portal for student IDs, installment settlement, and daily lab attendance.
              </p>
            </ScrollReveal>

            <PortalSwitcher />
          </div>
        </section>

        {/* Midnight Indigo Schedule Card */}
        <section id="schedule" className="glass-section">
          <div className="container">
            <ScrollReveal className="glass-panel-dark p-8 sm:p-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                <div className="lg:col-span-5">
                  <span className="inline-flex px-3.5 py-1 rounded-full bg-white/10 text-[#c4b5fd] text-xs font-semibold mb-4">
                    Campus Schedule
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-bold text-white">
                    Six days a week in Bhopa Bazar
                  </h2>
                  <p className="mt-4 text-white/75 leading-relaxed">
                    Visit {INSTITUTE_INFO.name} at {INSTITUTE_INFO.addressLine1},{" "}
                    {INSTITUTE_INFO.addressLine2} for syllabus guidance and admission forms.
                  </p>

                  <dl className="mt-6 space-y-2.5 border-t border-white/15 pt-4 text-sm">
                    <div className="flex justify-between gap-4">
                      <dt className="text-white/65">Primary Desk</dt>
                      <dd className="font-[family-name:var(--font-outlier)] text-white font-semibold">
                        {INSTITUTE_INFO.phonePrimary}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-white/65">Admission Helpline</dt>
                      <dd className="font-[family-name:var(--font-outlier)] text-white font-semibold">
                        {INSTITUTE_INFO.phoneAdmission}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-7">
                    <Link
                      href="/login"
                      className="inline-flex items-center gap-2 min-h-[46px] px-6 rounded-full bg-[#7c5cfc] hover:bg-[#6f4df6] text-white font-semibold text-sm no-underline transition-colors"
                    >
                      <span>Sign In to Portal</span>
                      <ArrowUpRight size={16} />
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {ATTENDANCE_BATCHES.map((batch, idx) => {
                    const [name, time] = batch.split(" (");
                    const isWarm = idx % 2 === 1;
                    return (
                      <div
                        key={batch}
                        className={`p-5 rounded-2xl border ${
                          isWarm
                            ? "bg-[#f9e8be] text-[#3f2e08] border-[#f9e8be]"
                            : "bg-white/10 text-white border-white/15"
                        }`}
                      >
                        <div className="text-xs font-semibold opacity-75">
                          Batch 0{idx + 1}
                        </div>
                        <div className="mt-1 text-lg font-bold">{name}</div>
                        <div className="mt-2 font-[family-name:var(--font-outlier)] text-sm opacity-90">
                          {time?.replace(")", "")}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* FAQ */}
        <section id="questions" className="glass-section">
          <div className="container">
            <ScrollReveal className="mb-8">
              <h2 className="text-3xl sm:text-4xl font-bold text-[var(--color-ink)]">
                First-visit questions
              </h2>
              <p className="mt-2 text-[var(--color-muted)]">
                Clear details on admissions, installment plans, and daily attendance tracking.
              </p>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {FAQS.map((item, idx) => (
                <ScrollReveal key={item.q} delay={idx * 0.05} className="glass-panel p-6">
                  <h3 className="text-lg font-bold text-[var(--color-ink)]">{item.q}</h3>
                  <p className="mt-2 text-sm text-[var(--color-muted)] leading-relaxed">{item.a}</p>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Rounded Glass Footer */}
      <footer className="pb-10 pt-6">
        <div className="container">
          <div className="glass-panel p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-6 border-b border-[var(--color-rule)]">
              <div>
                <div className="font-[family-name:var(--font-display)] font-bold text-xl text-[var(--color-ink)]">
                  {INSTITUTE_INFO.name}
                </div>
                <p className="mt-2 text-sm text-[var(--color-muted)]">
                  {INSTITUTE_INFO.addressLine1}, {INSTITUTE_INFO.addressLine2}
                </p>
                <p className="mt-2 font-[family-name:var(--font-outlier)] text-sm font-semibold text-[#6f4df6]">
                  {INSTITUTE_INFO.phonePrimary}
                </p>
              </div>

              <div>
                <p className="font-semibold text-sm text-[var(--color-ink)] mb-3">Explore</p>
                <ul className="space-y-2 list-none p-0 m-0 text-sm text-[var(--color-muted)]">
                  <li><a href="#lab" className="hover:text-[var(--color-accent)] no-underline">Campus Lab</a></li>
                  <li><a href="#courses" className="hover:text-[var(--color-accent)] no-underline">Course Catalogue</a></li>
                  <li><a href="#portal" className="hover:text-[var(--color-accent)] no-underline">Portal Preview</a></li>
                  <li><a href="#schedule" className="hover:text-[var(--color-accent)] no-underline">Batch Schedule</a></li>
                </ul>
              </div>

              <div>
                <p className="font-semibold text-sm text-[var(--color-ink)] mb-3">Institute Portal</p>
                <ul className="space-y-2 list-none p-0 m-0 text-sm text-[var(--color-muted)]">
                  <li><Link href="/login" className="hover:text-[var(--color-accent)] no-underline">Administrator Login</Link></li>
                  <li><Link href="/login" className="hover:text-[var(--color-accent)] no-underline">Desk Operator Login</Link></li>
                  <li><a href="#questions" className="hover:text-[var(--color-accent)] no-underline">Admission FAQ</a></li>
                </ul>
              </div>
            </div>

            <p className="pt-4 text-xs text-[var(--color-muted)]" data-credits="true">
              Photographs:{" "}
              <a href="https://commons.wikimedia.org/wiki/File:CM_Deep_Ellum_12122018-28_(1).jpg">
                Thecommondesk
              </a>{" "}
              (CC BY-SA 4.0, Wikimedia Commons),{" "}
              <a href="https://commons.wikimedia.org/wiki/File:Cowork_Videmonte.jpg">
                Hipersyl
              </a>{" "}
              (CC BY-SA 4.0, Wikimedia Commons),{" "}
              <a href="https://commons.wikimedia.org/wiki/File:Backlit_keyboard.jpg">
                Colin
              </a>{" "}
              (CC BY-SA 4.0, Wikimedia Commons).
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
