"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Plus, Download, Printer, Search, X, ArrowUpDown } from "lucide-react";
import * as XLSX from "xlsx";
import { PAYMENT_MODES, formatDateISO, formatINR } from "@/lib/constants";
import { EmptyState, ErrorBanner, StatusBadge, TableSkeleton } from "@/components/ui/DataState";
import { openReceiptPdf, type InstitutePdfMeta } from "@/components/pdf/PdfGenerators";
import { BreakdownPieChart } from "@/components/charts/DashboardCharts";

interface FeeRecord {
  id: number;
  studentId: string;
  sName: string;
  fName: string | null;
  course: string;
  date: string;
  receiptNo: number;
  feeAmt: number;
  mob: string;
  submitBy: string | null;
  paymentMode: string | null;
}

const DATE_RANGES = [
  { label: "All Time", value: "all" },
  { label: "Today", value: "today" },
  { label: "Last 7 Days", value: "week" },
  { label: "Last 30 Days", value: "month" },
  { label: "This Year", value: "year" },
];

export function FeesWorkspace() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const search = searchParams.get("search") ?? "";
  const range = searchParams.get("range") ?? "all";
  const page = Number(searchParams.get("page") ?? "1") || 1;
  const prefillStudent = searchParams.get("collect") ?? "";

  const [searchInput, setSearchInput] = useState(search);
  const [records, setRecords] = useState<FeeRecord[]>([]);
  const [sortKey, setSortKey] = useState<"receiptNo" | "date" | "feeAmt">("receiptNo");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [summary, setSummary] = useState({
    totalAmount: 0,
    totalCount: 0,
    todayAmount: 0,
    weekAmount: 0,
  });
  const [byCourse, setByCourse] = useState<Array<{ name: string; value: number }>>([]);
  const [byMode, setByMode] = useState<Array<{ name: string; value: number }>>([]);
  const [institute, setInstitute] = useState<InstitutePdfMeta | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Collect Fee Drawer
  const [drawerOpen, setDrawerOpen] = useState(Boolean(prefillStudent));
  const [studentId, setStudentId] = useState(prefillStudent);
  const [studentInfo, setStudentInfo] = useState<{
    sName: string;
    fName: string;
    course: string;
    mob: string;
    dueFee: number;
  } | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [receiptNo, setReceiptNo] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [feeAmt, setFeeAmt] = useState("");
  const [paymentMode, setPaymentMode] = useState<"Cash" | "UPI" | "Bank">("Cash");
  const [submitBy, setSubmitBy] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const updateQuery = useCallback(
    (updates: Record<string, string | number | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (v === null || v === "" || v === "all" || (k === "page" && v === 1)) {
          next.delete(k);
        } else {
          next.set(k, String(v));
        }
      }
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const fetchFees = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (range !== "all") params.set("range", range);
      params.set("page", String(page));
      params.set("pageSize", "10");

      const res = await fetch(`/api/fees?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to load fee ledger.");

      setRecords(json.records ?? []);
      setTotal(json.total ?? 0);
      setTotalPages(json.totalPages ?? 1);
      setSummary(
        json.summary ?? { totalAmount: 0, totalCount: 0, todayAmount: 0, weekAmount: 0 }
      );
      setByCourse(json.byCourse ?? []);
      setByMode(json.byPaymentMode ?? []);
      if (json.institute) setInstitute(json.institute);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load fee records.");
    } finally {
      setLoading(false);
    }
  }, [page, range, search]);

  useEffect(() => {
    fetchFees();
  }, [fetchFees]);

  const lookupStudent = useCallback(async (id: string) => {
    const trimmed = id.trim();
    if (!trimmed) {
      setStudentInfo(null);
      setLookupError(null);
      return;
    }
    setLookupError(null);
    try {
      const res = await fetch(`/api/students/${encodeURIComponent(trimmed)}`);
      const json = await res.json();
      if (!res.ok || !json.student) {
        setStudentInfo(null);
        setLookupError("Student ID not found.");
        return;
      }
      setStudentInfo(json.student);
      setSubmitBy(json.student.sName);
    } catch {
      setLookupError("Failed to look up student.");
    }
  }, []);

  async function openCollectDrawer(initialStudentId = "") {
    setDrawerOpen(true);
    setFormError(null);
    setStudentId(initialStudentId);
    setFeeAmt("");
    setDate(new Date().toISOString().slice(0, 10));
    try {
      const res = await fetch("/api/fees?nextReceipt=true");
      const json = await res.json();
      if (res.ok && json.nextReceiptNo) {
        setReceiptNo(String(json.nextReceiptNo));
      }
    } catch {
      // Auto-generated on server
    }
    if (initialStudentId) {
      await lookupStudent(initialStudentId);
    } else {
      setStudentInfo(null);
    }
  }

  useEffect(() => {
    if (prefillStudent) {
      openCollectDrawer(prefillStudent);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefillStudent]);

  async function handleCollectSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/fees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: studentId.trim(),
          date,
          feeAmt: Number(feeAmt),
          paymentMode,
          submitBy: submitBy.trim() || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to record fee.");

      setDrawerOpen(false);
      await fetchFees();

      await openReceiptPdf({
        receiptNo: json.fee.receiptNo,
        date: formatDateISO(json.fee.date),
        studentId: json.fee.studentId,
        sName: json.fee.sName,
        fName: json.fee.fName,
        mob: json.fee.mob,
        course: json.fee.course,
        feeAmt: json.fee.feeAmt,
        paymentMode: json.fee.paymentMode,
        submitBy: json.fee.submitBy,
        dueAmount: json.dueAmount,
        institute: json.institute ?? institute,
      });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not collect fee.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleExportExcel() {
    const rows = records.map((r) => ({
      "Receipt No": r.receiptNo,
      Date: formatDateISO(r.date),
      "Student ID": r.studentId,
      "Student Name": r.sName,
      Course: r.course,
      "Amount (INR)": r.feeAmt,
      "Payment Mode": r.paymentMode ?? "Cash",
      "Submitted By": r.submitBy ?? "",
    }));
    const sheet = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, sheet, "Fee_Ledger");
    XLSX.writeFile(wb, `ice-fee-ledger-${new Date().toISOString().slice(0, 10)}.xlsx`);
  }

  const sortedRecords = [...records].sort((a, b) => {
    const dir = sortDir === "asc" ? 1 : -1;
    if (sortKey === "receiptNo" || sortKey === "feeAmt") {
      return (a[sortKey] - b[sortKey]) * dir;
    }
    return a.date.localeCompare(b.date) * dir;
  });

  function toggleSort(key: "receiptNo" | "date" | "feeAmt") {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-[var(--color-rule)]">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--color-ink)]">
            Fee Ledger &amp; Serial Receipts
          </h1>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Collect fees, auto-settle installments FIFO, and print A5 serial receipts.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={handleExportExcel} className="btn-quiet">
            <Download size={16} />
            <span>Export Excel</span>
          </button>
          <button type="button" onClick={() => openCollectDrawer()} className="btn-primary">
            <Plus size={16} />
            <span>Collect fee</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="sheet-surface p-4">
          <div className="text-xs text-[var(--color-muted)]">Filtered Total</div>
          <div className="mt-1 font-[family-name:var(--font-outlier)] text-2xl font-bold num text-[var(--color-ink)]">
            {formatINR(summary.totalAmount)}
          </div>
        </div>
        <div className="sheet-surface p-4">
          <div className="text-xs text-[var(--color-muted)]">Receipts Count</div>
          <div className="mt-1 font-[family-name:var(--font-outlier)] text-2xl font-bold num text-[var(--color-accent)]">
            {summary.totalCount}
          </div>
        </div>
        <div className="sheet-surface p-4">
          <div className="text-xs text-[var(--color-muted)]">Today Collected</div>
          <div className="mt-1 font-[family-name:var(--font-outlier)] text-2xl font-bold num text-[var(--color-success)]">
            {formatINR(summary.todayAmount)}
          </div>
        </div>
        <div className="sheet-surface p-4">
          <div className="text-xs text-[var(--color-muted)]">Last 7 Days</div>
          <div className="mt-1 font-[family-name:var(--font-outlier)] text-2xl font-bold num text-[var(--color-ink)]">
            {formatINR(summary.weekAmount)}
          </div>
        </div>
      </div>

      {/* Filters */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateQuery({ search: searchInput, page: 1 });
        }}
        className="sheet-surface p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
      >
        <div className="md:col-span-6">
          <label htmlFor="fee-search" className="block text-xs text-[var(--color-muted)] mb-1">
            Search by receipt no, student ID, or name
          </label>
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-muted)] pointer-events-none"
            />
            <input
              id="fee-search"
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="1041 or ICE20261"
              className="field-input pl-11"
            />
          </div>
        </div>

        <div className="md:col-span-4">
          <label htmlFor="fee-range" className="block text-xs text-[var(--color-muted)] mb-1">
            Date Period
          </label>
          <select
            id="fee-range"
            value={range}
            onChange={(e) => updateQuery({ range: e.target.value, page: 1 })}
            className="field-input"
          >
            {DATE_RANGES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <button type="submit" className="btn-quiet w-full min-h-[40px]">
            Filter
          </button>
        </div>
      </form>

      {/* Ledger Table */}
      {loading ? (
        <TableSkeleton rows={6} cols={7} />
      ) : error ? (
        <ErrorBanner message={error} onRetry={fetchFees} />
      ) : records.length === 0 ? (
        <EmptyState
          title="No fee receipts found"
          description="Collect a fee payment or adjust the date filter to view past receipts."
          actionLabel="Collect fee"
          onAction={() => openCollectDrawer()}
        />
      ) : (
        <div className="sheet-surface overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--color-rule-2)]">
                <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium">
                  <button type="button" onClick={() => toggleSort("receiptNo")} className="inline-flex items-center gap-1 hover:text-[var(--color-ink)] cursor-pointer">
                    <span>Receipt No</span>
                    <ArrowUpDown size={13} />
                  </button>
                </th>
                <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium">
                  <button type="button" onClick={() => toggleSort("date")} className="inline-flex items-center gap-1 hover:text-[var(--color-ink)] cursor-pointer">
                    <span>Date</span>
                    <ArrowUpDown size={13} />
                  </button>
                </th>
                <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium">Student</th>
                <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium">Course</th>
                <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium">Mode</th>
                <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium text-right">
                  <button type="button" onClick={() => toggleSort("feeAmt")} className="inline-flex items-center gap-1 hover:text-[var(--color-ink)] cursor-pointer">
                    <span>Amount</span>
                    <ArrowUpDown size={13} />
                  </button>
                </th>
                <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium text-right">Receipt</th>
              </tr>
            </thead>
            <tbody>
              {sortedRecords.map((r) => (
                <tr key={r.id} className="border-t border-[var(--color-rule)] hover:bg-[var(--color-paper-2)]">
                  <td className="py-3 px-4 font-[family-name:var(--font-outlier)] text-sm font-medium">
                    {institute?.receiptPrefix
                      ? `${institute.receiptPrefix}-${String(r.receiptNo).padStart(4, "0")}`
                      : `#${String(r.receiptNo).padStart(4, "0")}`}
                  </td>
                  <td className="py-3 px-4 font-[family-name:var(--font-outlier)] text-sm">
                    {formatDateISO(r.date)}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-[family-name:var(--font-display)] font-medium text-sm">
                      {r.sName}
                    </div>
                    <div className="font-[family-name:var(--font-outlier)] text-xs text-[var(--color-muted)]">
                      {r.studentId}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm">{r.course}</td>
                  <td className="py-3 px-4 text-sm">
                    <StatusBadge label={r.paymentMode ?? "Cash"} tone="neutral" />
                  </td>
                  <td className="py-3 px-4 num font-[family-name:var(--font-outlier)] text-sm text-right font-medium">
                    {formatINR(r.feeAmt)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        openReceiptPdf({
                          receiptNo: r.receiptNo,
                          date: formatDateISO(r.date),
                          studentId: r.studentId,
                          sName: r.sName,
                          fName: r.fName,
                          mob: r.mob,
                          course: r.course,
                          feeAmt: r.feeAmt,
                          paymentMode: r.paymentMode,
                          submitBy: r.submitBy,
                          dueAmount: 0,
                          institute,
                        })
                      }
                      aria-label={`Print receipt ${r.receiptNo}`}
                      className="p-2 border border-[var(--color-rule)] rounded-[2px] hover:bg-[var(--color-paper-3)] cursor-pointer inline-flex items-center gap-1 text-xs"
                    >
                      <Printer size={14} />
                      <span>PDF</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="px-4 py-3 border-t border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="text-[var(--color-muted)]">
              Page {page} of {totalPages} ({total} receipts)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => updateQuery({ page: page - 1 })}
                className="btn-quiet min-h-[36px] px-3"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => updateQuery({ page: page + 1 })}
                className="btn-quiet min-h-[36px] px-3"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Breakdown Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="sheet-surface p-5">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold pb-3 border-b border-[var(--color-rule)]">
            Collection by Course
          </h2>
          <BreakdownPieChart data={byCourse} emptyLabel="No course breakdown in this period." />
        </div>
        <div className="sheet-surface p-5">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold pb-3 border-b border-[var(--color-rule)]">
            Collection by Payment Mode
          </h2>
          <BreakdownPieChart data={byMode} emptyLabel="No payment mode breakdown in this period." />
        </div>
      </div>

      {/* Collect Fee Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-[var(--z-modal)] flex justify-end bg-[var(--color-scrim)]"
          role="dialog"
          aria-modal="true"
          aria-label="Collect student fee"
        >
          <div className="w-full max-w-lg bg-[var(--color-paper)] h-full overflow-y-auto border-l border-[var(--color-rule)] p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-[var(--color-rule)]">
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold">
                Collect fee
              </h2>
              <button
                type="button"
                aria-label="Close form"
                onClick={() => setDrawerOpen(false)}
                className="p-2 border border-[var(--color-rule-2)] rounded-[2px] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCollectSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="collect-sid" className="block text-xs text-[var(--color-muted)] mb-1">
                  Student ID *
                </label>
                <div className="flex gap-2">
                  <input
                    id="collect-sid"
                    type="text"
                    required
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value.toUpperCase())}
                    placeholder="ICE20261"
                    className="field-input font-[family-name:var(--font-outlier)]"
                  />
                  <button
                    type="button"
                    onClick={() => lookupStudent(studentId)}
                    className="btn-quiet min-h-[40px]"
                  >
                    Lookup
                  </button>
                </div>
                {lookupError && (
                  <p className="mt-1 text-xs text-[var(--color-error)]">{lookupError}</p>
                )}
              </div>

              {studentInfo && (
                <div className="well-surface p-3 text-sm space-y-1">
                  <div className="font-[family-name:var(--font-display)] font-semibold">
                    {studentInfo.sName} ({studentInfo.course})
                  </div>
                  <div className="text-xs text-[var(--color-muted)]">
                    Father: {studentInfo.fName} | Mobile: {studentInfo.mob}
                  </div>
                  <div className="text-xs font-[family-name:var(--font-outlier)]">
                    Current Balance Due: {formatINR(studentInfo.dueFee)}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="collect-receipt" className="block text-xs text-[var(--color-muted)] mb-1">
                    Serial Receipt (Auto-Assigned)
                  </label>
                  <input
                    id="collect-receipt"
                    type="text"
                    readOnly
                    value={
                      receiptNo
                        ? institute?.receiptPrefix
                          ? `${institute.receiptPrefix}-${String(receiptNo).padStart(4, "0")}`
                          : `#${String(receiptNo).padStart(4, "0")}`
                        : "Auto serial"
                    }
                    className="field-input font-[family-name:var(--font-outlier)] bg-[var(--color-paper-2)] text-[var(--color-muted)] cursor-not-allowed"
                  />
                </div>
                <div>
                  <label htmlFor="collect-date" className="block text-xs text-[var(--color-muted)] mb-1">
                    Payment Date *
                  </label>
                  <input
                    id="collect-date"
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="field-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="collect-amt" className="block text-xs text-[var(--color-muted)] mb-1">
                    Amount (INR) *
                  </label>
                  <input
                    id="collect-amt"
                    type="number"
                    min={1}
                    required
                    value={feeAmt}
                    onChange={(e) => setFeeAmt(e.target.value)}
                    className="field-input font-[family-name:var(--font-outlier)]"
                  />
                </div>
                <div>
                  <label htmlFor="collect-mode" className="block text-xs text-[var(--color-muted)] mb-1">
                    Payment Mode *
                  </label>
                  <select
                    id="collect-mode"
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value as "Cash" | "UPI" | "Bank")}
                    className="field-input"
                  >
                    {PAYMENT_MODES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="collect-submitby" className="block text-xs text-[var(--color-muted)] mb-1">
                  Submitted By
                </label>
                <input
                  id="collect-submitby"
                  type="text"
                  value={submitBy}
                  onChange={(e) => setSubmitBy(e.target.value)}
                  className="field-input"
                />
              </div>

              {formError && (
                <div
                  role="alert"
                  className="p-3 border border-[var(--color-error)] text-sm text-[var(--color-error)]"
                >
                  {formError}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-[var(--color-rule)]">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="btn-quiet"
                >
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn-primary">
                  {submitting ? "Posting…" : "Save & Open Receipt"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
