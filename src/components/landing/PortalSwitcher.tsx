"use client";

import { useState } from "react";
import { motion } from "framer-motion";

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
        className="inline-flex flex-wrap gap-1.5 glass-pill p-1.5 mb-6"
      >
        {TABS.map((tab) => {
          const selected = active === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActive(tab.id)}
              className={`relative px-5 py-2.5 rounded-full text-sm font-medium cursor-pointer transition-colors ${
                selected ? "text-white" : "text-[var(--color-ink-2)] hover:text-[var(--color-accent)]"
              }`}
            >
              {selected && (
                <motion.span
                  layoutId="portal-switcher-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[#6f4df6]"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <motion.div
        key={active}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="glass-panel p-6 md:p-8"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4 border-b border-[var(--color-rule)]">
          <h3 className="text-xl font-bold text-[var(--color-ink)]">
            {TABS.find((t) => t.id === active)?.label}
          </h3>
          <span className="text-sm text-[var(--color-muted)]">
            {TABS.find((t) => t.id === active)?.summary}
          </span>
        </div>

        {active === "admissions" && (
          <div className="overflow-x-auto mt-4">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--color-rule)] text-xs font-semibold text-[var(--color-muted)]">
                  <th className="py-3 pr-4">Student ID</th>
                  <th className="py-3 pr-4">Student Name</th>
                  <th className="py-3 pr-4">Course</th>
                  <th className="py-3 pr-4 text-right">Course Fee</th>
                  <th className="py-3 text-right">Installments</th>
                </tr>
              </thead>
              <tbody>
                <tr className="glass-table-row">
                  <td className="py-3.5 pr-4 font-[family-name:var(--font-outlier)] text-sm text-[#6f4df6] font-semibold">ICE20261</td>
                  <td className="py-3.5 pr-4 text-sm font-medium">Sample Candidate A</td>
                  <td className="py-3.5 pr-4"><span className="px-2.5 py-0.5 rounded-full bg-[#ebe6ff] text-[#5b38e6] text-xs font-semibold">ADCA</span></td>
                  <td className="py-3.5 pr-4 num font-[family-name:var(--font-outlier)] text-sm text-right">₹12,000.00</td>
                  <td className="py-3.5 num font-[family-name:var(--font-outlier)] text-sm text-right">6</td>
                </tr>
                <tr className="glass-table-row">
                  <td className="py-3.5 pr-4 font-[family-name:var(--font-outlier)] text-sm text-[#6f4df6] font-semibold">ICE20262</td>
                  <td className="py-3.5 pr-4 text-sm font-medium">Sample Candidate B</td>
                  <td className="py-3.5 pr-4"><span className="px-2.5 py-0.5 rounded-full bg-[#f9e8be] text-[#5a4312] text-xs font-semibold">TALLY PRIME</span></td>
                  <td className="py-3.5 pr-4 num font-[family-name:var(--font-outlier)] text-sm text-right">₹4,500.00</td>
                  <td className="py-3.5 num font-[family-name:var(--font-outlier)] text-sm text-right">3</td>
                </tr>
                <tr className="glass-table-row">
                  <td className="py-3.5 pr-4 font-[family-name:var(--font-outlier)] text-sm text-[#6f4df6] font-semibold">ICE20263</td>
                  <td className="py-3.5 pr-4 text-sm font-medium">Sample Candidate C</td>
                  <td className="py-3.5 pr-4"><span className="px-2.5 py-0.5 rounded-full bg-[#ebe6ff] text-[#5b38e6] text-xs font-semibold">O LEVEL</span></td>
                  <td className="py-3.5 pr-4 num font-[family-name:var(--font-outlier)] text-sm text-right">₹16,000.00</td>
                  <td className="py-3.5 num font-[family-name:var(--font-outlier)] text-sm text-right">4</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {active === "fees" && (
          <div className="overflow-x-auto mt-4">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--color-rule)] text-xs font-semibold text-[var(--color-muted)]">
                  <th className="py-3 pr-4">Receipt No</th>
                  <th className="py-3 pr-4">Student ID</th>
                  <th className="py-3 pr-4">Payment Mode</th>
                  <th className="py-3 pr-4 text-right">Paid</th>
                  <th className="py-3 text-right">Balance Due</th>
                </tr>
              </thead>
              <tbody>
                <tr className="glass-table-row">
                  <td className="py-3.5 pr-4 font-[family-name:var(--font-outlier)] text-sm text-[#6f4df6] font-semibold">#1001</td>
                  <td className="py-3.5 pr-4 font-[family-name:var(--font-outlier)] text-sm">ICE20261</td>
                  <td className="py-3.5 pr-4 text-sm">UPI</td>
                  <td className="py-3.5 pr-4 num font-[family-name:var(--font-outlier)] text-sm text-right">₹2,000.00</td>
                  <td className="py-3.5 num font-[family-name:var(--font-outlier)] text-sm text-right">₹7,000.00</td>
                </tr>
                <tr className="glass-table-row">
                  <td className="py-3.5 pr-4 font-[family-name:var(--font-outlier)] text-sm text-[#6f4df6] font-semibold">#1002</td>
                  <td className="py-3.5 pr-4 font-[family-name:var(--font-outlier)] text-sm">ICE20262</td>
                  <td className="py-3.5 pr-4 text-sm">Cash</td>
                  <td className="py-3.5 pr-4 num font-[family-name:var(--font-outlier)] text-sm text-right">₹1,500.00</td>
                  <td className="py-3.5 num font-[family-name:var(--font-outlier)] text-sm text-right">₹1,500.00</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {active === "attendance" && (
          <div className="overflow-x-auto mt-4">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--color-rule)] text-xs font-semibold text-[var(--color-muted)]">
                  <th className="py-3 pr-4">Student ID</th>
                  <th className="py-3 pr-4">Batch</th>
                  <th className="py-3 pr-4 text-right">Check In</th>
                  <th className="py-3 pr-4 text-right">Check Out</th>
                  <th className="py-3 text-right">Duration</th>
                </tr>
              </thead>
              <tbody>
                <tr className="glass-table-row">
                  <td className="py-3.5 pr-4 font-[family-name:var(--font-outlier)] text-sm text-[#6f4df6] font-semibold">ICE20261</td>
                  <td className="py-3.5 pr-4 text-sm">Morning</td>
                  <td className="py-3.5 pr-4 num font-[family-name:var(--font-outlier)] text-sm text-right">08:02</td>
                  <td className="py-3.5 pr-4 num font-[family-name:var(--font-outlier)] text-sm text-right">10:05</td>
                  <td className="py-3.5 num font-[family-name:var(--font-outlier)] text-sm text-right">2h 03m</td>
                </tr>
                <tr className="glass-table-row">
                  <td className="py-3.5 pr-4 font-[family-name:var(--font-outlier)] text-sm text-[#6f4df6] font-semibold">ICE20262</td>
                  <td className="py-3.5 pr-4 text-sm">Forenoon</td>
                  <td className="py-3.5 pr-4 num font-[family-name:var(--font-outlier)] text-sm text-right">10:34</td>
                  <td className="py-3.5 pr-4 num font-[family-name:var(--font-outlier)] text-sm text-right text-[#6f4df6] font-semibold">In Lab</td>
                  <td className="py-3.5 num font-[family-name:var(--font-outlier)] text-sm text-right">Active</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        <p className="mt-4 text-xs text-[var(--color-muted)]">
          Sample portal records shown for preview. Live institute records require administrator or desk sign-in.
        </p>
      </motion.div>
    </div>
  );
}
