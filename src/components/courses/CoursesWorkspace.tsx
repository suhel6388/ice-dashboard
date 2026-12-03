"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Search, Users, Wallet, ArrowUpRight } from "lucide-react";
import { formatINR } from "@/lib/constants";
import { ErrorBanner, StatusBadge, TableSkeleton } from "@/components/ui/DataState";

interface CourseItem {
  code: string;
  title: string;
  duration: string;
  focus: string;
  enrolledCount: number;
  totalCourseFee: number;
  totalCollected: number;
  totalPending: number;
  receiptsCollected: number;
}

export function CoursesWorkspace({
  studentsBasePath = "/dashboard/students",
}: {
  studentsBasePath?: string;
}) {
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCourses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/courses");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to load course metrics.");
      setCourses(json.courses ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load courses.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const filtered = courses.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.code.toLowerCase().includes(q) ||
      c.title.toLowerCase().includes(q) ||
      c.focus.toLowerCase().includes(q)
    );
  });

  const totalEnrolled = courses.reduce((s, c) => s + c.enrolledCount, 0);
  const totalRevenue = courses.reduce((s, c) => s + c.totalCollected, 0);
  const totalPending = courses.reduce((s, c) => s + c.totalPending, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-[var(--color-rule)]">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--color-ink)]">
            Course Catalog &amp; Enrollment Metrics
          </h1>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Live student headcount, course billing, and collection performance across offered programs.
          </p>
        </div>

        <Link href={studentsBasePath} className="btn-primary text-xs">
          <span>Admit into Course</span>
          <ArrowUpRight size={14} />
        </Link>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="sheet-surface p-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-[var(--color-muted)]">Active Courses</div>
            <div className="mt-1 text-2xl font-bold num">{courses.length}</div>
          </div>
          <span className="w-9 h-9 rounded-[9px] bg-[var(--color-accent-soft)] text-[var(--color-accent)] flex items-center justify-center">
            <BookOpen size={17} />
          </span>
        </div>

        <div className="sheet-surface p-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-[var(--color-muted)]">Enrolled Students</div>
            <div className="mt-1 text-2xl font-bold num">{totalEnrolled}</div>
          </div>
          <span className="w-9 h-9 rounded-[9px] bg-[var(--color-success-soft)] text-[var(--color-success)] flex items-center justify-center">
            <Users size={17} />
          </span>
        </div>

        <div className="sheet-surface p-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-[var(--color-muted)]">Course Revenue / Pending</div>
            <div className="mt-1 text-lg font-bold num">
              {formatINR(totalRevenue)}{" "}
              <span className="text-xs text-[var(--color-warning)]">
                ({formatINR(totalPending)} due)
              </span>
            </div>
          </div>
          <span className="w-9 h-9 rounded-[9px] bg-[var(--color-warning-soft)] text-[var(--color-warning)] flex items-center justify-center">
            <Wallet size={17} />
          </span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="sheet-surface p-4 flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-muted)] pointer-events-none"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter courses by code, title, or syllabus..."
            className="field-input pl-11"
          />
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={6} cols={6} />
      ) : error ? (
        <ErrorBanner message={error} onRetry={loadCourses} />
      ) : (
        <div className="sheet-surface overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--color-rule)] text-xs text-[var(--color-muted)]">
                <th className="py-3 px-4 font-semibold">Course</th>
                <th className="py-3 px-4 font-semibold">Duration</th>
                <th className="py-3 px-4 font-semibold text-right">Students</th>
                <th className="py-3 px-4 font-semibold text-right">Total Billed</th>
                <th className="py-3 px-4 font-semibold text-right">Collected</th>
                <th className="py-3 px-4 font-semibold text-right">Pending</th>
                <th className="py-3 px-4 font-semibold text-right">Roster</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((course) => (
                <tr
                  key={course.code}
                  className="border-t border-[var(--color-rule)] hover:bg-[var(--color-paper-2)] text-sm"
                >
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <StatusBadge label={course.code} tone="accent" />
                      <span className="font-semibold text-[var(--color-ink)]">{course.title}</span>
                    </div>
                    <p className="text-xs text-[var(--color-muted)] mt-1">{course.focus}</p>
                  </td>
                  <td className="py-3.5 px-4 text-xs font-[family-name:var(--font-outlier)] whitespace-nowrap">
                    {course.duration}
                  </td>
                  <td className="py-3.5 px-4 text-right num font-semibold">
                    {course.enrolledCount}
                  </td>
                  <td className="py-3.5 px-4 text-right num font-[family-name:var(--font-outlier)]">
                    {formatINR(course.totalCourseFee)}
                  </td>
                  <td className="py-3.5 px-4 text-right num font-[family-name:var(--font-outlier)] text-[var(--color-success)]">
                    {formatINR(course.totalCollected)}
                  </td>
                  <td className="py-3.5 px-4 text-right num font-[family-name:var(--font-outlier)] text-[var(--color-warning)]">
                    {formatINR(course.totalPending)}
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <Link
                      href={`${studentsBasePath}?course=${encodeURIComponent(course.code)}`}
                      className="btn-quiet min-h-[32px] px-3 text-xs"
                    >
                      View Students
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
