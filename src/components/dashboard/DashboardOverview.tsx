"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  LogIn,
  LogOut,
  Users,
  UserCheck,
  GraduationCap,
} from "lucide-react";
import { ATTENDANCE_BATCHES, formatINR } from "@/lib/constants";
import { ErrorBanner, TableSkeleton } from "@/components/ui/DataState";
import {
  BreakdownPieChart,
  RegistrationsBarChart,
} from "@/components/charts/DashboardCharts";
import { GlassBentoCard, FadeInUp } from "@/components/motion/MotionPrimitives";

const RANGE_OPTIONS = [
  { label: "Today", value: "today" },
  { label: "Weekly", value: "weekly" },
  { label: "Monthly", value: "monthly" },
  { label: "3 Months", value: "3month" },
  { label: "6 Months", value: "6month" },
  { label: "Yearly", value: "yearly" },
];

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

interface DashboardData {
  range: string;
  kpis: {
    totalStudentCount: number;
    admissionsInRange: number;
    totalAdmissionDeposit: number;
    weeklyDeposit: number;
    todayDeposit: number;
    totalFeeCollected: number;
    totalExpenses: number;
    netBalance: number;
    presentToday: number;
    currentlyCheckedIn: number;
  };
  charts: {
    registrationsByDate: Array<{ date: string; count: number }>;
    feeByCourse: Array<{ name: string; value: number }>;
    expensesByCategory: Array<{ name: string; value: number }>;
  };
  recentStudents: Array<{
    studentId: string;
    sName: string;
    course: string;
    depositFee: number;
    courseFee: number;
  }>;
  recentAttendance: Array<{
    id: number;
    studentId: string;
    checkInAt: string;
    checkOutAt: string | null;
    status: string;
    batch: string | null;
    student: { studentId: string; sName: string; course: string };
  }>;
}

