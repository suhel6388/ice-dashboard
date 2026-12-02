import { prisma } from "@/lib/prisma";

const RANGE_DAYS: Record<string, number> = {
  today: 0,
  weekly: 7,
  monthly: 30,
  "3month": 90,
  "6month": 180,
  yearly: 365,
};

export async function getDashboardSummary(range = "monthly") {
  const days = RANGE_DAYS[range] ?? 30;
  const now = new Date();
  const todayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const fromDate = new Date(todayStart);
  fromDate.setUTCDate(fromDate.getUTCDate() - days);

  const weekStart = new Date(todayStart);
  weekStart.setUTCDate(weekStart.getUTCDate() - 6);

  const [
    studentsInRange,
    feesInRange,
    expensesInRange,
    weeklyDepositAgg,
    todayDepositAgg,
    todayFeeAgg,
    todayAttendance,
    totalStudentCount,
  ] = await Promise.all([
    prisma.registerStudent.findMany({
      where: { admissionDate: { gte: fromDate } },
      orderBy: { admissionDate: "asc" },
    }),
    prisma.addFee.findMany({
      where: { date: { gte: fromDate } },
      orderBy: { date: "asc" },
    }),
    prisma.addExpense.findMany({
      where: { date: { gte: fromDate } },
      orderBy: { date: "asc" },
    }),
    prisma.registerStudent.aggregate({
      where: { admissionDate: { gte: weekStart } },
      _sum: { depositFee: true },
    }),
    prisma.registerStudent.aggregate({
      where: { admissionDate: { gte: todayStart } },
      _sum: { depositFee: true },
    }),
    prisma.addFee.aggregate({
      where: { date: { gte: todayStart } },
      _sum: { feeAmt: true },
    }),
    prisma.studentAttendance.findMany({
      where: { attendanceDate: todayStart },
      include: {
        student: { select: { studentId: true, sName: true, course: true } },
      },
      orderBy: { checkInAt: "desc" },
      take: 12,
    }),
    prisma.registerStudent.count(),
  ]);

  const totalAdmissionDeposit = studentsInRange.reduce(
    (sum, s) => sum + Number(s.depositFee || 0),
    0
  );
  const totalFeeCollected = feesInRange.reduce((sum, f) => sum + Number(f.feeAmt || 0), 0);
  const totalExpenses = expensesInRange.reduce((sum, e) => sum + Number(e.amount || 0), 0);

  // Registration series by date
  const regMap = new Map<string, number>();
  for (const s of studentsInRange) {
    const key = s.admissionDate.toISOString().slice(0, 10);
    regMap.set(key, (regMap.get(key) ?? 0) + 1);
  }

  // Fee collection by course
  const feeCourseMap = new Map<string, number>();
  for (const f of feesInRange) {
    feeCourseMap.set(f.course, (feeCourseMap.get(f.course) ?? 0) + Number(f.feeAmt || 0));
  }

  // Expenses by category
  const expenseCatMap = new Map<string, number>();
  for (const e of expensesInRange) {
    expenseCatMap.set(e.category, (expenseCatMap.get(e.category) ?? 0) + Number(e.amount || 0));
  }

  return {
    range,
    kpis: {
      totalStudentCount,
      admissionsInRange: studentsInRange.length,
      totalAdmissionDeposit,
      weeklyDeposit: Number(weeklyDepositAgg._sum.depositFee ?? 0),
      todayDeposit:
        Number(todayDepositAgg._sum.depositFee ?? 0) + Number(todayFeeAgg._sum.feeAmt ?? 0),
      totalFeeCollected,
      totalExpenses,
      netBalance: totalAdmissionDeposit + totalFeeCollected - totalExpenses,
      presentToday: new Set(todayAttendance.map((a) => a.studentId)).size,
      currentlyCheckedIn: todayAttendance.filter((a) => a.checkOutAt === null).length,
    },
    charts: {
      registrationsByDate: Array.from(regMap.entries()).map(([date, count]) => ({ date, count })),
      feeByCourse: Array.from(feeCourseMap.entries()).map(([name, value]) => ({ name, value })),
      expensesByCategory: Array.from(expenseCatMap.entries()).map(([name, value]) => ({
        name,
        value,
      })),
    },
    recentStudents: studentsInRange.slice(-6).reverse(),
    recentAttendance: todayAttendance,
  };
}
