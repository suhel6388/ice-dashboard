import { NextRequest } from "next/server";
import { handleRouteError, jsonError, jsonOk, requireApiAuth } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { instituteId, errorResponse } = await requireApiAuth(["INSTITUTE_ADMIN", "STAFF"]);
  if (errorResponse) return errorResponse;
  if (!instituteId) return jsonError("Institute context required.", 403);

  try {
    const sp = request.nextUrl.searchParams;
    const fromStr = sp.get("from");
    const toStr = sp.get("to");

    const fromDate = fromStr ? new Date(`${fromStr}T00:00:00.000Z`) : undefined;
    const toDate = toStr ? new Date(`${toStr}T23:59:59.999Z`) : undefined;

    const dateRange =
      fromDate || toDate
        ? {
            ...(fromDate ? { gte: fromDate } : {}),
            ...(toDate ? { lte: toDate } : {}),
          }
        : undefined;

    const [students, fees, expenses, attendances] = await Promise.all([
      prisma.registerStudent.findMany({
        where: {
          instituteId,
          ...(dateRange ? { admissionDate: dateRange } : {}),
        },
        orderBy: { admissionDate: "desc" },
      }),
      prisma.addFee.findMany({
        where: {
          instituteId,
          ...(dateRange ? { date: dateRange } : {}),
        },
        orderBy: { date: "desc" },
      }),
      prisma.addExpense.findMany({
        where: {
          instituteId,
          ...(dateRange ? { date: dateRange } : {}),
        },
        orderBy: { date: "desc" },
      }),
      prisma.studentAttendance.findMany({
        where: {
          instituteId,
          ...(dateRange ? { attendanceDate: dateRange } : {}),
        },
        include: {
          student: { select: { studentId: true, sName: true, course: true } },
        },
        orderBy: { checkInAt: "desc" },
      }),
    ]);

    const totalCourseFees = students.reduce((s, r) => s + Number(r.courseFee || 0), 0);
    const totalDeposits = students.reduce((s, r) => s + Number(r.depositFee || 0), 0);
    const totalFeeReceipts = fees.reduce((s, r) => s + Number(r.feeAmt || 0), 0);
    const totalExpenses = expenses.reduce((s, r) => s + Number(r.amount || 0), 0);

    return jsonOk({
      totals: {
        studentCount: students.length,
        totalCourseFees,
        totalDeposits,
        totalPending: Math.max(0, totalCourseFees - totalDeposits),
        totalFeeReceipts,
        totalExpenses,
        attendanceSessions: attendances.length,
      },
      students,
      fees,
      expenses,
      attendances,
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
