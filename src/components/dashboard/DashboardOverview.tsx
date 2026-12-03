"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Users,
  UserCheck,
  UserPlus,
  Wallet,
  Clock,
  Receipt,
  TrendingUp,
  AlertCircle,
  Plus,
  FileSpreadsheet,
  CreditCard,
  Printer,
  ArrowUpRight,
  LogIn,
} from "lucide-react";
import { formatDateISO, formatINR } from "@/lib/constants";
import {
  ErrorBanner,
  KpiCard,
  KpiGridSkeleton,
  StatusBadge,
  TableSkeleton,
} from "@/components/ui/DataState";
import {
  CourseBarChart,
  CourseDonutChart,
  EnrollmentTrendLineChart,
  FeeStatusChart,
  MonthlyFeeBarChart,
  RevenueExpensesChart,
} from "@/components/charts/DashboardCharts";
import { openReceiptPdf } from "@/components/pdf/PdfGenerators";

const RANGE_OPTIONS = [
  { label: "7 Days", value: "7d" },
  { label: "30 Days", value: "30d" },
  { label: "3 Months", value: "3month" },
  { label: "6 Months", value: "6month" },
  { label: "1 Year", value: "1year" },
];

interface KpiMetric {
  value: number;
  previousValue: number | null;
  growthPct: number | null;
  sparkline: number[];
  overdueCount?: number;
}

interface DashboardPayload {
  range: string;
  institute: {
    id: string;
    name: string;
    phone: string;
    address: string;
    receiptPrefix: string;
  } | null;
  subscription: {
    planCode: string;
    status: string;
    endsAt: string;
    isValid: boolean;
  } | null;
  kpiCards: {
    totalStudents: KpiMetric;
    activeStudents: KpiMetric;
    newAdmissions: KpiMetric;
    totalFeeCollection: KpiMetric;
    pendingFees: KpiMetric;
    totalExpenses: KpiMetric;
    monthlyRevenue: KpiMetric;
    outstandingPayments: KpiMetric;
  };
  charts: {
    monthlyFeeCollection: Array<{ label: string; amount: number }>;
    revenueVsExpenses: Array<{ label: string; revenue: number; expenses: number }>;
    enrollmentTrends: Array<{ label: string; admissions: number }>;
    studentDistributionByCourse: Array<{ name: string; value: number }>;
    feePaymentStatus: Array<{ name: string; value: number; count: number }>;
    courseWiseDistribution: Array<{ course: string; students: number; collected: number }>;
  };
  recentStudents: Array<{
    studentId: string;
    sName: string;
    course: string;
    courseFee: number;
    depositFee: number;
    dueFee: number;
    admissionDate: string;
  }>;
  recentFees: Array<{
    id: number;
    receiptNo: number;
    studentId: string;
    sName: string;
    fName: string | null;
    course: string;
    mob: string;
    date: string;
    feeAmt: number;
    paymentMode: string;
    submitBy: string | null;
  }>;
  upcomingDues: Array<{
    srNo: number;
    studentId: string;
    sName: string;
    course: string;
    mob: string;
    installmentNo: number;
    dueDate: string | null;
    pendingAmount: number;
    status: "Overdue" | "Due Soon";
  }>;
  recentActivities: Array<{
    id: string;
    type: "admission" | "fee" | "expense" | "attendance";
    title: string;
    detail: string;
    timestamp: string;
  }>;
}

