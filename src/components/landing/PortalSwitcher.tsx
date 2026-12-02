"use client";

import { useState } from "react";

type TabId = "admissions" | "fees" | "attendance";

const TABS: Array<{ id: TabId; label: string; summary: string }> = [
  {
    id: "admissions",
    label: "Admissions & IDs",
    summary: "Sequential ICE2026 codes, monthly installment plans, and A4 admission PDFs.",
  },
  {
    id: "fees",
    label: "Fee & Installments",
    summary: "Posts payments across pending installments in order and opens an A6 receipt PDF.",
  },
  {
    id: "attendance",
    label: "Check-In Attendance",
    summary: "Logs arrival and departure timestamps per lab batch with session duration.",
  },
];

export function PortalSwitcher() {
  const [active, setActive] = useState<TabId>("admissions");

  return (
    <div>
      <div
        role="tablist"
        aria-label="Portal modules"
        className="inline-flex flex-wrap border-2 border-[var(--color-ink)] bg-[var(--color-plate)] mb-6"
      >
        {TABS.map((tab, idx) => {
          const selected = active === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActive(tab.id)}
              className={`min-h-[44px] px-5 font-[family-name:var(--font-body)] text-sm font-medium cursor-pointer transition-colors ${
                idx > 0 ? "border-l-2 border-[var(--color-ink)]" : ""
              } ${
                selected
                  ? "bg-[var(--color-ink)] text-[var(--color-paper)]"
                  : "bg-[var(--color-plate)] text-[var(--color-ink)] hover:bg-[var(--color-accent-soft)]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        className="terrazzo-card p-6 md:p-8"
        data-slot="portal-preview"
        data-kind="product"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4 border-b-2 border-[var(--color-ink)]">
          <h3 className="font-[family-name:var(--font-display)] font-bold text-xl text-[var(--color-ink)]">
            {TABS.find((t) => t.id === active)?.label}
          </h3>
          <span className="font-[family-name:var(--font-body)] text-sm text-[var(--color-muted)]">
            {TABS.find((t) => t.id === active)?.summary}
          </span>
        </div>

        {active === "admissions" && (
          <div className="overflow-x-auto mt-4">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b-2 border-[var(--color-ink)]">
                  <th className="py-2.5 pr-4 font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-muted)]">Student ID</th>
                  <th className="py-2.5 pr-4 font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-muted)]">Student Name</th>
                  <th className="py-2.5 pr-4 font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-muted)]">Course</th>
                  <th className="py-2.5 pr-4 font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-muted)] text-right">Course Fee</th>
                  <th className="py-2.5 font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-muted)] text-right">Installments</th>
                </tr>
              </thead>
              <tbody>
                <tr className="terrazzo-spec-row">
                  <td className="py-3 pr-4 font-[family-name:var(--font-outlier)] text-sm text-[var(--color-accent)]">ICE20261</td>
                  <td className="py-3 pr-4 font-[family-name:var(--font-body)]">Sample Candidate A</td>
                  <td className="py-3 pr-4 font-[family-name:var(--font-body)] font-medium">ADCA</td>
                  <td className="py-3 pr-4 num font-[family-name:var(--font-outlier)] text-sm text-right">₹12,000.00</td>
                  <td className="py-3 num font-[family-name:var(--font-outlier)] text-sm text-right">6</td>
                </tr>
                <tr className="terrazzo-spec-row">
                  <td className="py-3 pr-4 font-[family-name:var(--font-outlier)] text-sm text-[var(--color-accent)]">ICE20262</td>
                  <td className="py-3 pr-4 font-[family-name:var(--font-body)]">Sample Candidate B</td>
                  <td className="py-3 pr-4 font-[family-name:var(--font-body)] font-medium">TALLY PRIME</td>
                  <td className="py-3 pr-4 num font-[family-name:var(--font-outlier)] text-sm text-right">₹4,500.00</td>
                  <td className="py-3 num font-[family-name:var(--font-outlier)] text-sm text-right">3</td>
                </tr>
                <tr className="terrazzo-spec-row">
                  <td className="py-3 pr-4 font-[family-name:var(--font-outlier)] text-sm text-[var(--color-accent)]">ICE20263</td>
                  <td className="py-3 pr-4 font-[family-name:var(--font-body)]">Sample Candidate C</td>
                  <td className="py-3 pr-4 font-[family-name:var(--font-body)] font-medium">O LEVEL</td>
                  <td className="py-3 pr-4 num font-[family-name:var(--font-outlier)] text-sm text-right">₹16,000.00</td>
                  <td className="py-3 num font-[family-name:var(--font-outlier)] text-sm text-right">4</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {active === "fees" && (
          <div className="overflow-x-auto mt-4">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b-2 border-[var(--color-ink)]">
                  <th className="py-2.5 pr-4 font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-muted)]">Receipt No</th>
                  <th className="py-2.5 pr-4 font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-muted)]">Student ID</th>
                  <th className="py-2.5 pr-4 font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-muted)]">Payment Mode</th>
                  <th className="py-2.5 pr-4 font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-muted)] text-right">Paid</th>
                  <th className="py-2.5 font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-muted)] text-right">Balance Due</th>
                </tr>
              </thead>
              <tbody>
                <tr className="terrazzo-spec-row">
                  <td className="py-3 pr-4 font-[family-name:var(--font-outlier)] text-sm text-[var(--color-accent)]">#1001</td>
                  <td className="py-3 pr-4 font-[family-name:var(--font-outlier)] text-sm">ICE20261</td>
                  <td className="py-3 pr-4 font-[family-name:var(--font-body)]">UPI</td>
                  <td className="py-3 pr-4 num font-[family-name:var(--font-outlier)] text-sm text-right">₹2,000.00</td>
                  <td className="py-3 num font-[family-name:var(--font-outlier)] text-sm text-right">₹7,000.00</td>
                </tr>
                <tr className="terrazzo-spec-row">
                  <td className="py-3 pr-4 font-[family-name:var(--font-outlier)] text-sm text-[var(--color-accent)]">#1002</td>
                  <td className="py-3 pr-4 font-[family-name:var(--font-outlier)] text-sm">ICE20262</td>
                  <td className="py-3 pr-4 font-[family-name:var(--font-body)]">Cash</td>
                  <td className="py-3 pr-4 num font-[family-name:var(--font-outlier)] text-sm text-right">₹1,500.00</td>
                  <td className="py-3 num font-[family-name:var(--font-outlier)] text-sm text-right">₹1,500.00</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {active === "attendance" && (
          <div className="overflow-x-auto mt-4">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b-2 border-[var(--color-ink)]">
                  <th className="py-2.5 pr-4 font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-muted)]">Student ID</th>
                  <th className="py-2.5 pr-4 font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-muted)]">Batch</th>
                  <th className="py-2.5 pr-4 font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-muted)] text-right">Check In</th>
                  <th className="py-2.5 pr-4 font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-muted)] text-right">Check Out</th>
                  <th className="py-2.5 font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-muted)] text-right">Duration</th>
                </tr>
              </thead>
              <tbody>
                <tr className="terrazzo-spec-row">
                  <td className="py-3 pr-4 font-[family-name:var(--font-outlier)] text-sm text-[var(--color-accent)]">ICE20261</td>
                  <td className="py-3 pr-4 font-[family-name:var(--font-body)]">Morning</td>
                  <td className="py-3 pr-4 num font-[family-name:var(--font-outlier)] text-sm text-right">08:02</td>
                  <td className="py-3 pr-4 num font-[family-name:var(--font-outlier)] text-sm text-right">10:05</td>
                  <td className="py-3 num font-[family-name:var(--font-outlier)] text-sm text-right">2h 03m</td>
                </tr>
                <tr className="terrazzo-spec-row">
                  <td className="py-3 pr-4 font-[family-name:var(--font-outlier)] text-sm text-[var(--color-accent)]">ICE20262</td>
                  <td className="py-3 pr-4 font-[family-name:var(--font-body)]">Forenoon</td>
                  <td className="py-3 pr-4 num font-[family-name:var(--font-outlier)] text-sm text-right">10:34</td>
                  <td className="py-3 pr-4 num font-[family-name:var(--font-outlier)] text-sm text-right text-[var(--color-accent)]">In Lab</td>
                  <td className="py-3 num font-[family-name:var(--font-outlier)] text-sm text-right">Active</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        <p className="mt-4 font-[family-name:var(--font-body)] text-sm text-[var(--color-muted)]">
          Sample portal ledger shown for demonstration. Live records require administrator or desk sign-in.
        </p>
      </div>
    </div>
  );
}
