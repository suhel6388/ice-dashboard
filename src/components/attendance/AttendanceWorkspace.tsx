"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LogIn, LogOut, Download, Search, Trash2 } from "lucide-react";
import * as XLSX from "xlsx";
import { ATTENDANCE_BATCHES, COURSE_NAMES, formatDuration } from "@/lib/constants";
import { EmptyState, ErrorBanner, TableSkeleton } from "@/components/ui/DataState";

interface AttendanceRecord {
  id: number;
  studentId: string;
  attendanceDate: string;
  checkInAt: string;
  checkOutAt: string | null;
  durationMinutes: number | null;
  status: "PRESENT" | "LATE" | "HALF_DAY" | "ABSENT";
  batch: string | null;
  notes: string | null;
  student: {
    studentId: string;
    sName: string;
    fName: string;
    course: string;
    mob: string;
  };
  markedBy: {
    id: string;
    name: string;
  } | null;
}

function formatClockTime(iso: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function AttendanceWorkspace({ canAdminEdit = false }: { canAdminEdit?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const todayISO = new Date().toISOString().slice(0, 10);
  const date = searchParams.get("date") ?? todayISO;
  const stateFilter = (searchParams.get("state") ?? "all") as "all" | "checked_in" | "checked_out";
  const course = searchParams.get("course") ?? "All Courses";
  const search = searchParams.get("search") ?? "";

  const [searchInput, setSearchInput] = useState(search);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [summary, setSummary] = useState({
    totalStudents: 0,
    presentToday: 0,
    currentlyCheckedIn: 0,
    checkedOutCount: 0,
    lateCount: 0,
    avgDurationMinutes: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Quick Check-In / Check-Out Bar State
  const [deskStudentId, setDeskStudentId] = useState("");
  const [deskBatch, setDeskBatch] = useState<string>(ATTENDANCE_BATCHES[0]);
  const [deskStatus, setDeskStatus] = useState<"PRESENT" | "LATE">("PRESENT");
  const [deskNotes, setDeskNotes] = useState("");
  const [actionBusy, setActionBusy] = useState(false);
  const [actionBanner, setActionBanner] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const updateQuery = useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (!v || v === "all" || v === "All Courses") {
          next.delete(k);
        } else {
          next.set(k, v);
        }
      }
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const fetchAttendance = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set("date", date);
      if (stateFilter !== "all") params.set("state", stateFilter);
      if (course !== "All Courses") params.set("course", course);
      if (search) params.set("search", search);

      const res = await fetch(`/api/attendance?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to fetch attendance.");

      setRecords(json.records ?? []);
      setSummary(
        json.summary ?? {
          totalStudents: 0,
          presentToday: 0,
          currentlyCheckedIn: 0,
          checkedOutCount: 0,
          lateCount: 0,
          avgDurationMinutes: 0,
        }
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load attendance register.");
    } finally {
      setLoading(false);
    }
  }, [course, date, search, stateFilter]);

  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  async function handleCheckIn(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!deskStudentId.trim()) return;
    setActionBusy(true);
    setActionBanner(null);

    try {
      const res = await fetch("/api/attendance/check-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: deskStudentId.trim().toUpperCase(),
          batch: deskBatch,
          status: deskStatus,
          notes: deskNotes.trim() || undefined,
          date,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Check-in failed.");

      setActionBanner({
        type: "ok",
        text: `Checked in ${json.record.student.sName} (${json.record.studentId}) at ${formatClockTime(json.record.checkInAt)}.`,
      });
      setDeskStudentId("");
      setDeskNotes("");
      await fetchAttendance();
    } catch (err) {
      setActionBanner({
        type: "err",
        text: err instanceof Error ? err.message : "Check-in failed.",
      });
    } finally {
      setActionBusy(false);
    }
  }

  async function handleCheckOut(targetId: string) {
    const id = targetId.trim().toUpperCase();
    if (!id) return;
    setActionBusy(true);
    setActionBanner(null);

    try {
      const res = await fetch("/api/attendance/check-out", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: id,
          date,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Check-out failed.");

      setActionBanner({
        type: "ok",
        text: `Checked out ${json.record.student.sName} (${json.record.studentId}) — session ${formatDuration(json.record.durationMinutes)}.`,
      });
      if (targetId === deskStudentId) setDeskStudentId("");
      await fetchAttendance();
    } catch (err) {
      setActionBanner({
        type: "err",
        text: err instanceof Error ? err.message : "Check-out failed.",
      });
    } finally {
      setActionBusy(false);
    }
  }

  async function handleDeleteRecord(id: number) {
    if (!window.confirm("Remove this attendance entry?")) return;
    try {
      const res = await fetch(`/api/attendance/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error ?? "Could not delete record.");
      }
      await fetchAttendance();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    }
  }

  function handleExportExcel() {
    const rows = records.map((r) => ({
      Date: date,
      "Student ID": r.studentId,
      "Student Name": r.student.sName,
      Course: r.student.course,
      Batch: r.batch ?? "",
      Status: r.status,
      "Check In": formatClockTime(r.checkInAt),
      "Check Out": formatClockTime(r.checkOutAt),
      "Duration (min)": r.durationMinutes ?? "",
      "Marked By": r.markedBy?.name ?? "",
    }));
    const sheet = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, sheet, "Attendance");
    XLSX.writeFile(wb, `ice-attendance-${date}.xlsx`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b-2 border-[var(--color-ink)]">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[var(--color-ink)]">
            Attendance Check-In &amp; Check-Out
          </h1>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Record lab arrival and departure timestamps, track active sessions, and export registers.
          </p>
        </div>

        <button type="button" onClick={handleExportExcel} className="btn-quiet">
          <Download size={16} />
          <span>Export Excel</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border-t-2 border-[var(--color-ink)] sheet-surface">
        <div className="p-4 border-b lg:border-b-0 lg:border-r border-[var(--color-rule)]">
          <div className="text-xs text-[var(--color-muted)]">Present on {date}</div>
          <div className="mt-1 font-[family-name:var(--font-outlier)] text-2xl font-medium num">
            {summary.presentToday} / {summary.totalStudents}
          </div>
        </div>
        <div className="p-4 border-b lg:border-b-0 lg:border-r border-[var(--color-rule)]">
          <div className="text-xs text-[var(--color-muted)]">Currently Checked In</div>
          <div className="mt-1 font-[family-name:var(--font-outlier)] text-2xl font-medium num text-[var(--color-accent)]">
            {summary.currentlyCheckedIn}
          </div>
        </div>
        <div className="p-4 border-r border-[var(--color-rule)]">
          <div className="text-xs text-[var(--color-muted)]">Checked Out</div>
          <div className="mt-1 font-[family-name:var(--font-outlier)] text-2xl font-medium num text-[var(--color-success)]">
            {summary.checkedOutCount}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[var(--color-muted)]">Average Session</div>
          <div className="mt-1 font-[family-name:var(--font-outlier)] text-2xl font-medium num">
            {formatDuration(summary.avgDurationMinutes)}
          </div>
        </div>
      </div>

      {/* Check-In / Check-Out Desk */}
      <form
        onSubmit={handleCheckIn}
        className="sheet-surface p-5 border-t-2 border-[var(--color-accent)] space-y-4"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">
            Quick Check-In / Check-Out Desk
          </h2>
          <span className="font-[family-name:var(--font-outlier)] text-xs text-[var(--color-muted)]">
            Register Date: {date}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-3">
            <label htmlFor="att-sid" className="block text-xs text-[var(--color-muted)] mb-1">
              Student ID *
            </label>
            <input
              id="att-sid"
              type="text"
              required
              value={deskStudentId}
              onChange={(e) => setDeskStudentId(e.target.value.toUpperCase())}
              placeholder="ICE20261"
              className="field-input font-[family-name:var(--font-outlier)]"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="att-batch" className="block text-xs text-[var(--color-muted)] mb-1">
              Lab Batch
            </label>
            <select
              id="att-batch"
              value={deskBatch}
              onChange={(e) => setDeskBatch(e.target.value)}
              className="field-input"
            >
              {ATTENDANCE_BATCHES.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="att-status" className="block text-xs text-[var(--color-muted)] mb-1">
              Arrival Status
            </label>
            <select
              id="att-status"
              value={deskStatus}
              onChange={(e) => setDeskStatus(e.target.value as "PRESENT" | "LATE")}
              className="field-input"
            >
              <option value="PRESENT">Present</option>
              <option value="LATE">Late</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={actionBusy}
              className="btn-primary w-full min-h-[40px]"
            >
              <LogIn size={16} />
              <span>Check In</span>
            </button>
          </div>

          <div className="md:col-span-2">
            <button
              type="button"
              disabled={actionBusy || !deskStudentId.trim()}
              onClick={() => handleCheckOut(deskStudentId)}
              className="btn-quiet w-full min-h-[40px]"
            >
              <LogOut size={16} />
              <span>Check Out</span>
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="att-notes" className="block text-xs text-[var(--color-muted)] mb-1">
            Desk note (optional)
          </label>
          <input
            id="att-notes"
            type="text"
            value={deskNotes}
            onChange={(e) => setDeskNotes(e.target.value)}
            placeholder="Optional remark for lab or system number"
            className="field-input"
          />
        </div>

        {actionBanner && (
          <div
            role="status"
            className={`p-3 border text-sm ${
              actionBanner.type === "ok"
                ? "border-[var(--color-success)] text-[var(--color-success)] bg-[var(--color-paper-2)]"
                : "border-[var(--color-error)] text-[var(--color-error)] bg-[var(--color-paper-2)]"
            }`}
          >
            {actionBanner.text}
          </div>
        )}
      </form>

      {/* Register Filters */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateQuery({ search: searchInput });
        }}
        className="sheet-surface p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
      >
        <div className="md:col-span-3">
          <label htmlFor="reg-date" className="block text-xs text-[var(--color-muted)] mb-1">
            Date
          </label>
          <input
            id="reg-date"
            type="date"
            value={date}
            onChange={(e) => updateQuery({ date: e.target.value })}
            className="field-input"
          />
        </div>

        <div className="md:col-span-3">
          <label htmlFor="reg-state" className="block text-xs text-[var(--color-muted)] mb-1">
            Session State
          </label>
          <select
            id="reg-state"
            value={stateFilter}
            onChange={(e) => updateQuery({ state: e.target.value })}
            className="field-input"
          >
            <option value="all">All Sessions</option>
            <option value="checked_in">Checked In (Active)</option>
            <option value="checked_out">Checked Out</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="reg-course" className="block text-xs text-[var(--color-muted)] mb-1">
            Course
          </label>
          <select
            id="reg-course"
            value={course}
            onChange={(e) => updateQuery({ course: e.target.value })}
            className="field-input"
          >
            <option value="All Courses">All Courses</option>
            {COURSE_NAMES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label htmlFor="reg-search" className="block text-xs text-[var(--color-muted)] mb-1">
            Search
          </label>
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)] pointer-events-none"
            />
            <input
              id="reg-search"
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="ID or name"
              className="field-input pl-9"
            />
          </div>
        </div>

        <div className="md:col-span-1">
          <button type="submit" className="btn-quiet w-full min-h-[40px] px-2">
            Go
          </button>
        </div>
      </form>

      {/* Register Table */}
      {loading ? (
        <TableSkeleton rows={5} cols={7} />
      ) : error ? (
        <ErrorBanner message={error} onRetry={fetchAttendance} />
      ) : records.length === 0 ? (
        <EmptyState
          title={`No attendance entries on ${date}`}
          description="Enter a student ID in the Quick Check-In desk above to record today's arrivals."
        />
      ) : (
        <div className="sheet-surface overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b-2 border-[var(--color-rule-2)]">
                <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium">Student</th>
                <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium">Course &amp; Batch</th>
                <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium">Status</th>
                <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium text-right">Check In</th>
                <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium text-right">Check Out</th>
                <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium text-right">Duration</th>
                <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id} className="border-t border-[var(--color-rule)] hover:bg-[var(--color-paper-2)]">
                  <td className="py-3 px-4">
                    <div className="font-[family-name:var(--font-display)] font-medium text-sm">
                      {r.student.sName}
                    </div>
                    <div className="font-[family-name:var(--font-outlier)] text-xs text-[var(--color-muted)]">
                      {r.studentId}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm">
                    <div>{r.student.course}</div>
                    <div className="text-xs text-[var(--color-muted)]">{r.batch ?? "General"}</div>
                  </td>
                  <td className="py-3 px-4 text-xs font-[family-name:var(--font-display)] font-medium">
                    <span
                      className={
                        r.status === "LATE"
                          ? "text-[var(--color-warning)]"
                          : "text-[var(--color-success)]"
                      }
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 num font-[family-name:var(--font-outlier)] text-sm text-right">
                    {formatClockTime(r.checkInAt)}
                  </td>
                  <td className="py-3 px-4 num font-[family-name:var(--font-outlier)] text-sm text-right">
                    {r.checkOutAt ? (
                      formatClockTime(r.checkOutAt)
                    ) : (
                      <span className="text-[var(--color-accent)] font-medium">In Lab</span>
                    )}
                  </td>
                  <td className="py-3 px-4 num font-[family-name:var(--font-outlier)] text-sm text-right">
                    {formatDuration(r.durationMinutes)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      {!r.checkOutAt && (
                        <button
                          type="button"
                          onClick={() => handleCheckOut(r.studentId)}
                          className="btn-primary min-h-[32px] px-3 text-xs"
                        >
                          Check Out
                        </button>
                      )}
                      {canAdminEdit && (
                        <button
                          type="button"
                          onClick={() => handleDeleteRecord(r.id)}
                          aria-label={`Delete attendance row ${r.id}`}
                          className="p-2 border border-[var(--color-rule)] rounded-[2px] text-[var(--color-error)] hover:bg-[var(--color-paper-3)] cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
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
