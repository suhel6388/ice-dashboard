"use client";

import { useCallback, useEffect, useState } from "react";
import { Download } from "lucide-react";
import * as XLSX from "xlsx";
import { formatDateISO, formatINR } from "@/lib/constants";
import { ErrorBanner, TableSkeleton } from "@/components/ui/DataState";

interface ReportPayload {
  totals: {
    studentCount: number;
    totalCourseFees: number;
    totalDeposits: number;
    totalPending: number;
    totalFeeReceipts: number;
    totalExpenses: number;
    attendanceSessions: number;
  };
  students: Array<Record<string, unknown>>;
  fees: Array<Record<string, unknown>>;
  expenses: Array<Record<string, unknown>>;
  attendances: Array<Record<string, unknown>>;
}

export function ReportsWorkspace() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [data, setData] = useState<ReportPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      const res = await fetch(`/api/reports?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to load report.");
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load reports.");
    } finally {
      setLoading(false);
    }
  }, [from, to]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  function exportFullWorkbook() {
    if (!data) return;
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(data.students), "Admissions");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(data.fees), "Fee_Receipts");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(data.expenses), "Expenses");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(data.attendances), "Attendance");
    XLSX.writeFile(wb, `ice-institute-report-${formatDateISO(new Date())}.xlsx`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b-2 border-[var(--color-ink)]">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[var(--color-ink)]">
            Institute Reports &amp; Exports
          </h1>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Generate date-bounded summaries across admissions, fees, expenses, and attendance.
          </p>
        </div>

        <button
          type="button"
          disabled={!data}
          onClick={exportFullWorkbook}
          className="btn-primary"
        >
          <Download size={16} />
          <span>Export Workbook (.xlsx)</span>
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          loadReports();
        }}
        className="sheet-surface p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
      >
        <div>
          <label htmlFor="rep-from" className="block text-xs text-[var(--color-muted)] mb-1">
            From Date
          </label>
          <input
            id="rep-from"
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="field-input"
          />
        </div>
        <div>
          <label htmlFor="rep-to" className="block text-xs text-[var(--color-muted)] mb-1">
            To Date
          </label>
          <input
            id="rep-to"
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="field-input"
          />
        </div>
        <div>
          <button type="submit" className="btn-quiet w-full min-h-[40px]">
            Apply Date Range
          </button>
        </div>
      </form>

      {loading ? (
        <TableSkeleton rows={4} cols={4} />
      ) : error ? (
        <ErrorBanner message={error} onRetry={loadReports} />
      ) : data ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="sheet-surface p-5">
            <div className="text-xs text-[var(--color-muted)]">Admissions in Range</div>
            <div className="mt-1 font-[family-name:var(--font-outlier)] text-3xl font-medium num">
              {data.totals.studentCount}
            </div>
          </div>
          <div className="sheet-surface p-5">
            <div className="text-xs text-[var(--color-muted)]">Total Course Fee Value</div>
            <div className="mt-1 font-[family-name:var(--font-outlier)] text-3xl font-medium num">
              {formatINR(data.totals.totalCourseFees)}
            </div>
          </div>
          <div className="sheet-surface p-5">
            <div className="text-xs text-[var(--color-muted)]">Total Pending Balance</div>
            <div className="mt-1 font-[family-name:var(--font-outlier)] text-3xl font-medium num text-[var(--color-accent)]">
              {formatINR(data.totals.totalPending)}
            </div>
          </div>
          <div className="sheet-surface p-5">
            <div className="text-xs text-[var(--color-muted)]">Fee Receipts Collected</div>
            <div className="mt-1 font-[family-name:var(--font-outlier)] text-3xl font-medium num text-[var(--color-success)]">
              {formatINR(data.totals.totalFeeReceipts)}
            </div>
          </div>
          <div className="sheet-surface p-5">
            <div className="text-xs text-[var(--color-muted)]">Expenses Recorded</div>
            <div className="mt-1 font-[family-name:var(--font-outlier)] text-3xl font-medium num text-[var(--color-error)]">
              {formatINR(data.totals.totalExpenses)}
            </div>
          </div>
          <div className="sheet-surface p-5">
            <div className="text-xs text-[var(--color-muted)]">Attendance Check-Ins</div>
            <div className="mt-1 font-[family-name:var(--font-outlier)] text-3xl font-medium num">
              {data.totals.attendanceSessions}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
