"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { COURSES } from "@/lib/constants";

const DURATION_FILTERS = ["All", "12 Months", "6 Months", "3 Months", "2 Months"] as const;

export function CourseCatalogue() {
  const [selectedDuration, setSelectedDuration] = useState<string>("All");

  const filtered =
    selectedDuration === "All"
      ? COURSES
      : COURSES.filter((c) => c.duration === selectedDuration);

  return (
    <div>
      {/* Pill Filter Bar */}
      <div
        className="inline-flex flex-wrap gap-1.5 glass-pill p-1.5 mb-6"
        role="group"
        aria-label="Filter courses by duration"
      >
        {DURATION_FILTERS.map((dur) => {
          const active = selectedDuration === dur;
          return (
            <button
              key={dur}
              type="button"
              onClick={() => setSelectedDuration(dur)}
              aria-pressed={active}
              className={`relative px-4 py-2 rounded-full text-sm font-medium cursor-pointer transition-colors ${
                active ? "text-white" : "text-[var(--color-ink-2)] hover:text-[var(--color-accent)]"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="course-duration-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[#221a58]"
                />
              )}
              <span className="relative z-10">{dur}</span>
            </button>
          );
        })}
      </div>

      {/* Glassmorphic Table Card */}
      <div className="glass-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-[rgba(235,230,255,0.45)] border-b border-[var(--color-rule)]">
                <th className="py-4 px-5 text-xs font-semibold text-[var(--color-muted)]">
                  Code
                </th>
                <th className="py-4 px-5 text-xs font-semibold text-[var(--color-muted)]">
                  Program Title
                </th>
                <th className="py-4 px-5 text-xs font-semibold text-[var(--color-muted)]">
                  Core Syllabus
                </th>
                <th className="py-4 px-5 text-xs font-semibold text-[var(--color-muted)] text-right">
                  Duration
                </th>
                <th className="py-4 px-5 text-xs font-semibold text-[var(--color-muted)] text-right">
                  Admission
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((course) => (
                <tr key={course.code} className="glass-table-row">
                  <td className="py-4 px-5 whitespace-nowrap">
                    <span className="inline-flex px-3 py-1 rounded-full bg-[#ebe6ff] text-[#5b38e6] font-[family-name:var(--font-outlier)] font-semibold text-xs">
                      {course.code}
                    </span>
                  </td>
                  <td className="py-4 px-5 font-semibold text-sm text-[var(--color-ink)]">
                    {course.title}
                  </td>
                  <td className="py-4 px-5 text-sm text-[var(--color-muted)]">
                    {course.focus}
                  </td>
                  <td className="py-4 px-5 num font-[family-name:var(--font-outlier)] text-sm text-[var(--color-ink)] text-right whitespace-nowrap">
                    {course.duration}
                  </td>
                  <td className="py-4 px-5 text-right whitespace-nowrap">
                    <Link
                      href="/login"
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-white/80 border border-[var(--color-rule)] text-xs font-semibold text-[var(--color-ink)] hover:bg-[#221a58] hover:text-white transition-colors no-underline"
                    >
                      <span>Enroll</span>
                      <ArrowUpRight size={13} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
