"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { formatINR } from "@/lib/constants";
import { ErrorBanner, TableSkeleton } from "@/components/ui/DataState";
import {
  BreakdownPieChart,
  RegistrationsBarChart,
} from "@/components/charts/DashboardCharts";

const RANGE_OPTIONS = [
  { label: "Today", value: "today" },
  { label: "Weekly", value: "weekly" },
  { label: "Monthly", value: "monthly" },
  { label: "3 Months", value: "3month" },
  { label: "6 Months", value: "6month" },
  { label: "Yearly", value: "yearly" },
];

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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b-2 border-[var(--color-ink)]">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[var(--color-ink)]">
            Institute Overview
          </h1>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Admissions, fee collection, expenses, and live lab check-ins.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Time range">
          {RANGE_OPTIONS.map((opt) => {
            const active = range === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setRange(opt.value)}
                aria-pressed={active}
                className={`min-h-[36px] px-3 border rounded-[2px] font-[family-name:var(--font-display)] text-xs font-medium cursor-pointer transition-colors ${
                  active
                    ? "bg-[var(--color-ink)] text-[var(--color-sheet)] border-[var(--color-ink)]"
                    : "bg-[var(--color-sheet)] text-[var(--color-ink)] border-[var(--color-rule-2)] hover:bg-[var(--color-paper-2)]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={6} cols={4} />
      ) : error ? (
        <ErrorBanner message={error} onRetry={loadDashboard} />
      ) : data ? (
        <>
          {/* Primary KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 border-t-2 border-[var(--color-ink)] sheet-surface">
            <div className="p-4 border-b border-r border-[var(--color-rule)]">
              <div className="text-xs text-[var(--color-muted)]">Today Collection</div>
              <div className="mt-1 font-[family-name:var(--font-outlier)] text-2xl font-medium num">
                {formatINR(data.kpis.todayDeposit)}
              </div>
            </div>
            <div className="p-4 border-b lg:border-r border-[var(--color-rule)]">
              <div className="text-xs text-[var(--color-muted)]">Fee Receipts (Range)</div>
              <div className="mt-1 font-[family-name:var(--font-outlier)] text-2xl font-medium num">
                {formatINR(data.kpis.totalFeeCollected)}
              </div>
            </div>
            <div className="p-4 border-b border-r border-[var(--color-rule)]">
              <div className="text-xs text-[var(--color-muted)]">Expenses (Range)</div>
              <div className="mt-1 font-[family-name:var(--font-outlier)] text-2xl font-medium num text-[var(--color-error)]">
                {formatINR(data.kpis.totalExpenses)}
              </div>
            </div>
            <div className="p-4 border-b border-[var(--color-rule)]">
              <div className="text-xs text-[var(--color-muted)]">Checked In Today</div>
              <div className="mt-1 font-[family-name:var(--font-outlier)] text-2xl font-medium num text-[var(--color-accent)]">
                {data.kpis.presentToday} ({data.kpis.currentlyCheckedIn} active)
              </div>
            </div>
            <div className="p-4 border-r border-[var(--color-rule)]">
              <div className="text-xs text-[var(--color-muted)]">Total Students</div>
              <div className="mt-1 font-[family-name:var(--font-outlier)] text-xl font-medium num">
                {data.kpis.totalStudentCount}
              </div>
            </div>
            <div className="p-4 lg:border-r border-[var(--color-rule)]">
              <div className="text-xs text-[var(--color-muted)]">Admissions in Range</div>
              <div className="mt-1 font-[family-name:var(--font-outlier)] text-xl font-medium num">
                {data.kpis.admissionsInRange}
              </div>
            </div>
            <div className="p-4 border-r border-[var(--color-rule)]">
              <div className="text-xs text-[var(--color-muted)]">Weekly Deposit</div>
              <div className="mt-1 font-[family-name:var(--font-outlier)] text-xl font-medium num">
                {formatINR(data.kpis.weeklyDeposit)}
              </div>
            </div>
            <div className="p-4">
              <div className="text-xs text-[var(--color-muted)]">Net Period Balance</div>
              <div className="mt-1 font-[family-name:var(--font-outlier)] text-xl font-medium num">
                {formatINR(data.kpis.netBalance)}
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-1 sheet-surface p-5">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold pb-3 border-b border-[var(--color-rule)]">
                Admissions Timeline
              </h2>
              <RegistrationsBarChart data={data.charts.registrationsByDate} />
            </div>
            <div className="xl:col-span-1 sheet-surface p-5">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold pb-3 border-b border-[var(--color-rule)]">
                Fees by Course
              </h2>
              <BreakdownPieChart data={data.charts.feeByCourse} emptyLabel="No fees recorded." />
            </div>
            <div className="xl:col-span-1 sheet-surface p-5">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold pb-3 border-b border-[var(--color-rule)]">
                Expenses by Category
              </h2>
              <BreakdownPieChart
                data={data.charts.expensesByCategory}
                emptyLabel="No expenses recorded."
              />
            </div>
          </div>

          {/* Live Ledger Previews */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="sheet-surface p-5">
              <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--color-rule-2)]">
                <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold">
                  Recent Admissions
                </h2>
                <Link href="/dashboard/students" className="text-xs underline decoration-[var(--color-accent)]">
                  Open student register
                </Link>
              </div>
              {data.recentStudents.length === 0 ? (
                <p className="py-6 text-sm text-[var(--color-muted)]">No admissions in this range.</p>
              ) : (
                <table className="w-full border-collapse text-left mt-2">
                  <thead>
                    <tr className="border-b border-[var(--color-rule)] text-xs text-[var(--color-muted)]">
                      <th className="py-2 pr-3 font-medium">ID</th>
                      <th className="py-2 pr-3 font-medium">Name</th>
                      <th className="py-2 pr-3 font-medium">Course</th>
                      <th className="py-2 font-medium text-right">Deposited</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentStudents.map((s) => (
                      <tr key={s.studentId} className="border-t border-[var(--color-rule)] text-sm">
                        <td className="py-2.5 pr-3 font-[family-name:var(--font-outlier)] text-xs">
                          {s.studentId}
                        </td>
                        <td className="py-2.5 pr-3 font-[family-name:var(--font-display)] font-medium">
                          {s.sName}
                        </td>
                        <td className="py-2.5 pr-3">{s.course}</td>
                        <td className="py-2.5 num font-[family-name:var(--font-outlier)] text-right">
                          {formatINR(s.depositFee)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="sheet-surface p-5">
              <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--color-rule-2)]">
                <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold">
                  Today&apos;s Attendance Log
                </h2>
                <Link href="/dashboard/attendance" className="text-xs underline decoration-[var(--color-accent)]">
                  Open check-in desk
                </Link>
              </div>
              {data.recentAttendance.length === 0 ? (
                <p className="py-6 text-sm text-[var(--color-muted)]">
                  No check-ins recorded yet today.
                </p>
              ) : (
                <table className="w-full border-collapse text-left mt-2">
                  <thead>
                    <tr className="border-b border-[var(--color-rule)] text-xs text-[var(--color-muted)]">
                      <th className="py-2 pr-3 font-medium">Student</th>
                      <th className="py-2 pr-3 font-medium">Course</th>
                      <th className="py-2 pr-3 font-medium text-right">Check In</th>
                      <th className="py-2 font-medium text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentAttendance.map((a) => (
                      <tr key={a.id} className="border-t border-[var(--color-rule)] text-sm">
                        <td className="py-2.5 pr-3">
                          <span className="font-[family-name:var(--font-display)] font-medium">
                            {a.student.sName}
                          </span>{" "}
                          <span className="font-[family-name:var(--font-outlier)] text-xs text-[var(--color-muted)]">
                            {a.studentId}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3">{a.student.course}</td>
                        <td className="py-2.5 pr-3 num font-[family-name:var(--font-outlier)] text-right">
                          {new Date(a.checkInAt).toLocaleTimeString("en-IN", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>
                        <td className="py-2.5 text-right text-xs font-medium">
                          {a.checkOutAt ? "Checked Out" : "In Lab"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
