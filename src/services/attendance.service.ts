import { prisma } from "@/lib/prisma";
import type { AttendanceStatus, Prisma } from "@/generated/prisma/client";
import type { z } from "zod";
import type {
  checkInSchema,
  checkOutSchema,
  updateAttendanceSchema,
} from "@/lib/validators/domain";

export type CheckInInput = z.infer<typeof checkInSchema>;
export type CheckOutInput = z.infer<typeof checkOutSchema>;
export type UpdateAttendanceInput = z.infer<typeof updateAttendanceSchema>;

function parseAttendanceDate(dateStr?: string): Date {
  const iso = dateStr ?? new Date().toISOString().slice(0, 10);
  return new Date(`${iso}T00:00:00.000Z`);
}

export async function checkInStudent(
  instituteId: string,
  input: CheckInInput & { markedById?: string }
) {
  const studentId = input.studentId.trim().toUpperCase();
  const student = await prisma.registerStudent.findUnique({
    where: { instituteId_studentId: { instituteId, studentId } },
  });

  if (!student) {
    const err = new Error(`Student ID ${studentId} not found in this institute.`);
    (err as Error & { status?: number }).status = 404;
    throw err;
  }

  const attendanceDate = parseAttendanceDate(input.date);

  const openSession = await prisma.studentAttendance.findFirst({
    where: {
      instituteId,
      studentId,
      attendanceDate,
      checkOutAt: null,
    },
  });

  if (openSession) {
    const err = new Error(
      `${student.sName} (${studentId}) is already checked in at ${openSession.checkInAt.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}. Check out first.`
    );
    (err as Error & { status?: number }).status = 409;
    throw err;
  }

  return prisma.studentAttendance.create({
    data: {
      instituteId,
      studentId,
      attendanceDate,
      checkInAt: new Date(),
      status: input.status ?? "PRESENT",
      batch: input.batch ?? null,
      notes: input.notes ?? null,
      markedById: input.markedById ?? null,
    },
    include: {
      student: {
        select: { studentId: true, sName: true, course: true, mob: true },
      },
    },
  });
}

export async function checkOutStudent(instituteId: string, input: CheckOutInput) {
  const studentId = input.studentId.trim().toUpperCase();
  const attendanceDate = parseAttendanceDate(input.date);

  const openSession = await prisma.studentAttendance.findFirst({
    where: {
      instituteId,
      studentId,
      attendanceDate,
      checkOutAt: null,
    },
    orderBy: { checkInAt: "desc" },
    include: {
      student: {
        select: { studentId: true, sName: true, course: true, mob: true },
      },
    },
  });

  if (!openSession) {
    const err = new Error(
      `No active check-in found for ${studentId} on ${attendanceDate.toISOString().slice(0, 10)}.`
    );
    (err as Error & { status?: number }).status = 404;
    throw err;
  }

  const now = new Date();
  const durationMinutes = Math.max(
    1,
    Math.round((now.getTime() - openSession.checkInAt.getTime()) / 60000)
  );

  return prisma.studentAttendance.update({
    where: { id: openSession.id },
    data: {
      checkOutAt: now,
      durationMinutes,
      ...(input.notes ? { notes: input.notes } : {}),
    },
    include: {
      student: {
        select: { studentId: true, sName: true, course: true, mob: true },
      },
    },
  });
}

export async function listAttendance(
  instituteId: string,
  params: {
    date?: string;
    studentId?: string;
    course?: string;
    status?: string;
    state?: "all" | "checked_in" | "checked_out";
    search?: string;
  }
) {
  const attendanceDate = params.date ? parseAttendanceDate(params.date) : parseAttendanceDate();
  const search = params.search?.trim();

  const where: Prisma.StudentAttendanceWhereInput = {
    instituteId,
    ...(params.studentId
      ? { studentId: params.studentId.trim().toUpperCase() }
      : { attendanceDate }),
    ...(params.status && params.status !== "ALL"
      ? { status: params.status as AttendanceStatus }
      : {}),
    ...(params.state === "checked_in" ? { checkOutAt: null } : {}),
    ...(params.state === "checked_out" ? { checkOutAt: { not: null } } : {}),
    ...(params.course && params.course !== "All Courses"
      ? { student: { course: params.course } }
      : {}),
    ...(search
      ? {
          OR: [
            { studentId: { contains: search, mode: "insensitive" } },
            { student: { sName: { contains: search, mode: "insensitive" } } },
            { student: { mob: { contains: search, mode: "insensitive" } } },
          ],
        }
      : {}),
  };

  const [records, totalStudents] = await Promise.all([
    prisma.studentAttendance.findMany({
      where,
      include: {
        student: {
          select: { studentId: true, sName: true, fName: true, course: true, mob: true },
        },
        markedBy: {
          select: { id: true, name: true },
        },
      },
      orderBy: [{ checkInAt: "desc" }],
    }),
    prisma.registerStudent.count({ where: { instituteId } }),
  ]);

  const checkedInActive = records.filter((r) => r.checkOutAt === null).length;
  const checkedOutCount = records.filter((r) => r.checkOutAt !== null).length;
  const lateCount = records.filter((r) => r.status === "LATE").length;
  const uniqueStudentsPresent = new Set(records.map((r) => r.studentId)).size;

  const avgDuration =
    checkedOutCount > 0
      ? Math.round(
          records
            .filter((r) => r.durationMinutes !== null)
            .reduce((sum, r) => sum + (r.durationMinutes ?? 0), 0) / checkedOutCount
        )
      : 0;

  return {
    date: attendanceDate.toISOString().slice(0, 10),
    records,
    summary: {
      totalStudents,
      presentToday: uniqueStudentsPresent,
      currentlyCheckedIn: checkedInActive,
      checkedOutCount,
      lateCount,
      avgDurationMinutes: avgDuration,
    },
  };
}

export async function updateAttendanceRecord(
  instituteId: string,
  id: bigint,
  input: UpdateAttendanceInput
) {
  const existing = await prisma.studentAttendance.findFirst({
    where: { id, instituteId },
  });
  if (!existing) {
    const err = new Error("Attendance record not found.");
    (err as Error & { status?: number }).status = 404;
    throw err;
  }

  const checkInAt = input.checkInAt ? new Date(input.checkInAt) : existing.checkInAt;
  const checkOutAt =
    input.checkOutAt === undefined
      ? existing.checkOutAt
      : input.checkOutAt === null
        ? null
        : new Date(input.checkOutAt);

  const durationMinutes =
    checkOutAt !== null
      ? Math.max(1, Math.round((checkOutAt.getTime() - checkInAt.getTime()) / 60000))
      : null;

  return prisma.studentAttendance.update({
    where: { id },
    data: {
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.batch !== undefined ? { batch: input.batch } : {}),
      ...(input.notes !== undefined ? { notes: input.notes } : {}),
      checkInAt,
      checkOutAt,
      durationMinutes,
    },
    include: {
      student: {
        select: { studentId: true, sName: true, course: true, mob: true },
      },
    },
  });
}

export async function deleteAttendanceRecord(instituteId: string, id: bigint) {
  const existing = await prisma.studentAttendance.findFirst({
    where: { id, instituteId },
  });
  if (!existing) {
    const err = new Error("Attendance record not found.");
    (err as Error & { status?: number }).status = 404;
    throw err;
  }
  await prisma.studentAttendance.delete({ where: { id } });
  return { deleted: true, id: Number(id) };
}
