"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { BrandLogo } from "@/components/ui/BrandLogo";
import {
  ArrowRight,
  BarChart3,
  Bell,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Play,
  Receipt,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
  X,
} from "lucide-react";

const EASE = [0.16, 1, 0.3, 1] as const;

export function HeroLaptopStage() {
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <>
      <div className="relative overflow-hidden pt-8 pb-12 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24">
        {/* Atmospheric Glowing Campus Silhouette + Violet Halo behind Laptop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute right-[-6%] top-[-10%] w-[min(92vw,780px)] h-[360px] sm:h-[560px] opacity-20 mix-blend-screen [mask-image:radial-gradient(closest-side,black_30%,transparent_100%)]">
            <Image
              src="/images/campus/cm-deep-ellum-12122018-28-1-1920.jpg"
              alt=""
              fill
              className="object-cover"
              priority
            />
          </div>
          <div className="absolute right-[8%] top-[12%] w-[min(85vw,520px)] h-[300px] sm:h-[420px] rounded-full bg-[#7C5CFC]/20 blur-[110px]" />
          <div className="absolute left-[10%] bottom-[-10%] w-[min(80vw,420px)] h-[220px] sm:h-[280px] rounded-full bg-[#6366F1]/15 blur-[100px]" />
        </div>

        <div className="container relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column: Badge, Display Headline, Copy, Dual Pill CTAs, Trust Line */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="lg:col-span-5 space-y-5 sm:space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[var(--color-rule-2)] bg-[#131733]/80 text-xs font-medium text-[#CBD5E1] shadow-[0_0_24px_-6px_rgba(124,92,252,0.5)]">
              <Sparkles size={13} className="text-[#A78BFA]" />
              <span>Smart &middot; Secure &middot; Multi-Tenant</span>
            </div>

            <h1
              className="font-[family-name:var(--font-display)] font-bold tracking-tight text-[var(--color-ink)] leading-[1.05]"
              style={{ fontSize: "var(--text-display)" }}
            >
              Smart Institute{" "}
              <span className="block sm:inline">
                Management{" "}
                <span className="bg-gradient-to-r from-[#8B5CF6] via-[#A78BFA] to-[#818CF8] bg-clip-text text-transparent">
                  Software
                </span>
              </span>
            </h1>

            <p className="text-[var(--text-lead)] text-[var(--color-ink-2)] max-w-[48ch] leading-relaxed">
              Manage admissions, student records, serial fee receipts, dues, and attendance — all
              in one fast cloud dashboard.
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5 pt-1">
              <a href="#pricing" className="btn-primary min-h-[48px] px-6 text-sm w-full sm:w-auto">
                <span>Explore Plans</span>
                <ArrowRight size={16} />
              </a>

              <button
                type="button"
                onClick={() => setDemoOpen(true)}
                className="btn-quiet min-h-[48px] px-6 text-sm w-full sm:w-auto"
              >
                <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center">
                  <Play size={10} fill="currentColor" />
                </span>
                <span>Watch Overview</span>
              </button>
            </div>

            <div className="pt-3 flex flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:gap-3 text-xs text-[var(--color-ink-2)]">
              <div className="flex items-center -space-x-2">
                {["SA", "IA", "ST"].map((tag, i) => (
                  <span
                    key={tag}
                    className={`w-7 h-7 rounded-full border-2 border-[#070814] flex items-center justify-center text-[10px] font-bold text-white ${
                      i === 0
                        ? "bg-[#6366F1]"
                        : i === 1
                          ? "bg-[#7C5CFC]"
                          : "bg-[#22C55E]"
                    }`}
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <span className="inline-flex items-center gap-1.5 text-[var(--color-muted)]">
                <ShieldCheck size={15} className="text-[#22C55E]" />
                <span>Built for Coaching Centres &amp; Computer Institutes</span>
              </span>
            </div>
          </motion.div>

          {/* Right Column: Tilted Sleek Laptop Dashboard Mockup + 3 Floating Glass Cards */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.12, ease: EASE }}
            className="lg:col-span-7 relative pt-2 pb-2 sm:pt-6 sm:pb-4 sm:px-3 lg:px-0 lg:py-4"
          >
            {/* Floating Badge Top-Left */}
            <motion.div
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              className="hidden sm:flex absolute -top-2 left-[12%] z-20 items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border border-[#818CF8]/30 bg-[#121530]/90 backdrop-blur-xl shadow-[0_14px_32px_rgba(0,0,0,0.6)]"
            >
              <span className="w-8 h-8 rounded-xl bg-[#22C55E]/15 text-[#22C55E] flex items-center justify-center">
                <TrendingUp size={16} />
              </span>
              <div>
                <div className="text-xs font-bold text-white">Auto #0001..N</div>
                <div className="text-[10px] text-[#94A3B8]">Serial Fee Receipts</div>
              </div>
            </motion.div>

            {/* Floating Badge Top-Right */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 5.2, delay: 0.6, repeat: Infinity, ease: "easeInOut" }}
              className="hidden sm:flex absolute top-6 -right-1 lg:-right-3 z-20 items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border border-[#818CF8]/30 bg-[#121530]/90 backdrop-blur-xl shadow-[0_14px_32px_rgba(0,0,0,0.6)]"
            >
              <span className="w-8 h-8 rounded-xl bg-[#6366F1]/20 text-[#A78BFA] flex items-center justify-center">
                <Users size={16} />
              </span>
              <div>
                <div className="text-xs font-bold text-white">Multi-Tenant</div>
                <div className="text-[10px] text-[#94A3B8]">Isolated Centres</div>
              </div>
            </motion.div>

            {/* Floating Badge Bottom-Left */}
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 4.8, delay: 0.3, repeat: Infinity, ease: "easeInOut" }}
              className="hidden sm:flex absolute bottom-6 -left-2 lg:-left-6 z-20 items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border border-[#818CF8]/30 bg-[#121530]/90 backdrop-blur-xl shadow-[0_14px_32px_rgba(0,0,0,0.6)]"
            >
              <span className="w-8 h-8 rounded-xl bg-[#7C5CFC]/25 text-[#C4B5FD] flex items-center justify-center">
                <GraduationCap size={16} />
              </span>
              <div>
                <div className="text-xs font-bold text-white">3 Role Tiers</div>
                <div className="text-[10px] text-[#94A3B8]">Super Admin &middot; Staff</div>
              </div>
            </motion.div>

            {/* Angled Laptop Display Container */}
            <div className="im-laptop-perspective">
              <div className="im-laptop-frame">
                {/* Screen Bezel */}
                <div className="im-laptop-screen">
                  <div className="grid grid-cols-12 min-h-[340px] sm:min-h-[370px] bg-[#F4F6FB] text-[#0F172A]">
                    {/* Bright Laptop Interior Sidebar (Matches Reference Laptop Preview Contrast) */}
                    <div className="hidden sm:flex sm:col-span-3 flex-col justify-between bg-[#FFFFFF] border-r border-[#E2E8F0] p-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 px-2 pb-3 mb-2 border-b border-[#E2E8F0]">
                          <BrandLogo size={26} />
                          <span className="font-bold text-[11px] truncate text-[#0F172A]">
                            Institute Manager
                          </span>
                        </div>

                        {[
                          { label: "Dashboard", icon: LayoutDashboard, active: true },
                          { label: "Students", icon: Users },
                          { label: "Fee Ledger", icon: Wallet },
                          { label: "Installments", icon: CalendarClock },
                          { label: "Attendance", icon: Clock },
                          { label: "Reports", icon: BarChart3 },
                          { label: "Settings", icon: Settings },
                        ].map((item) => {
                          const Icon = item.icon;
                          return (
                            <div
                              key={item.label}
                              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-[7px] text-[10px] font-medium ${
                                item.active
                                  ? "bg-gradient-to-r from-[#6366F1] to-[#7C5CFC] text-white font-semibold shadow-sm"
                                  : "text-[#64748B]"
                              }`}
                            >
                              <Icon size={12} />
                              <span>{item.label}</span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="text-[9px] text-[#64748B] px-2 pt-2 border-t border-[#E2E8F0]">
                        Tenant Isolated
                      </div>
                    </div>

                    {/* Laptop Screen Right Dashboard Content */}
                    <div className="col-span-12 sm:col-span-9 p-2.5 sm:p-3.5 space-y-2.5 sm:space-y-3 min-w-0">
                      {/* Mini Top Search Bar */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-[8px] bg-white border border-[#E2E8F0] text-[10px] text-[#64748B] flex-1 min-w-0 max-w-[200px]">
                          <Search size={11} className="shrink-0" />
                          <span className="truncate">Search student ID…</span>
                        </div>
                        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                          <span className="w-6 h-6 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center text-[#64748B]">
                            <Bell size={11} />
                          </span>
                          <span className="px-2 py-1 rounded-full bg-white border border-[#E2E8F0] text-[10px] font-semibold text-[#0F172A]">
                            Admin
                          </span>
                        </div>
                      </div>

                      {/* Mini 3 KPI Cards */}
                      <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5">
                        <div className="p-2 sm:p-2.5 rounded-[10px] bg-white border border-[#E2E8F0] min-w-0">
                          <div className="text-[8px] sm:text-[9px] text-[#64748B] truncate">Student Portal</div>
                          <div className="text-[11px] sm:text-sm font-bold text-[#0F172A] mt-0.5 truncate">
                            Auto IDs
                          </div>
                          <div className="text-[8px] sm:text-[9px] text-[#22C55E] font-semibold mt-0.5 truncate">
                            Active batches
                          </div>
                        </div>
                        <div className="p-2 sm:p-2.5 rounded-[10px] bg-white border border-[#E2E8F0] min-w-0">
                          <div className="text-[8px] sm:text-[9px] text-[#64748B] truncate">Serial Billing</div>
                          <div className="text-[11px] sm:text-sm font-bold text-[#0F172A] mt-0.5 truncate">
                            REC-0001
                          </div>
                          <div className="text-[8px] sm:text-[9px] text-[#6366F1] font-semibold mt-0.5 truncate">
                            FIFO settle
                          </div>
                        </div>
                        <div className="p-2 sm:p-2.5 rounded-[10px] bg-white border border-[#E2E8F0] min-w-0">
                          <div className="text-[8px] sm:text-[9px] text-[#64748B] truncate">Daily Attendance</div>
                          <div className="text-[11px] sm:text-sm font-bold text-[#0F172A] mt-0.5 truncate">
                            Live Log
                          </div>
                          <div className="text-[8px] sm:text-[9px] text-[#F59E0B] font-semibold mt-0.5 truncate">
                            Check In / Out
                          </div>
                        </div>
                      </div>

                      {/* Middle Row: Area Chart + Donut Status */}
                      <div className="grid grid-cols-12 gap-2.5">
                        <div className="col-span-12 md:col-span-7 p-3 rounded-[10px] bg-white border border-[#E2E8F0]">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-bold text-[#0F172A]">
                              Fee Collection Overview
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-[#0F172A] text-white text-[9px] font-semibold">
                              Monthly
                            </span>
                          </div>
                          <svg
                            viewBox="0 0 260 82"
                            className="w-full h-[76px]"
                            aria-hidden="true"
                          >
                            <defs>
                              <linearGradient id="heroCurveFill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#6366F1" stopOpacity="0.35" />
                                <stop offset="100%" stopColor="#6366F1" stopOpacity="0.02" />
                              </linearGradient>
                            </defs>
                            <path
                              d="M0 68 C 35 66, 52 44, 88 48 C 122 52, 138 30, 172 34 C 204 38, 224 14, 260 12 L 260 82 L 0 82 Z"
                              fill="url(#heroCurveFill)"
                            />
                            <path
                              d="M0 68 C 35 66, 52 44, 88 48 C 122 52, 138 30, 172 34 C 204 38, 224 14, 260 12"
                              fill="none"
                              stroke="#6366F1"
                              strokeWidth="2.5"
                            />
                            <circle cx="172" cy="34" r="4" fill="#6366F1" stroke="#FFFFFF" strokeWidth="2" />
                          </svg>
                        </div>

                        <div className="col-span-12 md:col-span-5 p-3 rounded-[10px] bg-white border border-[#E2E8F0] flex flex-col justify-between">
                          <span className="text-[10px] font-bold text-[#0F172A]">
                            Installment Status
                          </span>
                          <div className="flex items-center gap-2.5 my-1">
                            <svg width="56" height="56" viewBox="0 0 42 42" aria-hidden="true">
                              <circle cx="21" cy="21" r="15" fill="none" stroke="#E2E8F0" strokeWidth="5" />
                              <circle
                                cx="21"
                                cy="21"
                                r="15"
                                fill="none"
                                stroke="#6366F1"
                                strokeWidth="5"
                                strokeDasharray="62 38"
                                strokeDashoffset="25"
                              />
                              <circle
                                cx="21"
                                cy="21"
                                r="15"
                                fill="none"
                                stroke="#22C55E"
                                strokeWidth="5"
                                strokeDasharray="24 76"
                                strokeDashoffset="-37"
                              />
                              <circle
                                cx="21"
                                cy="21"
                                r="15"
                                fill="none"
                                stroke="#F59E0B"
                                strokeWidth="5"
                                strokeDasharray="14 86"
                                strokeDashoffset="-61"
                              />
                            </svg>
                            <div className="space-y-1 text-[9px] text-[#475569]">
                              <div className="flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-[#6366F1]" />
                                <span>Settled</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
                                <span>Current Due</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
                                <span>Overdue</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Bottom Mini Activities */}
                      <div className="p-2.5 rounded-[10px] bg-white border border-[#E2E8F0] space-y-1.5">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="font-bold text-[#0F172A]">Recent Activities</span>
                          <span className="text-[#6366F1] font-semibold">Live</span>
                        </div>
                        <div className="flex items-center justify-between gap-2 text-[9px] text-[#475569] pt-1 border-t border-[#F1F5F9]">
                          <span className="inline-flex items-center gap-1.5 min-w-0">
                            <FileText size={10} className="text-[#6366F1] shrink-0" />
                            <span className="truncate">A4 Admission Form generated with automatic Student ID</span>
                          </span>
                          <span className="text-[#22C55E] font-semibold shrink-0">Ready</span>
                        </div>
                        <div className="flex items-center justify-between gap-2 text-[9px] text-[#475569] pt-1 border-t border-[#F1F5F9]">
                          <span className="inline-flex items-center gap-1.5 min-w-0">
                            <Receipt size={10} className="text-[#22C55E] shrink-0" />
                            <span className="truncate">A5 Serial Fee Receipt issued &amp; installment settled</span>
                          </span>
                          <span className="text-[#6366F1] font-semibold shrink-0">PDF</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              {/* Metallic Laptop Bottom Base Lip */}
              <div className="im-laptop-base" aria-hidden="true" />
            </div>

            {/* Mobile-only Compact Highlight Pills (replaces floating badges hidden on xs) */}
            <div className="grid grid-cols-3 gap-2 sm:hidden mt-4">
              <div className="p-2.5 rounded-xl border border-[#818CF8]/25 bg-[#121530]/85 text-center space-y-0.5">
                <div className="text-[11px] font-bold text-white truncate">Auto #0001..N</div>
                <div className="text-[10px] text-[#94A3B8] truncate">Serial Receipts</div>
              </div>
              <div className="p-2.5 rounded-xl border border-[#818CF8]/25 bg-[#121530]/85 text-center space-y-0.5">
                <div className="text-[11px] font-bold text-white truncate">Multi-Tenant</div>
                <div className="text-[10px] text-[#94A3B8] truncate">Isolated Centres</div>
              </div>
              <div className="p-2.5 rounded-xl border border-[#818CF8]/25 bg-[#121530]/85 text-center space-y-0.5">
                <div className="text-[11px] font-bold text-white truncate">3 Role Tiers</div>
                <div className="text-[10px] text-[#94A3B8] truncate">Admin &amp; Staff</div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom Horizontal Highlights Bar (Matches Screenshot Footer of Hero) */}
        <div className="container relative z-10 mt-8 sm:mt-10 pt-6 border-t border-[var(--color-rule)]">
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:flex lg:flex-wrap items-center justify-center lg:justify-between gap-3.5 sm:gap-6 text-xs text-[var(--color-ink-2)]">
            <span className="inline-flex items-center gap-2">
              <LayoutDashboard size={15} className="text-[#A78BFA] shrink-0" />
              <span>Powerful Analytics Dashboard</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck size={15} className="text-[#A78BFA] shrink-0" />
              <span>Secure Tenant Isolation</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 size={15} className="text-[#A78BFA] shrink-0" />
              <span>Serial #1..N Receipt Engine</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <Clock size={15} className="text-[#A78BFA] shrink-0" />
              <span>1 to 12 Month Plans</span>
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Product Overview Modal */}
      <AnimatePresence>
        {demoOpen && (
          <div
            className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center bg-[var(--color-scrim)] p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Institute Manager Platform Overview"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.22 }}
              className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto sheet-surface p-5 sm:p-7 space-y-5"
            >
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--color-rule)]">
                <div>
                  <h3 className="text-lg font-bold text-[var(--color-ink)]">
                    Inside Institute Manager SaaS
                  </h3>
                  <p className="text-xs text-[var(--color-muted)] mt-1">
                    Three separate portals wired to one multi-tenant PostgreSQL database.
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close overview"
                  onClick={() => setDemoOpen(false)}
                  className="btn-quiet min-h-[34px] px-3 text-xs"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="well-surface p-4 space-y-1.5">
                  <div className="font-bold text-[#A78BFA]">1. Super Admin</div>
                  <p className="text-[var(--color-muted)] leading-relaxed">
                    Create tenant institutes, assign 1, 3, 6, 12 month or custom plans, and convert sales leads.
                  </p>
                </div>
                <div className="well-surface p-4 space-y-1.5">
                  <div className="font-bold text-[#22C55E]">2. Institute Admin</div>
                  <p className="text-[var(--color-muted)] leading-relaxed">
                    Full CRUD across students, courses, 6 analytics charts, Excel workbooks, receipts, and staff logins.
                  </p>
                </div>
                <div className="well-surface p-4 space-y-1.5">
                  <div className="font-bold text-[#F59E0B]">3. Desk Staff</div>
                  <p className="text-[var(--color-muted)] leading-relaxed">
                    Read and write front-desk workflows: admissions, serial receipts, expenses, and check-ins.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-3 pt-2 border-t border-[var(--color-rule)]">
                <button
                  type="button"
                  onClick={() => setDemoOpen(false)}
                  className="btn-quiet min-h-[40px]"
                >
                  Close
                </button>
                <Link href="/login" className="btn-primary min-h-[40px]">
                  <span>Sign In to Portal</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
