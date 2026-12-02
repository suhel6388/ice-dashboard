import Link from "next/link";
import Image from "next/image";
import { ATTENDANCE_BATCHES, INSTITUTE_INFO } from "@/lib/constants";
import { CourseCatalogue } from "@/components/landing/CourseCatalogue";
import { PortalSwitcher } from "@/components/landing/PortalSwitcher";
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

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)]">
      {/* Slab Navigation */}
      <header className="terrazzo-nav">
        <div className="container terrazzo-nav__inner">
          <Link href="/" className="terrazzo-brand" aria-label="ICE Computer Institute Home">
            <Image
              src="/ice_logo.jpg"
              alt=""
              width={36}
              height={36}
              className="object-cover border-2 border-[var(--color-ink)]"
            />
            <span>{INSTITUTE_INFO.name}</span>
          </Link>

          <nav aria-label="Primary">
            <ul className="terrazzo-nav__links">
              <li><a href="#lab">Campus Lab</a></li>
              <li><a href="#courses">Courses</a></li>
              <li><a href="#portal">Portal</a></li>
              <li><a href="#schedule">Schedule</a></li>
              <li><a href="#questions">Questions</a></li>
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login" className="btn-primary">
              Portal Login
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Stage */}
        <section className="terrazzo-hero">
          <div className="container terrazzo-hero__grid">
            <div>
              <h1 className="terrazzo-hero__title">
                Learn real computing in Bhopa Bazar.
              </h1>
              <p className="terrazzo-hero__lead">
                Career diplomas, transparent installment ledgers, and daily lab check-ins at Chauri Chaura.
              </p>
              <div className="terrazzo-hero__actions">
                <Link href="/login" className="btn-primary">
                  Open Institute Portal
                </Link>
                <a href="#courses" className="btn-quiet">
                  Browse Course Index
                </a>
              </div>
            </div>

            <article className="terrazzo-card">
              <div
                className="terrazzo-card__photo"
                data-slot="hero"
                data-alt="Students working on laptops in a sunlit computer lab"
              >
                <img
                  src="/images/campus/cm-deep-ellum-12122018-28-1-1920.jpg"
                  width={1920}
                  height={1280}
                  alt="Students practicing together on laptops by bright studio windows"
                  fetchPriority="high"
                />
              </div>
              <div className="terrazzo-card__bar">
                <span className="font-[family-name:var(--font-body)] font-medium text-base text-[var(--color-ink)]">
                  Practical Batch Sessions, Chauri Chaura
                </span>
                <span className="terrazzo-code">ICE-LAB-01</span>
              </div>
            </article>
          </div>
        </section>

        {/* Asymmetrical Campus Lab Pair */}
        <section id="lab" className="terrazzo-section">
          <div className="container">
            <div className="terrazzo-head-split">
              <h2>Inside the training floor</h2>
              <p className="lead text-[var(--color-ink-2)]">
                Four scheduled batches six days a week across office accounting, Tally Prime, Python, and web design.
              </p>
            </div>

            <div className="terrazzo-lab-pair">
              <article className="terrazzo-card">
                <div
                  className="terrazzo-card__photo"
                  data-slot="lab-workstations"
                  data-alt="Long training room tables and individual desk seating"
                >
                  <img
                    src="/images/campus/cowork-videmonte-1920.jpg"
                    width={1920}
                    height={1440}
                    alt="Bright computer study room with long timber tables and chairs"
                    loading="lazy"
                  />
                </div>
                <div className="terrazzo-card__bar">
                  <span className="font-[family-name:var(--font-body)] font-medium text-base text-[var(--color-ink)]">
                    Guided classroom and lab workstations
                  </span>
                  <span className="terrazzo-code">MON TO SAT</span>
                </div>
              </article>

              <article className="terrazzo-card">
                <div
                  className="terrazzo-card__photo terrazzo-card__photo--tall"
                  data-slot="lab-coding"
                  data-alt="Hands typing on a backlit keyboard during evening coding practice"
                >
                  <img
                    src="/images/campus/backlit-keyboard-1920.jpg"
                    width={1920}
                    height={1080}
                    alt="Hands on a backlit laptop keyboard during coding practice"
                    style={{ objectPosition: "50% 60%" }}
                    loading="lazy"
                  />
                </div>
                <div className="terrazzo-card__bar">
                  <span className="font-[family-name:var(--font-body)] font-medium text-base text-[var(--color-ink)]">
                    Hands-on Python, O Level, and Web Design
                  </span>
                  <span className="terrazzo-code">07:30 TO 18:30</span>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Course Catalogue Specification Table */}
        <section id="courses" className="terrazzo-section well-surface">
          <div className="container">
            <div className="terrazzo-head-split">
              <h2>Course catalogue, by code</h2>
              <p className="lead text-[var(--color-ink-2)]">
                Filter programs by duration to compare curriculum scope and enroll at the desk.
              </p>
            </div>

            <CourseCatalogue />
          </div>
        </section>

        {/* Portal Switcher Section */}
        <section id="portal" className="terrazzo-section">
          <div className="container">
            <div className="terrazzo-head-split">
              <h2>Admissions, receipts, and check-ins</h2>
              <p className="lead text-[var(--color-ink-2)]">
                One connected system for student IDs, installment settlement, and daily lab attendance.
              </p>
            </div>

            <PortalSwitcher />
          </div>
        </section>

        {/* Campus Schedule Ink Band */}
        <section id="schedule" className="terrazzo-ink-band">
          <div className="container">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5">
                <h2 className="font-[family-name:var(--font-display)] font-bold text-4xl sm:text-5xl">
                  Six days a week in Bhopa Bazar
                </h2>
                <p className="mt-4 text-[var(--color-paper-2)] leading-relaxed">
                  Visit {INSTITUTE_INFO.name} at {INSTITUTE_INFO.addressLine1},{" "}
                  {INSTITUTE_INFO.addressLine2} for syllabus guidance and admission forms.
                </p>

                <dl className="mt-6 space-y-2 border-t border-[var(--color-ink-2)] pt-4">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[var(--color-paper-3)]">Primary Desk</dt>
                    <dd className="font-[family-name:var(--font-outlier)] text-[var(--color-plate)]">
                      {INSTITUTE_INFO.phonePrimary}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[var(--color-paper-3)]">Admission Helpline</dt>
                    <dd className="font-[family-name:var(--font-outlier)] text-[var(--color-plate)]">
                      {INSTITUTE_INFO.phoneAdmission}
                    </dd>
                  </div>
                </dl>

                <div className="mt-8">
                  <Link href="/login" className="btn-plate">
                    Sign In to Portal
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 border-t-2 border-[var(--color-plate)]">
                {ATTENDANCE_BATCHES.map((batch) => {
                  const [name, time] = batch.split(" (");
                  return (
                    <div
                      key={batch}
                      className="flex items-baseline justify-between py-4 border-b border-[var(--color-ink-2)]"
                    >
                      <span className="font-[family-name:var(--font-body)] font-medium text-lg text-[var(--color-plate)]">
                        {name}
                      </span>
                      <span className="font-[family-name:var(--font-outlier)] text-base text-[var(--color-paper-2)]">
                        {time?.replace(")", "")}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Conversational FAQ */}
        <section id="questions" className="terrazzo-section--l">
          <div className="container">
            <div className="terrazzo-head-split">
              <h2>First-visit questions</h2>
              <p className="lead text-[var(--color-ink-2)]">
                Clear details on admissions, installment plans, and daily attendance tracking.
              </p>
            </div>

            <div>
              {FAQS.map((item) => (
                <div key={item.q} className="terrazzo-faq-row">
                  <h3 className="text-xl font-bold text-[var(--color-ink)]">{item.q}</h3>
                  <p className="text-[var(--color-ink-2)] leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Mast Footer */}
      <footer className="terrazzo-footer">
        <div className="container">
          <div className="terrazzo-footer__mast">{INSTITUTE_INFO.name}</div>

          <div className="terrazzo-footer__cols">
            <div>
              <p className="font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-ink)] mb-3">
                Campus
              </p>
              <p className="text-sm text-[var(--color-muted)]">{INSTITUTE_INFO.addressLine1}</p>
              <p className="text-sm text-[var(--color-muted)]">{INSTITUTE_INFO.addressLine2}</p>
              <p className="mt-2 font-[family-name:var(--font-outlier)] text-sm text-[var(--color-ink)]">
                {INSTITUTE_INFO.phonePrimary}
              </p>
            </div>

            <div>
              <p className="font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-ink)] mb-3">
                Explore
              </p>
              <ul className="space-y-2 list-none p-0 m-0 text-sm">
                <li><a href="#lab">Campus Lab</a></li>
                <li><a href="#courses">Course Catalogue</a></li>
                <li><a href="#portal">Portal Preview</a></li>
                <li><a href="#schedule">Batch Schedule</a></li>
              </ul>
            </div>

            <div>
              <p className="font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-ink)] mb-3">
                Institute Portal
              </p>
              <ul className="space-y-2 list-none p-0 m-0 text-sm">
                <li><Link href="/login">Administrator Login</Link></li>
                <li><Link href="/login">Desk Operator Login</Link></li>
                <li><a href="#questions">Admission FAQ</a></li>
              </ul>
            </div>
          </div>

          <p className="pt-4 border-t border-[var(--color-rule)] text-xs text-[var(--color-muted)]" data-credits="true">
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
      </footer>
    </div>
  );
}
