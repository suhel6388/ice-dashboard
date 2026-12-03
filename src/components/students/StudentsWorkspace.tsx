"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Plus, Search, Printer, Pencil, Trash2, X, ArrowUpDown } from "lucide-react";
import {
  COURSE_DURATIONS,
  COURSE_NAMES,
  GENDERS,
  formatDateISO,
  formatINR,
} from "@/lib/constants";
import { EmptyState, ErrorBanner, StatusBadge, TableSkeleton } from "@/components/ui/DataState";
import { openRegistrationPdf } from "@/components/pdf/PdfGenerators";

interface StudentRow {
  studentId: string;
  srNo: number;
  sName: string;
  fName: string;
  mName: string;
  dob: string;
  gender: string;
  course: string;
  addFee: number;
  admissionDate: string;
  courseFee: number;
  depositFee: number;
  dueFee: number;
  mob: string;
  address: string;
  courseDuration: string | null;
  noOfInstallment: number | null;
}

const EMPTY_FORM = {
  studentId: "",
  sName: "",
  fName: "",
  mName: "",
  dob: "",
  gender: "Male",
  course: "ADCA",
  addFee: "0",
  admissionDate: new Date().toISOString().slice(0, 10),
  courseFee: "",
  depositFee: "0",
  mob: "",
  address: "",
  courseDuration: "12 Months",
  noOfInstallment: "6",
};

