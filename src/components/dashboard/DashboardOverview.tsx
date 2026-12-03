"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  CreditCard,
  LogIn,
  LogOut,
  Users,
  UserCheck,
  GraduationCap,
} from "lucide-react";
import { ATTENDANCE_BATCHES, formatDateISO, formatINR } from "@/lib/constants";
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
  institute: {
    id: string;
    name: string;
    slug: string;
    studentPrefix: string;
    receiptPrefix: string;
    isActive: boolean;
  } | null;
  subscription: {
    planCode: string;
    status: string;
    endsAt: string;
  } | null;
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
  const [openAccordion, setOpenAccordion] = useState<"admissions" | "courses" | "expenses">(
    "admissions"
  );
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

  const totalCashflow = data
    ? Math.max(
        1,
        data.kpis.totalAdmissionDeposit + data.kpis.totalFeeCollected + data.kpis.totalExpenses
      )
    : 1;
  const feeSharePct = data
    ? Math.round(
        ((data.kpis.totalAdmissionDeposit + data.kpis.totalFeeCollected) / totalCashflow) * 100
      )
    : 65;
  const expenseSharePct = data ? Math.max(0, 100 - feeSharePct) : 35;

  return (
    <div className="space-y-6 pt-1">
      <FadeInUp className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-ink)]">
              {data?.institute?.name || "Institute Dashboard"}
            </h1>

            {data?.subscription && (
              <Link
                href="/dashboard/subscription"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[7px] bg-[var(--color-accent-soft)] text-[var(--color-accent)] text-xs font-semibold no-underline"
              >
                <CreditCard size={13} />
                <span>
                  {data.subscription.planCode} ({data.subscription.status}) until{" "}
                  {formatDateISO(data.subscription.endsAt)}
                </span>
              </Link>
            )}
          </div>

          <div
            className="inline-flex flex-wrap gap-1 p-1 rounded-[12px] border border-[var(--color-rule)] bg-[var(--color-plate-solid)]"
            role="group"
            aria-label="Time range"
          >
            {RANGE_OPTIONS.map((opt) => {
              const active = range === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setRange(opt.value)}
                  aria-pressed={active}
                  className={`relative px-3 py-1.5 rounded-[8px] text-xs font-semibold cursor-pointer transition-colors ${
                    active
                      ? "text-[var(--color-accent-ink)]"
                      : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="dash-range-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-[8px] bg-[var(--color-accent)]"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {data && (
          <div className="flex flex-wrap items-center gap-5 sm:gap-7">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-[10px] bg-[var(--color-accent-soft)] text-[var(--color-accent)] flex items-center justify-center">
                <Users size={18} />
              </div>
              <div>
                <div className="text-2xl font-bold num leading-none text-[var(--color-ink)]">
                  {data.kpis.totalStudentCount}
                </div>
                <div className="text-xs text-[var(--color-muted)] mt-1">Total Students</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-[10px] bg-[var(--color-accent-soft)] text-[var(--color-accent)] flex items-center justify-center">
                <UserCheck size={18} />
              </div>
              <div>
                <div className="text-2xl font-bold num leading-none text-[var(--color-ink)]">
                  {data.kpis.presentToday}
                </div>
                <div className="text-xs text-[var(--color-muted)] mt-1">Present Today</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-[10px] bg-[var(--color-accent-soft)] text-[var(--color-accent)] flex items-center justify-center">
                <GraduationCap size={18} />
              </div>
              <div>
                <div className="text-2xl font-bold num leading-none text-[var(--color-ink)]">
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
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-5">
            <GlassBentoCard delay={0.04} className="xl:col-span-3 p-5 flex flex-col justify-between">
              <div>
                <div className="text-xs font-semibold text-[var(--color-muted)]">Today&apos;s Intake</div>
                <div className="mt-2 font-[family-name:var(--font-outlier)] text-3xl font-bold num text-[var(--color-ink)]">
                  {formatINR(data.kpis.todayDeposit)}
                </div>
                <div className="mt-1 text-xs text-[var(--color-muted)]">
                  Weekly deposits {formatINR(data.kpis.weeklyDeposit)}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[var(--color-rule)] space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[var(--color-muted)]">Fee Share</span>
                  <span className="font-semibold num">{feeSharePct}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--color-muted)]">Expense Share</span>
                  <span className="font-semibold num">{expenseSharePct}%</span>
                </div>
                <Link href="/dashboard/fees" className="btn-primary w-full mt-2 text-xs">
                  Collect Fee Receipt
                </Link>
              </div>
            </GlassBentoCard>

            <GlassBentoCard delay={0.08} className="xl:col-span-3 p-5 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold text-[var(--color-ink)]">
                    Admission Trend
                  </div>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-2xl font-bold num text-[var(--color-ink)]">
                      {data.kpis.admissionsInRange}
                    </span>
                    <span className="text-xs text-[var(--color-muted)]">in range</span>
                  </div>
                </div>
                <Link
                  href="/dashboard/students"
                  aria-label="Open students register"
                  className="w-8 h-8 rounded-[8px] border border-[var(--color-rule-2)] bg-[var(--color-paper-2)] flex items-center justify-center text-[var(--color-ink)] hover:bg-[var(--color-accent)] hover:text-[var(--color-accent-ink)] transition-colors"
                >
                  <ArrowUpRight size={15} />
                </Link>
              </div>

              <div className="mt-3">
                <RegistrationsBarChart data={data.charts.registrationsByDate} />
              </div>
            </GlassBentoCard>

            <GlassBentoCard delay={0.12} className="xl:col-span-3 p-5 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-2">
                <div className="text-sm font-semibold text-[var(--color-ink)]">Lab Attendance</div>
                <Link
                  href="/dashboard/attendance"
                  aria-label="Open attendance desk"
                  className="w-8 h-8 rounded-[8px] border border-[var(--color-rule-2)] bg-[var(--color-paper-2)] flex items-center justify-center text-[var(--color-ink)] hover:bg-[var(--color-accent)] hover:text-[var(--color-accent-ink)] transition-colors"
                >
                  <ArrowUpRight size={15} />
                </Link>
              </div>

              <div className="my-4 flex items-center justify-center">
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
                    <circle
                      cx="60"
                      cy="60"
                      r="50"
                      fill="none"
                      stroke="var(--color-rule)"
                      strokeWidth="8"
                    />
                    <circle
                      cx="60"
                      cy="60"
                      r="50"
                      fill="none"
                      stroke="var(--color-accent)"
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
                    className="w-9 h-9 rounded-[9px] bg-[var(--color-accent-soft)] border border-[var(--color-rule)] flex items-center justify-center text-[var(--color-accent)]"
                    title="Check In Student"
                  >
                    <LogIn size={15} />
                  </Link>
                  <Link
                    href="/dashboard/attendance?state=checked_in"
                    className="w-9 h-9 rounded-[9px] bg-[var(--color-paper-2)] border border-[var(--color-rule)] flex items-center justify-center text-[var(--color-ink)]"
                    title="Check Out Student"
                  >
                    <LogOut size={15} />
                  </Link>
                </div>
                <Link
                  href="/dashboard/attendance"
                  className="btn-quiet min-h-[36px] px-3 text-xs"
                >
                  <Clock size={14} />
                  <span>Open Log</span>
                </Link>
              </div>
            </GlassBentoCard>

            <div className="xl:col-span-3 flex flex-col gap-5">
              <GlassBentoCard delay={0.16} className="p-5">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-semibold text-[var(--color-ink)]">
                    Period Net Balance
                  </span>
                  <span className="font-[family-name:var(--font-outlier)] text-lg font-bold num text-[var(--color-ink)]">
                    {formatINR(data.kpis.netBalance)}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-1.5">
                  <div
                    className="h-7 rounded-[7px] bg-[var(--color-accent)] text-[var(--color-accent-ink)] text-[10px] font-semibold flex items-center px-2.5 num"
                    style={{ width: `${Math.max(28, feeSharePct)}%` }}
                  >
                    Income {feeSharePct}%
                  </div>
                  <div
                    className="h-7 rounded-[7px] bg-[var(--color-paper-3)] text-[var(--color-ink)] text-[10px] font-semibold flex items-center px-2.5 num"
                    style={{ width: `${Math.max(20, expenseSharePct)}%` }}
                  >
                    Exp
                  </div>
                </div>
              </GlassBentoCard>

              <GlassBentoCard delay={0.2} className="p-5 flex-1 flex flex-col justify-between">
                <div className="flex items-center justify-between pb-3 border-b border-[var(--color-rule)]">
                  <span className="text-sm font-semibold text-[var(--color-ink)]">
                    Today&apos;s Check-Ins
                  </span>
                  <span className="font-[family-name:var(--font-outlier)] text-xs text-[var(--color-accent)] num">
                    {data.recentAttendance.length} logged
                  </span>
                </div>

                {data.recentAttendance.length === 0 ? (
                  <p className="py-5 text-xs text-[var(--color-muted)]">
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
                                  ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                                  : "border border-[var(--color-rule-2)] text-transparent"
                              }`}
                            >
                              <Check size={11} />
                            </span>
                            <div className="truncate">
                              <div className="text-[var(--color-ink)] font-medium truncate">
                                {a.student.sName}
                              </div>
                              <div className="text-[10px] text-[var(--color-muted)] font-[family-name:var(--font-outlier)]">
                                {a.studentId} ({a.student.course})
                              </div>
                            </div>
                          </div>
                          <span className="font-[family-name:var(--font-outlier)] text-[11px] text-[var(--color-muted)] shrink-0">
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

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <GlassBentoCard delay={0.22} className="lg:col-span-4 p-5 space-y-2">
              <div className="border-b border-[var(--color-rule)] pb-2">
                <button
                  type="button"
                  onClick={() => setOpenAccordion("admissions")}
                  className="w-full flex items-center justify-between py-2 text-sm font-semibold text-[var(--color-ink)] cursor-pointer"
                >
                  <span>Recent Admissions</span>
                  {openAccordion === "admissions" ? (
                    <ChevronUp size={16} />
                  ) : (
                    <ChevronDown size={16} />
                  )}
                </button>
                {openAccordion === "admissions" && (
                  <div className="pt-2 pb-1 space-y-2">
                    {data.recentStudents.length === 0 ? (
                      <p className="text-xs text-[var(--color-muted)]">No admissions in range.</p>
                    ) : (
                      data.recentStudents.slice(0, 4).map((s) => (
                        <div
                          key={s.studentId}
                          className="p-2.5 well-surface flex items-center justify-between text-xs"
                        >
                          <div>
                            <div className="font-semibold text-[var(--color-ink)]">{s.sName}</div>
                            <div className="text-[var(--color-muted)] font-[family-name:var(--font-outlier)]">
                              {s.studentId} ({s.course})
                            </div>
                          </div>
                          <span className="font-[family-name:var(--font-outlier)] font-semibold text-[var(--color-accent)] num">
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
                  {openAccordion === "courses" ? (
                    <ChevronUp size={16} />
                  ) : (
                    <ChevronDown size={16} />
                  )}
                </button>
                {openAccordion === "courses" && (
                  <div className="pt-2">
                    <BreakdownPieChart
                      data={data.charts.feeByCourse}
                      emptyLabel="No fees recorded."
                    />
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
                  {openAccordion === "expenses" ? (
                    <ChevronUp size={16} />
                  ) : (
                    <ChevronDown size={16} />
                  )}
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

            <GlassBentoCard delay={0.25} className="lg:col-span-8 p-6 flex flex-col justify-between">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--color-rule)]">
                <div>
                  <h2 className="text-lg font-bold text-[var(--color-ink)]">Lab Batch Schedule</h2>
                  <p className="text-xs text-[var(--color-muted)] mt-0.5">
                    Daily practical batches and period financial summary
                  </p>
                </div>

                <div className="flex items-center gap-1 p-1 rounded-[10px] border border-[var(--color-rule)] bg-[var(--color-paper-2)]">
                  {WEEK_DAYS.map((day) => {
                    const active = selectedDay === day;
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => setSelectedDay(day)}
                        className={`px-2.5 py-1 rounded-[7px] text-xs font-semibold cursor-pointer transition-colors ${
                          active
                            ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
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
                {ATTENDANCE_BATCHES.map((batch) => {
                  const [name, time] = batch.split(" (");
                  return (
                    <div
                      key={batch}
                      className="p-4 well-surface flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="text-sm font-bold text-[var(--color-ink)]">{name} Batch</div>
                        <div className="text-xs text-[var(--color-muted)] mt-0.5">
                          {selectedDay} {time?.replace(")", "")}
                        </div>
                      </div>
                      <Link
                        href="/dashboard/attendance"
                        className="btn-quiet min-h-[32px] px-3 text-xs"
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
