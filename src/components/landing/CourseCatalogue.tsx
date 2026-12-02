"use client";

import { useState } from "react";
import Link from "next/link";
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
      {/* Edge-to-edge square choice strip per Terrazzo */}
      <div
        className="inline-flex flex-wrap border-2 border-[var(--color-ink)] bg-[var(--color-plate)] mb-8"
        role="group"
        aria-label="Filter courses by duration"
      >
        {DURATION_FILTERS.map((dur, idx) => {
          const active = selectedDuration === dur;
          return (
            <button
              key={dur}
              type="button"
              onClick={() => setSelectedDuration(dur)}
              aria-pressed={active}
              className={`min-h-[44px] px-5 font-[family-name:var(--font-body)] font-medium text-sm cursor-pointer transition-colors ${
                idx > 0 ? "border-l-2 border-[var(--color-ink)]" : ""
              } ${
                active
                  ? "bg-[var(--color-ink)] text-[var(--color-paper)]"
                  : "bg-[var(--color-plate)] text-[var(--color-ink)] hover:bg-[var(--color-accent-soft)]"
              }`}
            >
              {dur}
            </button>
          );
        })}
      </div>

      {/* Terrazzo Specification Table */}
      <div className="bg-[var(--color-plate)] border-2 border-[var(--color-ink)] shadow-[var(--shadow-card)] overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b-2 border-[var(--color-ink)] bg-[var(--color-paper-2)]">
              <th className="py-3.5 px-5 font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-muted)]">
                Code
              </th>
              <th className="py-3.5 px-5 font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-muted)]">
                Program Title
              </th>
              <th className="py-3.5 px-5 font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-muted)]">
                Core Syllabus
              </th>
              <th className="py-3.5 px-5 font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-muted)] text-right">
                Duration
              </th>
              <th className="py-3.5 px-5 font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-muted)] text-right">
                Admission
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((course) => (
              <tr key={course.code} className="terrazzo-spec-row">
                <td className="py-4 px-5 font-[family-name:var(--font-outlier)] font-medium text-sm text-[var(--color-accent)] whitespace-nowrap">
                  {course.code}
                </td>
                <td className="py-4 px-5 font-[family-name:var(--font-body)] font-medium text-base text-[var(--color-ink)]">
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
                    className="font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-ink)] underline decoration-[var(--color-accent)] hover:text-[var(--color-accent)]"
                  >
                    Enroll at desk
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