export function DashboardOverview() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const range = searchParams.get("range") ?? "30d";

  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/dashboard?range=${encodeURIComponent(range)}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to load dashboard analytics.");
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
    if (nextRange === "30d") params.delete("range");
    else params.set("range", nextRange);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  return (
    <div className="space-y-6">
      {/* Top Toolbar: Subscription Pill + Date Filter + Quick Actions */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {data?.subscription && (
            <Link
              href="/dashboard/subscription"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[10px] border border-[var(--color-rule)] bg-[var(--color-plate-solid)] text-xs font-medium text-[var(--color-ink-2)] no-underline hover:border-[var(--color-accent)]"
            >
              <CreditCard size={14} className="text-[var(--color-accent)]" />
              <span>
                Plan:{" "}
                <strong className="text-[var(--color-ink)]">{data.subscription.planCode}</strong>
              </span>
              <StatusBadge
                label={data.subscription.isValid ? data.subscription.status : "EXPIRED"}
                tone={data.subscription.isValid ? "success" : "danger"}
              />
              <span className="text-[var(--color-muted)] font-[family-name:var(--font-outlier)]">
                until {formatDateISO(data.subscription.endsAt)}
              </span>
            </Link>
          )}

          {/* Date Range Filter */}
          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-[10px] border border-[var(--color-rule)] bg-[var(--color-sidebar)]"
            role="group"
            aria-label="Date range filter"
          >
            {RANGE_OPTIONS.map((opt) => {
              const active = range === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setRange(opt.value)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 rounded-[7px] text-xs font-semibold cursor-pointer transition-colors ${
                    active
                      ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                      : "text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-paper-2)]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/dashboard/students" className="btn-primary text-xs min-h-[38px] px-3.5">
            <Plus size={14} />
            <span>Admit Student</span>
          </Link>
          <Link href="/dashboard/fees" className="btn-quiet text-xs min-h-[38px] px-3.5">
            <Wallet size={14} />
            <span>Collect Fee</span>
          </Link>
          <Link href="/dashboard/attendance" className="btn-quiet text-xs min-h-[38px] px-3.5">
            <LogIn size={14} />
            <span>Attendance</span>
          </Link>
          <Link href="/dashboard/reports" className="btn-quiet text-xs min-h-[38px] px-3.5">
            <FileSpreadsheet size={14} />
            <span>Reports</span>
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="space-y-6">
          <KpiGridSkeleton count={8} />
          <TableSkeleton rows={6} cols={4} />
        </div>
      ) : error ? (
        <ErrorBanner message={error} onRetry={loadDashboard} />
      ) : data ? (
        <>
          {/* Section 3: 8 Responsive KPI Cards */}
          <section aria-label="Key Performance Indicators" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <KpiCard
              label="Total Students"
              value={String(data.kpiCards.totalStudents.value)}
              icon={<Users size={16} />}
              growthPct={data.kpiCards.totalStudents.growthPct}
              comparisonLabel={`prev ${data.kpiCards.totalStudents.previousValue ?? 0}`}
              sparkline={data.kpiCards.totalStudents.sparkline}
              tone="accent"
            />
            <KpiCard
              label="Active Students"
              value={String(data.kpiCards.activeStudents.value)}
              icon={<UserCheck size={16} />}
              growthPct={data.kpiCards.activeStudents.growthPct}
              comparisonLabel="ongoing batches"
              sparkline={data.kpiCards.activeStudents.sparkline}
              tone="success"
            />
            <KpiCard
              label="New Admissions"
              value={String(data.kpiCards.newAdmissions.value)}
              icon={<UserPlus size={16} />}
              growthPct={data.kpiCards.newAdmissions.growthPct}
              comparisonLabel={`prev mo: ${data.kpiCards.newAdmissions.previousValue ?? 0}`}
              sparkline={data.kpiCards.newAdmissions.sparkline}
              tone="accent"
            />
            <KpiCard
              label="Total Fee Collection"
              value={formatINR(data.kpiCards.totalFeeCollection.value)}
              icon={<Wallet size={16} />}
              growthPct={data.kpiCards.totalFeeCollection.growthPct}
              comparisonLabel="monthly inflow"
              sparkline={data.kpiCards.totalFeeCollection.sparkline}
              tone="success"
            />
            <KpiCard
              label="Pending Fees"
              value={formatINR(data.kpiCards.pendingFees.value)}
              icon={<Clock size={16} />}
              comparisonLabel="total course balance"
              sparkline={data.kpiCards.pendingFees.sparkline}
              tone="warning"
            />
            <KpiCard
              label="Total Expenses"
              value={formatINR(data.kpiCards.totalExpenses.value)}
              icon={<Receipt size={16} />}
              growthPct={data.kpiCards.totalExpenses.growthPct}
              invertTrend={true}
              comparisonLabel="vs prev month"
              sparkline={data.kpiCards.totalExpenses.sparkline}
              tone="danger"
            />
            <KpiCard
              label="Monthly Revenue"
              value={formatINR(data.kpiCards.monthlyRevenue.value)}
              icon={<TrendingUp size={16} />}
              growthPct={data.kpiCards.monthlyRevenue.growthPct}
              comparisonLabel={`prev: ${formatINR(data.kpiCards.monthlyRevenue.previousValue ?? 0)}`}
              sparkline={data.kpiCards.monthlyRevenue.sparkline}
              tone="success"
            />
            <KpiCard
              label="Outstanding Payments"
              value={formatINR(data.kpiCards.outstandingPayments.value)}
              icon={<AlertCircle size={16} />}
              comparisonLabel={`${data.kpiCards.outstandingPayments.overdueCount ?? 0} overdue dues`}
              sparkline={data.kpiCards.outstandingPayments.sparkline}
              tone="danger"
            />
          </section>

          {/* Section 4: 6 Interactive Analytics Charts */}
          <section aria-label="Analytics Charts" className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="sheet-surface p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-[var(--color-ink)]">
                    Monthly Fee Collection
                  </h2>
                  <p className="text-xs text-[var(--color-muted)]">
                    Combined admission deposits and fee receipts per month
                  </p>
                </div>
                <Link href="/dashboard/fees" className="text-xs text-[var(--color-accent)] no-underline inline-flex items-center gap-1">
                  <span>Ledger</span>
                  <ArrowUpRight size={13} />
                </Link>
              </div>
              <MonthlyFeeBarChart data={data.charts.monthlyFeeCollection} />
            </div>

            <div className="sheet-surface p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-[var(--color-ink)]">
                    Revenue vs Expenses
                  </h2>
                  <p className="text-xs text-[var(--color-muted)]">
                    Monthly fee inflows against operational expenses
                  </p>
                </div>
                <Link href="/dashboard/expenses" className="text-xs text-[var(--color-accent)] no-underline inline-flex items-center gap-1">
                  <span>Expenses</span>
                  <ArrowUpRight size={13} />
                </Link>
              </div>
              <RevenueExpensesChart data={data.charts.revenueVsExpenses} />
            </div>

            <div className="sheet-surface p-5 space-y-4">
              <div>
                <h2 className="text-sm font-semibold text-[var(--color-ink)]">
                  Student Enrollment Trends
                </h2>
                <p className="text-xs text-[var(--color-muted)]">
                  Monthly admission intake across recent cycles
                </p>
              </div>
              <EnrollmentTrendLineChart data={data.charts.enrollmentTrends} />
            </div>

            <div className="sheet-surface p-5 space-y-4">
              <div>
                <h2 className="text-sm font-semibold text-[var(--color-ink)]">
                  Fee Payment Status
                </h2>
                <p className="text-xs text-[var(--color-muted)]">
                  Installment balances grouped by Paid, Pending, and Overdue
                </p>
              </div>
              <FeeStatusChart data={data.charts.feePaymentStatus} />
            </div>

            <div className="sheet-surface p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-[var(--color-ink)]">
                    Student Distribution by Course
                  </h2>
                  <p className="text-xs text-[var(--color-muted)]">
                    Proportional share of enrollments by program
                  </p>
                </div>
                <Link href="/dashboard/courses" className="text-xs text-[var(--color-accent)] no-underline inline-flex items-center gap-1">
                  <span>Courses</span>
                  <ArrowUpRight size={13} />
                </Link>
              </div>
              <CourseDonutChart data={data.charts.studentDistributionByCourse} />
            </div>

            <div className="sheet-surface p-5 space-y-4">
              <div>
                <h2 className="text-sm font-semibold text-[var(--color-ink)]">
                  Course-wise Student Distribution
                </h2>
                <p className="text-xs text-[var(--color-muted)]">
                  Headcount volume per enrolled computer course
                </p>
              </div>
              <CourseBarChart data={data.charts.courseWiseDistribution} />
            </div>
          </section>

          {/* Section 5: Recent Tables & Activities */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* Recent Admissions Table */}
            <div className="xl:col-span-6 sheet-surface overflow-hidden">
              <div className="px-5 py-4 border-b border-[var(--color-rule)] flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[var(--color-ink)]">
                  Recent Admissions
                </h2>
                <Link href="/dashboard/students" className="text-xs text-[var(--color-accent)] no-underline">
                  View all
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--color-rule)] text-[var(--color-muted)]">
                      <th className="py-2.5 px-4 font-medium">Student</th>
                      <th className="py-2.5 px-4 font-medium">Course</th>
                      <th className="py-2.5 px-4 font-medium text-right">Deposited</th>
                      <th className="py-2.5 px-4 font-medium text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentStudents.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-6 px-4 text-center text-[var(--color-muted)]">
                          No recent admissions.
                        </td>
                      </tr>
                    ) : (
                      data.recentStudents.map((s) => (
                        <tr key={s.studentId} className="border-t border-[var(--color-rule)] hover:bg-[var(--color-paper-2)]">
                          <td className="py-2.5 px-4">
                            <div className="font-semibold text-[var(--color-ink)]">{s.sName}</div>
                            <div className="font-[family-name:var(--font-outlier)] text-[11px] text-[var(--color-muted)]">
                              {s.studentId}
                            </div>
                          </td>
                          <td className="py-2.5 px-4 text-[var(--color-ink-2)]">{s.course}</td>
                          <td className="py-2.5 px-4 text-right num font-[family-name:var(--font-outlier)] font-semibold">
                            {formatINR(s.depositFee)}
                          </td>
                          <td className="py-2.5 px-4 text-right">
                            <StatusBadge
                              label={s.dueFee <= 0 ? "Paid" : "Due"}
                              tone={s.dueFee <= 0 ? "success" : "warning"}
                            />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent Fee Transactions */}
            <div className="xl:col-span-6 sheet-surface overflow-hidden">
              <div className="px-5 py-4 border-b border-[var(--color-rule)] flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[var(--color-ink)]">
                  Recent Fee Transactions
                </h2>
                <Link href="/dashboard/fees" className="text-xs text-[var(--color-accent)] no-underline">
                  Fee ledger
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--color-rule)] text-[var(--color-muted)]">
                      <th className="py-2.5 px-4 font-medium">Receipt</th>
                      <th className="py-2.5 px-4 font-medium">Student</th>
                      <th className="py-2.5 px-4 font-medium text-right">Amount</th>
                      <th className="py-2.5 px-4 font-medium text-right">PDF</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentFees.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-6 px-4 text-center text-[var(--color-muted)]">
                          No fee receipts recorded yet.
                        </td>
                      </tr>
                    ) : (
                      data.recentFees.map((f) => (
                        <tr key={f.id} className="border-t border-[var(--color-rule)] hover:bg-[var(--color-paper-2)]">
                          <td className="py-2.5 px-4 font-[family-name:var(--font-outlier)] font-semibold">
                            {data.institute?.receiptPrefix
                              ? `${data.institute.receiptPrefix}-${String(f.receiptNo).padStart(4, "0")}`
                              : `#${String(f.receiptNo).padStart(4, "0")}`}
                            <div className="text-[11px] font-normal text-[var(--color-muted)]">
                              {formatDateISO(f.date)}
                            </div>
                          </td>
                          <td className="py-2.5 px-4">
                            <div className="font-semibold text-[var(--color-ink)]">{f.sName}</div>
                            <div className="text-[11px] text-[var(--color-muted)]">
                              {f.paymentMode}
                            </div>
                          </td>
                          <td className="py-2.5 px-4 text-right num font-[family-name:var(--font-outlier)] font-semibold text-[var(--color-success)]">
                            {formatINR(f.feeAmt)}
                          </td>
                          <td className="py-2.5 px-4 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                openReceiptPdf({
                                  receiptNo: f.receiptNo,
                                  date: formatDateISO(f.date),
                                  studentId: f.studentId,
                                  sName: f.sName,
                                  fName: f.fName,
                                  mob: f.mob,
                                  course: f.course,
                                  feeAmt: f.feeAmt,
                                  paymentMode: f.paymentMode,
                                  submitBy: f.submitBy,
                                  dueAmount: 0,
                                  institute: data.institute ?? undefined,
                                })
                              }
                              aria-label={`Print receipt ${f.receiptNo}`}
                              className="p-1.5 rounded-[7px] border border-[var(--color-rule)] hover:bg-[var(--color-paper-3)] cursor-pointer inline-flex"
                            >
                              <Printer size={13} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Upcoming Fee Dues */}
            <div className="xl:col-span-7 sheet-surface overflow-hidden">
              <div className="px-5 py-4 border-b border-[var(--color-rule)] flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[var(--color-ink)]">
                  Upcoming &amp; Overdue Installments
                </h2>
                <Link href="/dashboard/installments" className="text-xs text-[var(--color-accent)] no-underline">
                  All dues
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--color-rule)] text-[var(--color-muted)]">
                      <th className="py-2.5 px-4 font-medium">Student</th>
                      <th className="py-2.5 px-4 font-medium">Due Date</th>
                      <th className="py-2.5 px-4 font-medium text-right">Balance</th>
                      <th className="py-2.5 px-4 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.upcomingDues.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-6 px-4 text-center text-[var(--color-muted)]">
                          No unpaid installments queued.
                        </td>
                      </tr>
                    ) : (
                      data.upcomingDues.map((d) => (
                        <tr key={d.srNo} className="border-t border-[var(--color-rule)] hover:bg-[var(--color-paper-2)]">
                          <td className="py-2.5 px-4">
                            <div className="font-semibold text-[var(--color-ink)]">{d.sName}</div>
                            <div className="text-[11px] text-[var(--color-muted)]">
                              {d.studentId} (Inst #{d.installmentNo})
                            </div>
                          </td>
                          <td className="py-2.5 px-4 font-[family-name:var(--font-outlier)]">
                            <div>{d.dueDate ? formatDateISO(d.dueDate) : "—"}</div>
                            <StatusBadge
                              label={d.status}
                              tone={d.status === "Overdue" ? "danger" : "warning"}
                            />
                          </td>
                          <td className="py-2.5 px-4 text-right num font-[family-name:var(--font-outlier)] font-semibold">
                            {formatINR(d.pendingAmount)}
                          </td>
                          <td className="py-2.5 px-4 text-right">
                            <Link
                              href={`/dashboard/fees?collect=${encodeURIComponent(d.studentId)}`}
                              className="btn-quiet min-h-[30px] px-2.5 text-[11px]"
                            >
                              Collect
                            </Link>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent Activities Timeline */}
            <div className="xl:col-span-5 sheet-surface p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--color-rule)]">
                <h2 className="text-sm font-semibold text-[var(--color-ink)]">
                  Recent Activities
                </h2>
                <span className="text-xs text-[var(--color-muted)]">Live institute stream</span>
              </div>

              {data.recentActivities.length === 0 ? (
                <p className="text-xs text-[var(--color-muted)] py-4">No recent activity logged.</p>
              ) : (
                <ul className="space-y-3 list-none p-0 m-0">
                  {data.recentActivities.map((act) => (
                    <li
                      key={act.id}
                      className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--color-rule)] last:border-b-0 last:pb-0 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-[var(--color-ink)] truncate">
                          {act.title}
                        </div>
                        <div className="text-[var(--color-muted)] truncate mt-0.5">
                          {act.detail}
                        </div>
                      </div>
                      <span className="text-[11px] font-[family-name:var(--font-outlier)] text-[var(--color-muted)] shrink-0">
                        {formatDateISO(act.timestamp)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