export function StudentsWorkspace({
  canEdit = true,
  canDelete = false,
}: {
  canEdit?: boolean;
  canDelete?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const search = searchParams.get("search") ?? "";
  const course = searchParams.get("course") ?? "All Courses";
  const page = Number(searchParams.get("page") ?? "1") || 1;

  const [searchInput, setSearchInput] = useState(search);
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [sortKey, setSortKey] = useState<"studentId" | "sName" | "courseFee" | "dueFee">("studentId");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [drawerMode, setDrawerMode] = useState<"closed" | "create" | "edit">("closed");
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const updateQuery = useCallback(
    (updates: Record<string, string | number | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (v === null || v === "" || v === "All Courses" || (k === "page" && v === 1)) {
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

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (course !== "All Courses") params.set("course", course);
      params.set("page", String(page));
      params.set("pageSize", "10");

      const res = await fetch(`/api/students?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to fetch students.");

      setStudents(json.students ?? []);
      setTotal(json.total ?? 0);
      setTotalPages(json.totalPages ?? 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load students.");
    } finally {
      setLoading(false);
    }
  }, [course, page, search]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  async function openCreateDrawer() {
    setFormError(null);
    setDrawerMode("create");
    setForm({
      ...EMPTY_FORM,
      admissionDate: new Date().toISOString().slice(0, 10),
    });
    try {
      const res = await fetch("/api/students?nextId=true");
      const json = await res.json();
      if (res.ok && json.nextId) {
        setForm((prev) => ({ ...prev, studentId: json.nextId }));
      }
    } catch {
      // Server will auto-generate on POST if needed
    }
  }

  function openEditDrawer(student: StudentRow) {
    setFormError(null);
    setDrawerMode("edit");
    setForm({
      studentId: student.studentId,
      sName: student.sName,
      fName: student.fName,
      mName: student.mName,
      dob: formatDateISO(student.dob),
      gender: student.gender,
      course: student.course,
      addFee: String(student.addFee),
      admissionDate: formatDateISO(student.admissionDate),
      courseFee: String(student.courseFee),
      depositFee: String(student.depositFee),
      mob: student.mob,
      address: student.address,
      courseDuration: student.courseDuration ?? "12 Months",
      noOfInstallment: String(student.noOfInstallment ?? 0),
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSaving(true);

    try {
      if (drawerMode === "create") {
        const res = await fetch("/api/students", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            studentId: form.studentId || undefined,
            sName: form.sName,
            fName: form.fName,
            mName: form.mName,
            dob: form.dob,
            gender: form.gender,
            course: form.course,
            addFee: Number(form.addFee || 0),
            admissionDate: form.admissionDate,
            courseFee: Number(form.courseFee || 0),
            depositFee: Number(form.depositFee || 0),
            mob: form.mob,
            address: form.address,
            courseDuration: form.courseDuration,
            noOfInstallment: Number(form.noOfInstallment || 0),
          }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? "Failed to register student.");

        setStatusNotice(`Registered ${json.student.sName} (${json.student.studentId}).`);
        setDrawerMode("closed");
        await fetchStudents();
        await openRegistrationPdf(json.student, json.installments ?? [], json.institute);
      } else if (drawerMode === "edit") {
        const res = await fetch(`/api/students/${encodeURIComponent(form.studentId)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sName: form.sName,
            fName: form.fName,
            mName: form.mName,
            dob: form.dob,
            gender: form.gender,
            course: form.course,
            addFee: Number(form.addFee || 0),
            admissionDate: form.admissionDate,
            courseFee: Number(form.courseFee || 0),
            depositFee: Number(form.depositFee || 0),
            mob: form.mob,
            address: form.address,
            courseDuration: form.courseDuration,
          }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? "Failed to update student.");

        setStatusNotice(`Updated record for ${json.student.sName} (${json.student.studentId}).`);
        setDrawerMode("closed");
        await fetchStudents();
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not save student.");
    } finally {
      setSaving(false);
    }
  }

  async function handlePrintStudent(studentId: string) {
    try {
      const res = await fetch(`/api/students/${encodeURIComponent(studentId)}`);
      const json = await res.json();
      if (res.ok && json.student) {
        await openRegistrationPdf(json.student, json.student.installments ?? []);
      }
    } catch {
      setError("Could not generate registration PDF.");
    }
  }

  async function handleDelete(student: StudentRow) {
    const confirmed = window.confirm(
      `Delete ${student.sName} (${student.studentId}) and all linked fee, installment, and attendance records?`
    );
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/students/${encodeURIComponent(student.studentId)}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Delete failed.");
      setStatusNotice(`Removed ${student.studentId}.`);
      await fetchStudents();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete student.");
    }
  }

  const computedDue = Math.max(
    0,
    Number(form.courseFee || 0) - Number(form.depositFee || 0)
  );

  const sortedStudents = [...students].sort((a, b) => {
    const dir = sortDir === "asc" ? 1 : -1;
    if (sortKey === "courseFee" || sortKey === "dueFee") {
      return (a[sortKey] - b[sortKey]) * dir;
    }
    return a[sortKey].localeCompare(b[sortKey]) * dir;
  });

  function toggleSort(key: "studentId" | "sName" | "courseFee" | "dueFee") {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-[var(--color-rule)]">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--color-ink)]">
            Student Register
          </h1>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Admit new students, update records, and print A4 admission forms.
          </p>
        </div>

        <button type="button" onClick={openCreateDrawer} className="btn-primary">
          <Plus size={16} />
          <span>Register student</span>
        </button>
      </div>

      {statusNotice && (
        <div
          role="status"
          className="well-surface px-4 py-3 flex items-center justify-between gap-4 text-sm"
        >
          <span>{statusNotice}</span>
          <button
            type="button"
            onClick={() => setStatusNotice(null)}
            className="text-xs underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateQuery({ search: searchInput, page: 1 });
        }}
        className="sheet-surface p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
      >
        <div className="md:col-span-6">
          <label htmlFor="student-search" className="block text-xs text-[var(--color-muted)] mb-1">
            Search by name, student ID, or mobile
          </label>
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-muted)] pointer-events-none"
            />
            <input
              id="student-search"
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="ICE20261 or student name"
              className="field-input pl-11"
            />
          </div>
        </div>

        <div className="md:col-span-4">
          <label htmlFor="course-filter" className="block text-xs text-[var(--color-muted)] mb-1">
            Course
          </label>
          <select
            id="course-filter"
            value={course}
            onChange={(e) => updateQuery({ course: e.target.value, page: 1 })}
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

        <div className="md:col-span-2 flex gap-2">
          <button type="submit" className="btn-quiet w-full min-h-[40px]">
            Filter
          </button>
        </div>
      </form>

      {/* Data Table */}
      {loading ? (
        <TableSkeleton rows={6} cols={7} />
      ) : error ? (
        <ErrorBanner message={error} onRetry={fetchStudents} />
      ) : students.length === 0 ? (
        <EmptyState
          title="No students match this filter"
          description="Register a student or clear your search and course filters to inspect all admissions."
          actionLabel="Register student"
          onAction={openCreateDrawer}
        />
      ) : (
        <div className="sheet-surface overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--color-rule-2)]">
                <th className="py-3 px-4 font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-muted)]">
                  <button type="button" onClick={() => toggleSort("studentId")} className="inline-flex items-center gap-1 hover:text-[var(--color-ink)] cursor-pointer">
                    <span>Student ID</span>
                    <ArrowUpDown size={13} />
                  </button>
                </th>
                <th className="py-3 px-4 font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-muted)]">
                  <button type="button" onClick={() => toggleSort("sName")} className="inline-flex items-center gap-1 hover:text-[var(--color-ink)] cursor-pointer">
                    <span>Name &amp; Father</span>
                    <ArrowUpDown size={13} />
                  </button>
                </th>
                <th className="py-3 px-4 font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-muted)]">
                  Course
                </th>
                <th className="py-3 px-4 font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-muted)]">
                  Mobile
                </th>
                <th className="py-3 px-4 font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-muted)] text-right">
                  <button type="button" onClick={() => toggleSort("courseFee")} className="inline-flex items-center gap-1 hover:text-[var(--color-ink)] cursor-pointer">
                    <span>Course Fee</span>
                    <ArrowUpDown size={13} />
                  </button>
                </th>
                <th className="py-3 px-4 font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-muted)] text-right">
                  Deposited
                </th>
                <th className="py-3 px-4 font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-muted)] text-right">
                  <button type="button" onClick={() => toggleSort("dueFee")} className="inline-flex items-center gap-1 hover:text-[var(--color-ink)] cursor-pointer">
                    <span>Due Status</span>
                    <ArrowUpDown size={13} />
                  </button>
                </th>
                <th className="py-3 px-4 font-[family-name:var(--font-body)] font-medium text-sm text-[var(--color-muted)] text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedStudents.map((s) => (
                <tr key={s.studentId} className="border-t border-[var(--color-rule)] hover:bg-[var(--color-paper-2)]">
                  <td className="py-3 px-4 font-[family-name:var(--font-outlier)] text-sm font-medium">
                    {s.studentId}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-[family-name:var(--font-display)] font-medium text-sm text-[var(--color-ink)]">
                      {s.sName}
                    </div>
                    <div className="text-xs text-[var(--color-muted)]">S/o {s.fName}</div>
                  </td>
                  <td className="py-3 px-4 font-[family-name:var(--font-display)] text-sm">
                    {s.course}
                  </td>
                  <td className="py-3 px-4 font-[family-name:var(--font-outlier)] text-sm">
                    {s.mob}
                  </td>
                  <td className="py-3 px-4 num font-[family-name:var(--font-outlier)] text-sm text-right">
                    {formatINR(s.courseFee)}
                  </td>
                  <td className="py-3 px-4 num font-[family-name:var(--font-outlier)] text-sm text-right">
                    {formatINR(s.depositFee)}
                  </td>
                  <td className="py-3 px-4 num font-[family-name:var(--font-outlier)] text-sm text-right">
                    <div className="inline-flex items-center gap-2">
                      <span>{formatINR(s.dueFee)}</span>
                      <StatusBadge
                        label={s.dueFee <= 0 ? "Paid" : "Due"}
                        tone={s.dueFee <= 0 ? "success" : "warning"}
                      />
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        title="Print admission PDF"
                        aria-label={`Print registration form for ${s.sName}`}
                        onClick={() => handlePrintStudent(s.studentId)}
                        className="p-2 border border-[var(--color-rule)] rounded-[2px] hover:bg-[var(--color-paper-3)] cursor-pointer"
                      >
                        <Printer size={15} />
                      </button>
                      {canEdit && (
                        <button
                          type="button"
                          title="Edit student"
                          aria-label={`Edit ${s.sName}`}
                          onClick={() => openEditDrawer(s)}
                          className="p-2 border border-[var(--color-rule)] rounded-[2px] hover:bg-[var(--color-paper-3)] cursor-pointer"
                        >
                          <Pencil size={15} />
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          title="Delete student"
                          aria-label={`Delete ${s.sName}`}
                          onClick={() => handleDelete(s)}
                          className="p-2 border border-[var(--color-rule)] rounded-[2px] text-[var(--color-error)] hover:bg-[var(--color-paper-3)] cursor-pointer"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="px-4 py-3 border-t border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="text-[var(--color-muted)]">
              Showing page {page} of {totalPages} ({total} total students)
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

      {/* Register / Edit Slide-Over Drawer */}
      {drawerMode !== "closed" && (
        <div
          className="fixed inset-0 z-[var(--z-modal)] flex justify-end bg-[var(--color-scrim)]"
          role="dialog"
          aria-modal="true"
          aria-label={drawerMode === "create" ? "Register new student" : "Update student"}
        >
          <div className="w-full max-w-2xl bg-[var(--color-paper)] h-full overflow-y-auto border-l border-[var(--color-rule)] p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-[var(--color-rule)]">
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[var(--color-ink)]">
                {drawerMode === "create" ? "Register student" : `Update ${form.studentId}`}
              </h2>
              <button
                type="button"
                aria-label="Close form"
                onClick={() => setDrawerMode("closed")}
                className="p-2 border border-[var(--color-rule-2)] rounded-[2px] cursor-pointer hover:bg-[var(--color-paper-2)]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="f-student-id" className="block text-xs text-[var(--color-muted)] mb-1">
                  Student ID
                </label>
                <input
                  id="f-student-id"
                  type="text"
                  value={form.studentId}
                  readOnly
                  className="field-input bg-[var(--color-paper-2)] font-[family-name:var(--font-outlier)]"
                />
              </div>

              <div>
                <label htmlFor="f-admission-date" className="block text-xs text-[var(--color-muted)] mb-1">
                  Admission Date *
                </label>
                <input
                  id="f-admission-date"
                  type="date"
                  required
                  value={form.admissionDate}
                  onChange={(e) => setForm({ ...form, admissionDate: e.target.value })}
                  className="field-input"
                />
              </div>

              <div>
                <label htmlFor="f-sname" className="block text-xs text-[var(--color-muted)] mb-1">
                  Student Name *
                </label>
                <input
                  id="f-sname"
                  type="text"
                  required
                  value={form.sName}
                  onChange={(e) => setForm({ ...form, sName: e.target.value.toUpperCase() })}
                  className="field-input"
                />
              </div>

              <div>
                <label htmlFor="f-fname" className="block text-xs text-[var(--color-muted)] mb-1">
                  Father Name *
                </label>
                <input
                  id="f-fname"
                  type="text"
                  required
                  value={form.fName}
                  onChange={(e) => setForm({ ...form, fName: e.target.value.toUpperCase() })}
                  className="field-input"
                />
              </div>

              <div>
                <label htmlFor="f-mname" className="block text-xs text-[var(--color-muted)] mb-1">
                  Mother Name *
                </label>
                <input
                  id="f-mname"
                  type="text"
                  required
                  value={form.mName}
                  onChange={(e) => setForm({ ...form, mName: e.target.value.toUpperCase() })}
                  className="field-input"
                />
              </div>

              <div>
                <label htmlFor="f-dob" className="block text-xs text-[var(--color-muted)] mb-1">
                  Date of Birth *
                </label>
                <input
                  id="f-dob"
                  type="date"
                  required
                  value={form.dob}
                  onChange={(e) => setForm({ ...form, dob: e.target.value })}
                  className="field-input"
                />
              </div>

              <div>
                <label htmlFor="f-gender" className="block text-xs text-[var(--color-muted)] mb-1">
                  Gender *
                </label>
                <select
                  id="f-gender"
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className="field-input"
                >
                  {GENDERS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="f-mob" className="block text-xs text-[var(--color-muted)] mb-1">
                  Mobile Number *
                </label>
                <input
                  id="f-mob"
                  type="tel"
                  required
                  value={form.mob}
                  onChange={(e) => setForm({ ...form, mob: e.target.value })}
                  className="field-input font-[family-name:var(--font-outlier)]"
                />
              </div>

              <div>
                <label htmlFor="f-course" className="block text-xs text-[var(--color-muted)] mb-1">
                  Course *
                </label>
                <select
                  id="f-course"
                  value={form.course}
                  onChange={(e) => setForm({ ...form, course: e.target.value })}
                  className="field-input"
                >
                  {COURSE_NAMES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="f-duration" className="block text-xs text-[var(--color-muted)] mb-1">
                  Course Duration *
                </label>
                <select
                  id="f-duration"
                  value={form.courseDuration}
                  onChange={(e) => setForm({ ...form, courseDuration: e.target.value })}
                  className="field-input"
                >
                  {COURSE_DURATIONS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="f-add-fee" className="block text-xs text-[var(--color-muted)] mb-1">
                  Admission Fee (INR) *
                </label>
                <input
                  id="f-add-fee"
                  type="number"
                  min={0}
                  required
                  value={form.addFee}
                  onChange={(e) => setForm({ ...form, addFee: e.target.value })}
                  className="field-input font-[family-name:var(--font-outlier)]"
                />
              </div>

              <div>
                <label htmlFor="f-course-fee" className="block text-xs text-[var(--color-muted)] mb-1">
                  Course Fee (INR) *
                </label>
                <input
                  id="f-course-fee"
                  type="number"
                  min={0}
                  required
                  value={form.courseFee}
                  onChange={(e) => setForm({ ...form, courseFee: e.target.value })}
                  className="field-input font-[family-name:var(--font-outlier)]"
                />
              </div>

              <div>
                <label htmlFor="f-deposit-fee" className="block text-xs text-[var(--color-muted)] mb-1">
                  Initial Deposit (INR) *
                </label>
                <input
                  id="f-deposit-fee"
                  type="number"
                  min={0}
                  required
                  value={form.depositFee}
                  onChange={(e) => setForm({ ...form, depositFee: e.target.value })}
                  className="field-input font-[family-name:var(--font-outlier)]"
                />
              </div>

              {drawerMode === "create" && (
                <div>
                  <label htmlFor="f-installments" className="block text-xs text-[var(--color-muted)] mb-1">
                    Number of Installments
                  </label>
                  <input
                    id="f-installments"
                    type="number"
                    min={0}
                    max={36}
                    value={form.noOfInstallment}
                    onChange={(e) => setForm({ ...form, noOfInstallment: e.target.value })}
                    className="field-input font-[family-name:var(--font-outlier)]"
                  />
                </div>
              )}

              <div className="sm:col-span-2">
                <label htmlFor="f-address" className="block text-xs text-[var(--color-muted)] mb-1">
                  Address *
                </label>
                <textarea
                  id="f-address"
                  rows={2}
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="field-input min-h-[72px]"
                />
              </div>

              <div className="sm:col-span-2 well-surface p-3 flex items-center justify-between text-sm">
                <span className="text-[var(--color-ink-2)]">Computed Remaining Due</span>
                <span className="font-[family-name:var(--font-outlier)] font-medium text-base">
                  {formatINR(computedDue)}
                </span>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="sm:col-span-2 p-3 border border-[var(--color-error)] text-sm text-[var(--color-error)]"
                >
                  {formError}
                </div>
              )}

              <div className="sm:col-span-2 flex justify-end gap-3 pt-4 border-t border-[var(--color-rule)]">
                <button
                  type="button"
                  onClick={() => setDrawerMode("closed")}
                  className="btn-quiet"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving
                    ? "Saving…"
                    : drawerMode === "create"
                      ? "Save & Open PDF"
                      : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