export function DashboardOverview() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const range = searchParams.get("range") ?? "monthly";

  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openAccordion, setOpenAccordion] = useState<"admissions" | "courses" | "expenses">("admissions");
  const [selectedDay, setSelectedDay] = useState<string>("Wed");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/dashboard?range=${encodeURIComponent(range)}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to load dashboard.");
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load dashboard metrics.");
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  function setRange(nextRange: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (nextRange === "monthly") params.delete("range");
    else params.set("range", nextRange);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  const attendancePct =
    data && data.kpis.totalStudentCount > 0
      ? Math.min(100, Math.round((data.kpis.presentToday / data.kpis.totalStudentCount) * 100))
      : 0;

  const totalCashflow =
    data
      ? Math.max(
          1,
          data.kpis.totalAdmissionDeposit + data.kpis.totalFeeCollected + data.kpis.totalExpenses
        )
      : 1;
  const feeSharePct = data
    ? Math.round(((data.kpis.totalAdmissionDeposit + data.kpis.totalFeeCollected) / totalCashflow) * 100)
    : 65;
  const expenseSharePct = data
    ? Math.max(0, 100 - feeSharePct)
    : 35;

  return (
    <div className="space-y-6 pt-2">
      {/* Welcome Header & KPI Lockups (Peoplexio style) */}
      <FadeInUp className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-4">
            <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--color-ink)]">
              Welcome in, <span className="text-[#6f4df6]">ICE Computer</span>
            </h1>

            <div className="inline-flex flex-wrap gap-1 glass-pill p-1" role="group" aria-label="Time range">
              {RANGE_OPTIONS.map((opt) => {
                const active = range === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setRange(opt.value)}
                    aria-pressed={active}
                    className={`relative px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                      active ? "text-white" : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="dash-range-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-[#221a58]"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Horizontal Progress Pills Strip */}
          {data && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl">
              <div>
                <div className="text-[11px] font-medium text-[var(--color-muted)] mb-1">
                  Fee Share
                </div>
                <div className="h-9 rounded-full bg-[#221a58] text-white px-4 flex items-center text-xs font-semibold num">
                  {feeSharePct}%
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-[var(--color-muted)] mb-1">
                  Attendance
                </div>
                <div className="h-9 rounded-full bg-[#6f4df6] text-white px-4 flex items-center text-xs font-semibold num">
                  {attendancePct}%
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-[var(--color-muted)] mb-1">
                  Expenses
                </div>
                <div className="h-9 rounded-full striped-track border border-[var(--color-rule)] px-4 flex items-center text-xs font-semibold text-[var(--color-ink)] num">
                  {expenseSharePct}%
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-[var(--color-muted)] mb-1">
                  In Lab Now
                </div>
                <div className="h-9 rounded-full glass-pill px-4 flex items-center text-xs font-semibold text-[var(--color-ink)] num">
                  {data.kpis.currentlyCheckedIn} active
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Top Big Stat Lockups */}
        {data && (
          <div className="flex flex-wrap items-center gap-6 sm:gap-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#ebe6ff] text-[#6f4df6] flex items-center justify-center">
                <Users size={18} />
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold num leading-none text-[var(--color-ink)]">
                  {data.kpis.totalStudentCount}
                </div>
                <div className="text-xs text-[var(--color-muted)] mt-1">Students</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#ebe6ff] text-[#6f4df6] flex items-center justify-center">
                <UserCheck size={18} />
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold num leading-none text-[var(--color-ink)]">
                  {data.kpis.presentToday}
                </div>
                <div className="text-xs text-[var(--color-muted)] mt-1">Present Today</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#ebe6ff] text-[#6f4df6] flex items-center justify-center">
                <GraduationCap size={18} />
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold num leading-none text-[var(--color-ink)]">
                  {data.kpis.admissionsInRange}
                </div>
                <div className="text-xs text-[var(--color-muted)] mt-1">Admissions</div>
              </div>
            </div>
          </div>
        )}
      </FadeInUp>

      {loading ? (
        <TableSkeleton rows={6} cols={4} />
      ) : error ? (
        <ErrorBanner message={error} onRetry={loadDashboard} />
      ) : data ? (
        <>
          {/* Main Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-5">
            {/* Left Featured Card (Campus & Today Collection) */}
            <GlassBentoCard delay={0.05} className="xl:col-span-3 p-3 flex flex-col justify-between min-h-[300px]">
              <div className="relative flex-1 rounded-[20px] overflow-hidden min-h-[240px]">
                <Image
                  src="/images/campus/cm-deep-ellum-12122018-28-1-1920.jpg"
                  alt="ICE Computer Institute Lab"
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#221a58]/85 via-[#221a58]/20 to-transparent" />
                <div className="absolute left-3 right-3 bottom-3 flex items-end justify-between gap-2">
                  <div className="text-white">
                    <div className="font-bold text-base leading-tight">Today&apos;s Intake</div>
                    <div className="text-xs text-white/75 mt-0.5">
                      Weekly {formatINR(data.kpis.weeklyDeposit)}
                    </div>
                  </div>
                  <div className="px-3 py-1.5 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 text-white text-right">
                    <div className="font-[family-name:var(--font-outlier)] text-sm font-bold num">
                      {formatINR(data.kpis.todayDeposit)}
                    </div>
                    <div className="text-[10px] text-white/80">Collected Today</div>
                  </div>
                </div>
              </div>
            </GlassBentoCard>

            {/* Middle-Left: Admissions & Fee Progress Bar Chart */}
            <GlassBentoCard delay={0.1} className="xl:col-span-3 p-5 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold text-[var(--color-ink)]">
                    Admission Progress
                  </div>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold num text-[var(--color-ink)]">
                      {data.kpis.admissionsInRange}
                    </span>
                    <span className="text-xs text-[var(--color-muted)]">students in range</span>
                  </div>
                </div>
                <Link
                  href="/dashboard/students"
                  aria-label="Open students register"
                  className="w-8 h-8 rounded-full border border-[var(--color-rule)] bg-white/80 flex items-center justify-center text-[var(--color-ink)] hover:bg-[#221a58] hover:text-white transition-colors"
                >
                  <ArrowUpRight size={15} />
                </Link>
              </div>

              <div className="mt-3">
                <RegistrationsBarChart data={data.charts.registrationsByDate} />
              </div>
            </GlassBentoCard>

            {/* Middle-Right: Circular Lab Attendance Tracker */}
            <GlassBentoCard delay={0.15} className="xl:col-span-3 p-5 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-2">
                <div className="text-sm font-semibold text-[var(--color-ink)]">
                  Lab Attendance
                </div>
                <Link
                  href="/dashboard/attendance"
                  aria-label="Open attendance desk"
                  className="w-8 h-8 rounded-full border border-[var(--color-rule)] bg-white/80 flex items-center justify-center text-[var(--color-ink)] hover:bg-[#221a58] hover:text-white transition-colors"
                >
                  <ArrowUpRight size={15} />
                </Link>
              </div>

              <div className="my-4 flex items-center justify-center">
                <div className="relative w-36 h-36 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
                    <circle
                      cx="60"
                      cy="60"
                      r="50"
                      fill="none"
                      stroke="rgba(111, 77, 246, 0.16)"
                      strokeWidth="8"
                      strokeDasharray="4 5"
                    />
                    <circle
                      cx="60"
                      cy="60"
                      r="50"
                      fill="none"
                      stroke="#6f4df6"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={314}
                      strokeDashoffset={314 - (314 * attendancePct) / 100}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-[family-name:var(--font-outlier)] text-2xl font-bold num text-[var(--color-ink)]">
                      {data.kpis.currentlyCheckedIn}
                    </span>
                    <span className="text-[11px] text-[var(--color-muted)]">In Lab Now</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Link
                    href="/dashboard/attendance"
                    className="w-9 h-9 rounded-full bg-white border border-[var(--color-rule)] flex items-center justify-center text-[#6f4df6] hover:bg-[#ebe6ff]"
                    title="Check In Student"
                  >
                    <LogIn size={15} />
                  </Link>
                  <Link
                    href="/dashboard/attendance?state=checked_in"
                    className="w-9 h-9 rounded-full bg-white border border-[var(--color-rule)] flex items-center justify-center text-[var(--color-ink)] hover:bg-[#ebe6ff]"
                    title="Check Out Student"
                  >
                    <LogOut size={15} />
                  </Link>
                </div>
                <Link
                  href="/dashboard/attendance"
                  className="w-9 h-9 rounded-full bg-[#221a58] text-white flex items-center justify-center hover:bg-[#6f4df6] transition-colors"
                  title="Attendance Register"
                >
                  <Clock size={15} />
                </Link>
              </div>
            </GlassBentoCard>

            {/* Right Column: Split Cashflow + Dark Indigo Queue Card */}
            <div className="xl:col-span-3 flex flex-col gap-5">
              <GlassBentoCard delay={0.18} className="p-5">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-semibold text-[var(--color-ink)]">
                    Period Balance
                  </span>
                  <span className="font-[family-name:var(--font-outlier)] text-lg font-bold num text-[var(--color-ink)]">
                    {formatINR(data.kpis.netBalance)}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-1.5">
                  <div
                    className="h-7 rounded-xl bg-[#7c5cfc] text-white text-[10px] font-semibold flex items-center px-2.5 num"
                    style={{ width: `${Math.max(28, feeSharePct)}%` }}
                  >
                    Income {feeSharePct}%
                  </div>
                  <div
                    className="h-7 rounded-xl bg-[#221a58] text-white text-[10px] font-semibold flex items-center px-2.5 num"
                    style={{ width: `${Math.max(20, expenseSharePct)}%` }}
                  >
                    Exp
                  </div>
                </div>
              </GlassBentoCard>

              <GlassBentoCard dark delay={0.22} className="p-5 flex-1 flex flex-col justify-between">
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <span className="text-sm font-semibold text-white">Today&apos;s Check-Ins</span>
                  <span className="font-[family-name:var(--font-outlier)] text-xs text-[#c4b5fd] num">
                    {data.recentAttendance.length} logged
                  </span>
                </div>

                {data.recentAttendance.length === 0 ? (
                  <p className="py-5 text-xs text-white/65">
                    No attendance check-ins recorded yet today.
                  </p>
                ) : (
                  <div className="mt-3 space-y-2.5">
                    {data.recentAttendance.slice(0, 4).map((a) => {
                      const done = Boolean(a.checkOutAt);
                      return (
                        <div key={a.id} className="flex items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-5 h-5 rounded-full shrink-0 inline-flex items-center justify-center ${
                                done
                                  ? "bg-[#7c5cfc] text-white"
                                  : "border border-white/45 text-transparent"
                              }`}
                            >
                              <Check size={11} />
                            </span>
                            <div className="truncate">
                              <div className="text-white/95 font-medium truncate">
                                {a.student.sName}
                              </div>
                              <div className="text-[10px] text-white/60 font-[family-name:var(--font-outlier)]">
                                {a.studentId} · {a.student.course}
                              </div>
                            </div>
                          </div>
                          <span className="font-[family-name:var(--font-outlier)] text-[11px] text-[#c4b5fd] shrink-0">
                            {new Date(a.checkInAt).toLocaleTimeString("en-IN", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </GlassBentoCard>
            </div>
          </div>

          {/* Bottom Bento Row: Expandable Summary + Batch Timeline */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left Accordion Panel */}
            <GlassBentoCard delay={0.25} className="lg:col-span-4 p-5 space-y-2">
              <div className="border-b border-[var(--color-rule)] pb-2">
                <button
                  type="button"
                  onClick={() => setOpenAccordion("admissions")}
                  className="w-full flex items-center justify-between py-2 text-sm font-semibold text-[var(--color-ink)] cursor-pointer"
                >
                  <span>Recent Admissions</span>
                  {openAccordion === "admissions" ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {openAccordion === "admissions" && (
                  <div className="pt-2 pb-1 space-y-2">
                    {data.recentStudents.length === 0 ? (
                      <p className="text-xs text-[var(--color-muted)]">No admissions in this range.</p>
                    ) : (
                      data.recentStudents.slice(0, 4).map((s) => (
                        <div
                          key={s.studentId}
                          className="p-2.5 rounded-2xl bg-white/75 border border-[var(--color-rule)] flex items-center justify-between text-xs"
                        >
                          <div>
                            <div className="font-semibold text-[var(--color-ink)]">{s.sName}</div>
                            <div className="text-[var(--color-muted)] font-[family-name:var(--font-outlier)]">
                              {s.studentId} · {s.course}
                            </div>
                          </div>
                          <span className="font-[family-name:var(--font-outlier)] font-semibold text-[#6f4df6] num">
                            {formatINR(s.depositFee)}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              <div className="border-b border-[var(--color-rule)] pb-2">
                <button
                  type="button"
                  onClick={() => setOpenAccordion("courses")}
                  className="w-full flex items-center justify-between py-2 text-sm font-semibold text-[var(--color-ink)] cursor-pointer"
                >
                  <span>Fees by Course</span>
                  {openAccordion === "courses" ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {openAccordion === "courses" && (
                  <div className="pt-2">
                    <BreakdownPieChart data={data.charts.feeByCourse} emptyLabel="No fees recorded." />
                  </div>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setOpenAccordion("expenses")}
                  className="w-full flex items-center justify-between py-2 text-sm font-semibold text-[var(--color-ink)] cursor-pointer"
                >
                  <span>Expenses by Category</span>
                  {openAccordion === "expenses" ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {openAccordion === "expenses" && (
                  <div className="pt-2">
                    <BreakdownPieChart
                      data={data.charts.expensesByCategory}
                      emptyLabel="No expenses recorded."
                    />
                  </div>
                )}
              </div>
            </GlassBentoCard>

            {/* Right: Weekly Batch Timeline & Quick Financial Summary */}
            <GlassBentoCard delay={0.3} className="lg:col-span-8 p-6 flex flex-col justify-between">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--color-rule)]">
                <div>
                  <h2 className="text-lg font-bold text-[var(--color-ink)]">
                    Campus Lab Schedule
                  </h2>
                  <p className="text-xs text-[var(--color-muted)] mt-0.5">
                    Select a day to review active lab slots and ledger totals
                  </p>
                </div>

                <div className="flex items-center gap-1.5 glass-pill p-1">
                  {WEEK_DAYS.map((day) => {
                    const active = selectedDay === day;
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => setSelectedDay(day)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                          active
                            ? "bg-[#6f4df6] text-white"
                            : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {ATTENDANCE_BATCHES.map((batch, idx) => {
                  const [name, time] = batch.split(" (");
                  const isWarm = idx % 2 === 1;
                  return (
                    <div
                      key={batch}
                      className={`p-4 rounded-2xl flex items-center justify-between gap-3 ${
                        isWarm
                          ? "bg-[#f9e8be]/85 text-[#4d390b]"
                          : "bg-[#ebe6ff]/85 text-[#221a58]"
                      }`}
                    >
                      <div>
                        <div className="text-sm font-bold">{name} Batch</div>
                        <div className="text-xs opacity-75 mt-0.5">
                          {selectedDay} · {time?.replace(")", "")}
                        </div>
                      </div>
                      <Link
                        href="/dashboard/attendance"
                        className="px-3 py-1.5 rounded-full bg-white/80 text-xs font-semibold text-[var(--color-ink)] no-underline hover:bg-white"
                      >
                        Check In
                      </Link>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 pt-4 border-t border-[var(--color-rule)] grid grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-[var(--color-muted)]">Fee Receipts</span>
                  <div className="font-[family-name:var(--font-outlier)] text-sm font-bold num mt-0.5">
                    {formatINR(data.kpis.totalFeeCollected)}
                  </div>
                </div>
                <div>
                  <span className="text-[var(--color-muted)]">Admission Deposits</span>
                  <div className="font-[family-name:var(--font-outlier)] text-sm font-bold num mt-0.5">
                    {formatINR(data.kpis.totalAdmissionDeposit)}
                  </div>
                </div>
                <div>
                  <span className="text-[var(--color-muted)]">Expenses</span>
                  <div className="font-[family-name:var(--font-outlier)] text-sm font-bold text-[var(--color-error)] num mt-0.5">
                    {formatINR(data.kpis.totalExpenses)}
                  </div>
                </div>
              </div>
            </GlassBentoCard>
          </div>
        </>
      ) : null}
    </div>
  );
}
