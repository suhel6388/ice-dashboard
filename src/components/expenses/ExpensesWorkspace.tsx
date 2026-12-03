"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Plus, Trash2, X } from "lucide-react";
import { EXPENSE_CATEGORIES, PAYMENT_MODES, formatDateISO, formatINR } from "@/lib/constants";
import { EmptyState, ErrorBanner, StatusBadge, TableSkeleton } from "@/components/ui/DataState";
import { BreakdownPieChart } from "@/components/charts/DashboardCharts";

interface ExpenseRow {
  id: number;
  title: string;
  category: string;
  amount: number;
  date: string;
  paymentMode: string;
  description: string;
}

const MONTHS = [
  { label: "All Months", value: "all" },
  { label: "January", value: "1" },
  { label: "February", value: "2" },
  { label: "March", value: "3" },
  { label: "April", value: "4" },
  { label: "May", value: "5" },
  { label: "June", value: "6" },
  { label: "July", value: "7" },
  { label: "August", value: "8" },
  { label: "September", value: "9" },
  { label: "October", value: "10" },
  { label: "November", value: "11" },
  { label: "December", value: "12" },
];

export function ExpensesWorkspace({ canDelete = false }: { canDelete?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const month = searchParams.get("month") ?? "all";
  const category = searchParams.get("category") ?? "all";
  const page = Number(searchParams.get("page") ?? "1") || 1;

  const [records, setRecords] = useState<ExpenseRow[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [byCategory, setByCategory] = useState<Array<{ name: string; value: number }>>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [summary, setSummary] = useState({
    totalExpense: 0,
    totalTransactions: 0,
    avgExpense: 0,
    topCategory: "—",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Add Expense Drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [formCategory, setFormCategory] = useState<string>(EXPENSE_CATEGORIES[0]);
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [paymentMode, setPaymentMode] = useState<"Cash" | "UPI" | "Bank">("Cash");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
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

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (month !== "all") params.set("month", month);
      if (category !== "all") params.set("category", category);
      params.set("page", String(page));

      const res = await fetch(`/api/expenses?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to fetch expenses.");

      setRecords(json.records ?? []);
      setCategories(json.categories ?? []);
      setByCategory(json.byCategory ?? []);
      setTotal(json.total ?? 0);
      setTotalPages(json.totalPages ?? 1);
      setSummary(
        json.summary ?? {
          totalExpense: 0,
          totalTransactions: 0,
          avgExpense: 0,
          topCategory: "—",
        }
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load expenses.");
    } finally {
      setLoading(false);
    }
  }, [category, month, page]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category: formCategory,
          amount: Number(amount),
          date,
          paymentMode,
          description,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to save expense.");

      setDrawerOpen(false);
      setTitle("");
      setAmount("");
      setDescription("");
      await fetchExpenses();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not save expense.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Delete this expense entry?")) return;
    try {
      const res = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error ?? "Delete failed.");
      }
      await fetchExpenses();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete expense.");
    }
  }

  const filterCategoryOptions = Array.from(
    new Set([...EXPENSE_CATEGORIES, ...categories])
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-[var(--color-rule)]">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--color-ink)]">
            Expense Register
          </h1>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Track salaries, stationery, maintenance, and utility payouts.
          </p>
        </div>

        <button type="button" onClick={() => setDrawerOpen(true)} className="btn-primary">
          <Plus size={16} />
          <span>Add expense</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="sheet-surface p-4">
          <div className="text-xs text-[var(--color-muted)]">Total Expenses</div>
          <div className="mt-1 font-[family-name:var(--font-outlier)] text-2xl font-bold num text-[var(--color-error)]">
            {formatINR(summary.totalExpense)}
          </div>
        </div>
        <div className="sheet-surface p-4">
          <div className="text-xs text-[var(--color-muted)]">Transactions</div>
          <div className="mt-1 font-[family-name:var(--font-outlier)] text-2xl font-bold num">
            {summary.totalTransactions}
          </div>
        </div>
        <div className="sheet-surface p-4">
          <div className="text-xs text-[var(--color-muted)]">Average Payout</div>
          <div className="mt-1 font-[family-name:var(--font-outlier)] text-2xl font-bold num">
            {formatINR(summary.avgExpense)}
          </div>
        </div>
        <div className="sheet-surface p-4">
          <div className="text-xs text-[var(--color-muted)]">Top Category</div>
          <div className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold text-[var(--color-accent)]">
            {summary.topCategory}
          </div>
        </div>
      </div>

      {/* Filter Row */}
      <div className="sheet-surface p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="exp-month" className="block text-xs text-[var(--color-muted)] mb-1">
            Month
          </label>
          <select
            id="exp-month"
            value={month}
            onChange={(e) => updateQuery({ month: e.target.value, page: 1 })}
            className="field-input"
          >
            {MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="exp-cat" className="block text-xs text-[var(--color-muted)] mb-1">
            Category
          </label>
          <select
            id="exp-cat"
            value={category}
            onChange={(e) => updateQuery({ category: e.target.value, page: 1 })}
            className="field-input"
          >
            <option value="all">All Categories</option>
            {filterCategoryOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={5} cols={6} />
      ) : error ? (
        <ErrorBanner message={error} onRetry={fetchExpenses} />
      ) : records.length === 0 ? (
        <EmptyState
          title="No expense records found"
          description="Record an expense or clear your month and category filters."
          actionLabel="Add expense"
          onAction={() => setDrawerOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 sheet-surface overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b-2 border-[var(--color-rule-2)]">
                  <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium">Date</th>
                  <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium">Title</th>
                  <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium">Category</th>
                  <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium">Mode</th>
                  <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium text-right">Amount</th>
                  {canDelete && (
                    <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium text-right">
                      Action
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.id} className="border-t border-[var(--color-rule)] hover:bg-[var(--color-paper-2)]">
                    <td className="py-3 px-4 font-[family-name:var(--font-outlier)] text-sm">
                      {formatDateISO(r.date)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-[family-name:var(--font-display)] font-medium text-sm">
                        {r.title}
                      </div>
                      {r.description && (
                        <div className="text-xs text-[var(--color-muted)]">{r.description}</div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-sm">
                      <StatusBadge label={r.category} tone="accent" />
                    </td>
                    <td className="py-3 px-4 text-sm">
                      <StatusBadge label={r.paymentMode} tone="neutral" />
                    </td>
                    <td className="py-3 px-4 num font-[family-name:var(--font-outlier)] text-sm text-right font-medium">
                      {formatINR(r.amount)}
                    </td>
                    {canDelete && (
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(r.id)}
                          aria-label={`Delete expense ${r.title}`}
                          className="p-2 border border-[var(--color-rule)] rounded-[2px] text-[var(--color-error)] hover:bg-[var(--color-paper-3)] cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="px-4 py-3 border-t border-[var(--color-rule)] flex items-center justify-between text-sm">
              <span className="text-[var(--color-muted)]">
                Page {page} of {totalPages} ({total} entries)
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

          <div className="sheet-surface p-5">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold pb-3 border-b border-[var(--color-rule)]">
              By Category
            </h2>
            <BreakdownPieChart data={byCategory} emptyLabel="No expense data." />
          </div>
        </div>
      )}

      {drawerOpen && (
        <div
          className="fixed inset-0 z-[var(--z-modal)] flex justify-end bg-[var(--color-scrim)]"
          role="dialog"
          aria-modal="true"
          aria-label="Add expense"
        >
          <div className="w-full max-w-lg bg-[var(--color-paper)] h-full overflow-y-auto border-l border-[var(--color-rule)] p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-[var(--color-rule)]">
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold">
                Add expense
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

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div>
                <label htmlFor="e-title" className="block text-xs text-[var(--color-muted)] mb-1">
                  Expense Title *
                </label>
                <input
                  id="e-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="field-input"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="e-cat" className="block text-xs text-[var(--color-muted)] mb-1">
                    Category *
                  </label>
                  <select
                    id="e-cat"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="field-input"
                  >
                    {EXPENSE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="e-amt" className="block text-xs text-[var(--color-muted)] mb-1">
                    Amount (INR) *
                  </label>
                  <input
                    id="e-amt"
                    type="number"
                    min={1}
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="field-input font-[family-name:var(--font-outlier)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="e-date" className="block text-xs text-[var(--color-muted)] mb-1">
                    Date *
                  </label>
                  <input
                    id="e-date"
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="field-input"
                  />
                </div>
                <div>
                  <label htmlFor="e-mode" className="block text-xs text-[var(--color-muted)] mb-1">
                    Payment Mode *
                  </label>
                  <select
                    id="e-mode"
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
                <label htmlFor="e-desc" className="block text-xs text-[var(--color-muted)] mb-1">
                  Description
                </label>
                <textarea
                  id="e-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="field-input min-h-[80px]"
                />
              </div>

              {formError && (
                <div role="alert" className="p-3 border border-[var(--color-error)] text-sm text-[var(--color-error)]">
                  {formError}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-[var(--color-rule)]">
                <button type="button" onClick={() => setDrawerOpen(false)} className="btn-quiet">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? "Saving…" : "Save expense"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
