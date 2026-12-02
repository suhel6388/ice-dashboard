"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, ChevronDown, ChevronRight } from "lucide-react";
import { formatINR } from "@/lib/constants";
import { EmptyState, ErrorBanner, TableSkeleton } from "@/components/ui/DataState";

interface InstallmentSummaryRow {
  studentId: string;
  sName: string;
  course: string;
  mob: string;
  totalInstallmentCount: number;
  totalAmount: number;
  totalPaid: number;
  pendingAmount: number;
  nextDueDate: string | null;
  monthsOverdue: number;
  status: "Paid" | "Overdue" | "Current Due" | "Upcoming";
  installments: Array<{
    srNo: number;
    installmentNo: number | null;
    dueDate: string | null;
    amount: number;
    paidAmount: number;
    paidDate: string | null;
  }>;
}

export function InstallmentsWorkspace({ feeBasePath = "/dashboard/fees" }: { feeBasePath?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const search = searchParams.get("search") ?? "";
  const status = searchParams.get("status") ?? "All";
  const overdue = searchParams.get("overdue") ?? "All";
  const page = Number(searchParams.get("page") ?? "1") || 1;

  const [searchInput, setSearchInput] = useState(search);
  const [items, setItems] = useState<InstallmentSummaryRow[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [summary, setSummary] = useState({
    totalPendingAmount: 0,
    overdueCount: 0,
    currentDueCount: 0,
    paidCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const updateQuery = useCallback(
    (updates: Record<string, string | number | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (v === null || v === "" || v === "All" || (k === "page" && v === 1)) {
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

  const fetchInstallments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (status !== "All") params.set("status", status);
      if (overdue !== "All") params.set("overdue", overdue);
      params.set("page", String(page));

      const res = await fetch(`/api/installments?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to fetch installments.");

      setItems(json.items ?? []);
      setTotal(json.total ?? 0);
      setTotalPages(json.totalPages ?? 1);
      setSummary(
        json.summary ?? {
          totalPendingAmount: 0,
          overdueCount: 0,
          currentDueCount: 0,
          paidCount: 0,
        }
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load installments.");
    } finally {
      setLoading(false);
    }
  }, [overdue, page, search, status]);

  useEffect(() => {
    fetchInstallments();
  }, [fetchInstallments]);

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b-2 border-[var(--color-ink)]">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[var(--color-ink)]">
          Installment Schedule &amp; Dues
        </h1>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          Track monthly due dates, overdue accounts, and settle payments in order.
        </p>
      </div>

      {/* Summary Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border-t-2 border-[var(--color-ink)] sheet-surface">
        <div className="p-4 border-b lg:border-b-0 lg:border-r border-[var(--color-rule)]">
          <div className="text-xs text-[var(--color-muted)]">Total Pending</div>
          <div className="mt-1 font-[family-name:var(--font-outlier)] text-2xl font-medium num">
            {formatINR(summary.totalPendingAmount)}
          </div>
        </div>
        <div className="p-4 border-b lg:border-b-0 lg:border-r border-[var(--color-rule)]">
          <div className="text-xs text-[var(--color-muted)]">Overdue Students</div>
          <div className="mt-1 font-[family-name:var(--font-outlier)] text-2xl font-medium num text-[var(--color-error)]">
            {summary.overdueCount}
          </div>
        </div>
        <div className="p-4 border-r border-[var(--color-rule)]">
          <div className="text-xs text-[var(--color-muted)]">Current Due (30d)</div>
          <div className="mt-1 font-[family-name:var(--font-outlier)] text-2xl font-medium num">
            {summary.currentDueCount}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[var(--color-muted)]">Fully Paid</div>
          <div className="mt-1 font-[family-name:var(--font-outlier)] text-2xl font-medium num text-[var(--color-success)]">
            {summary.paidCount}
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
        <div className="md:col-span-5">
          <label htmlFor="inst-search" className="block text-xs text-[var(--color-muted)] mb-1">
            Search student
          </label>
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)] pointer-events-none"
            />
            <input
              id="inst-search"
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Name, ID, or mobile"
              className="field-input pl-9"
            />
          </div>
        </div>

        <div className="md:col-span-3">
          <label htmlFor="inst-status" className="block text-xs text-[var(--color-muted)] mb-1">
            Status
          </label>
          <select
            id="inst-status"
            value={status}
            onChange={(e) => updateQuery({ status: e.target.value, page: 1 })}
            className="field-input"
          >
            {["All", "Overdue", "Current Due", "Upcoming", "Paid"].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="inst-overdue" className="block text-xs text-[var(--color-muted)] mb-1">
            Months Overdue
          </label>
          <select
            id="inst-overdue"
            value={overdue}
            onChange={(e) => updateQuery({ overdue: e.target.value, page: 1 })}
            className="field-input"
          >
            {["All", "0", "1", "2", "3", "4+"].map((o) => (
              <option key={o} value={o}>
                {o}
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

      {loading ? (
        <TableSkeleton rows={6} cols={6} />
      ) : error ? (
        <ErrorBanner message={error} onRetry={fetchInstallments} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No installment schedules match"
          description="Installment schedules are created automatically when admitting students with installment counts greater than zero."
        />
      ) : (
        <div className="sheet-surface overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b-2 border-[var(--color-rule-2)]">
                <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium">Student</th>
                <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium">Course</th>
                <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium">Next Due</th>
                <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium text-right">Paid</th>
                <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium text-right">Pending</th>
                <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium">Status</th>
                <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((row) => {
                const expanded = expandedId === row.studentId;
                return (
                  <tr key={row.studentId} className="border-t border-[var(--color-rule)]">
                    <td colSpan={7} className="p-0">
                      <div className="grid grid-cols-7 items-center hover:bg-[var(--color-paper-2)]">
                        <div className="py-3 px-4 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedId(expanded ? null : row.studentId)
                            }
                            aria-expanded={expanded}
                            aria-label={`Toggle installment breakdown for ${row.sName}`}
                            className="p-1 cursor-pointer"
                          >
                            {expanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                          </button>
                          <div>
                            <div className="font-[family-name:var(--font-display)] font-medium text-sm">
                              {row.sName}
                            </div>
                            <div className="font-[family-name:var(--font-outlier)] text-xs text-[var(--color-muted)]">
                              {row.studentId}
                            </div>
                          </div>
                        </div>

                        <div className="py-3 px-4 text-sm">{row.course}</div>
                        <div className="py-3 px-4 font-[family-name:var(--font-outlier)] text-sm">
                          {row.nextDueDate ?? "—"}
                        </div>
                        <div className="py-3 px-4 num font-[family-name:var(--font-outlier)] text-sm text-right">
                          {formatINR(row.totalPaid)}
                        </div>
                        <div className="py-3 px-4 num font-[family-name:var(--font-outlier)] text-sm text-right font-medium">
                          {formatINR(row.pendingAmount)}
                        </div>
                        <div className="py-3 px-4 text-xs font-[family-name:var(--font-display)] font-medium">
                          <span
                            className={
                              row.status === "Overdue"
                                ? "text-[var(--color-error)]"
                                : row.status === "Paid"
                                  ? "text-[var(--color-success)]"
                                  : "text-[var(--color-accent)]"
                            }
                          >
                            {row.status}
                            {row.monthsOverdue > 0 ? ` (${row.monthsOverdue}m)` : ""}
                          </span>
                        </div>
                        <div className="py-3 px-4 text-right">
                          {row.pendingAmount > 0 ? (
                            <Link
                              href={`${feeBasePath}?collect=${encodeURIComponent(row.studentId)}`}
                              className="btn-quiet min-h-[32px] px-3 text-xs"
                            >
                              Collect
                            </Link>
                          ) : (
                            <span className="text-xs text-[var(--color-muted)]">Settled</span>
                          )}
                        </div>
                      </div>

                      {expanded && (
                        <div className="well-surface px-8 py-4 border-t border-[var(--color-rule)]">
                          <table className="w-full text-left border-collapse text-xs">
                            <thead>
                              <tr className="border-b border-[var(--color-rule-2)] text-[var(--color-muted)]">
                                <th className="py-1.5 pr-4">#</th>
                                <th className="py-1.5 pr-4">Due Date</th>
                                <th className="py-1.5 pr-4 text-right">Amount</th>
                                <th className="py-1.5 pr-4 text-right">Paid</th>
                                <th className="py-1.5">Paid Date</th>
                              </tr>
                            </thead>
                            <tbody>
                              {row.installments.map((inst) => (
                                <tr key={inst.srNo} className="border-t border-[var(--color-rule)]">
                                  <td className="py-1.5 pr-4 font-[family-name:var(--font-outlier)]">
                                    {inst.installmentNo ?? "—"}
                                  </td>
                                  <td className="py-1.5 pr-4 font-[family-name:var(--font-outlier)]">
                                    {inst.dueDate ?? "—"}
                                  </td>
                                  <td className="py-1.5 pr-4 num font-[family-name:var(--font-outlier)] text-right">
                                    {formatINR(inst.amount)}
                                  </td>
                                  <td className="py-1.5 pr-4 num font-[family-name:var(--font-outlier)] text-right">
                                    {formatINR(inst.paidAmount)}
                                  </td>
                                  <td className="py-1.5 font-[family-name:var(--font-outlier)]">
                                    {inst.paidDate ?? "Pending"}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="px-4 py-3 border-t border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="text-[var(--color-muted)]">
              Page {page} of {totalPages} ({total} students)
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
    </div>
  );
}
