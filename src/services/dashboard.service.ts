import { prisma } from "@/lib/prisma";
import { getActiveSubscription } from "@/lib/api-helpers";

const RANGE_DAYS: Record<string, number> = {
  today: 0,
  "7d": 7,
  weekly: 7,
  "30d": 30,
  monthly: 30,
  "3month": 90,
  "6month": 180,
  "1year": 365,
  yearly: 365,
};

function parseDurationMonths(raw?: string | null): number {
  if (!raw) return 12;
  const match = raw.match(/\d+/);
  if (!match) return 12;
  const val = Number(match[0]);
  if (/year/i.test(raw)) return val * 12;
  return Math.max(1, val);
}

function calcGrowthPct(current: number, previous: number): number | null {
  if (previous <= 0) return current > 0 ? 100 : null;
  return Math.round(((current - previous) / previous) * 100);
}

function monthKey(d: Date): string {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(key: string): string {
  const [y, m] = key.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m ?? 1) - 1, 1));
  return dt.toLocaleDateString("en-IN", { month: "short", year: "2-digit", timeZone: "UTC" });
}

export async function getDashboardSummary(instituteId: string, range = "30d") {
  const days = RANGE_DAYS[range] ?? 30;
  const now = new Date();
  const todayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const fromDate = new Date(todayStart);
  fromDate.setUTCDate(fromDate.getUTCDate() - days);

  const curMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const prevMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
  const prevMonthEnd = curMonthStart;

  const weekStart = new Date(todayStart);
  weekStart.setUTCDate(weekStart.getUTCDate() - 6);

  const [
    institute,
    subscriptionState,
    allStudents,
    allFees,
    allExpenses,
    allInstallments,
    todayAttendance,
  ] = await Promise.all([
    prisma.institute.findUnique({
      where: { id: instituteId },
      select: {
        id: true,
        name: true,
        slug: true,
        phone: true,
        address: true,
        studentPrefix: true,
        receiptPrefix: true,
        isActive: true,
      },
    }),
    getActiveSubscription(instituteId),
    prisma.registerStudent.findMany({
      where: { instituteId },
      orderBy: { admissionDate: "desc" },
    }),
    prisma.addFee.findMany({
      where: { instituteId },
      orderBy: [{ receiptNo: "desc" }, { date: "desc" }],
    }),
    prisma.addExpense.findMany({
      where: { instituteId },
      orderBy: [{ date: "desc" }, { id: "desc" }],
    }),
    prisma.installment.findMany({
      where: { instituteId },
      include: {
        student: { select: { studentId: true, sName: true, course: true, mob: true } },
      },
      orderBy: { dueDate: "asc" },
    }),
    prisma.studentAttendance.findMany({
      where: { instituteId, attendanceDate: todayStart },
      include: {
        student: { select: { studentId: true, sName: true, course: true } },
      },
      orderBy: { checkInAt: "desc" },
      take: 15,
    }),
  ]);

  // Filter slices by range
  const studentsInRange = allStudents.filter((s) => s.admissionDate >= fromDate);
  const feesInRange = allFees.filter((f) => f.date >= fromDate);
  const expensesInRange = allExpenses.filter((e) => e.date >= fromDate);

  // Per-student receipt totals so initial admission deposits are never double-counted with AddFee
  const receiptsByStudent = new Map<string, number>();
  for (const f of allFees) {
    receiptsByStudent.set(
      f.studentId,
      (receiptsByStudent.get(f.studentId) ?? 0) + Number(f.feeAmt || 0)
    );
  }

  // Active students: duration not yet elapsed from admissionDate
  const isActiveStudent = (admissionDate: Date, durationStr: string | null, asOf: Date) => {
    const months = parseDurationMonths(durationStr);
    const end = new Date(admissionDate);
    end.setUTCMonth(end.getUTCMonth() + months);
    return end >= asOf;
  };

  const totalStudentCount = allStudents.length;
  const activeStudentsCount = allStudents.filter((s) =>
    isActiveStudent(s.admissionDate, s.courseDuration, now)
  ).length;
  const prevMonthStudentsTotal = allStudents.filter(
    (s) => s.admissionDate < prevMonthEnd
  ).length;
  const prevMonthActiveCount = allStudents.filter(
    (s) =>
      s.admissionDate < prevMonthEnd &&
      isActiveStudent(s.admissionDate, s.courseDuration, prevMonthEnd)
  ).length;

  const curMonthAdmissions = allStudents.filter((s) => s.admissionDate >= curMonthStart).length;
  const prevMonthAdmissions = allStudents.filter(
    (s) => s.admissionDate >= prevMonthStart && s.admissionDate < prevMonthEnd
  ).length;

  // Financial sums (lifetime vs current month vs previous month)
  const totalFeeCollectedAllTime = allStudents.reduce(
    (sum, s) => sum + Number(s.depositFee || 0),
    0
  );
  const totalPendingFeesAllTime = allStudents.reduce(
    (sum, s) => sum + Math.max(0, Number(s.courseFee || 0) - Number(s.depositFee || 0)),
    0
  );

  // Compute monthly revenue without double-counting AddFee inside depositFee
  const sumRevenueBetween = (start: Date, end?: Date) => {
    const receiptTotal = allFees
      .filter((f) => f.date >= start && (!end || f.date < end))
      .reduce((s, f) => s + Number(f.feeAmt || 0), 0);

    const initialDepositTotal = allStudents
      .filter((st) => st.admissionDate >= start && (!end || st.admissionDate < end))
      .reduce((s, st) => {
        const linkedReceipts = receiptsByStudent.get(st.studentId) ?? 0;
        return s + Math.max(0, Number(st.depositFee || 0) - linkedReceipts);
      }, 0);

    return receiptTotal + initialDepositTotal;
  };

  const curMonthRevenue = sumRevenueBetween(curMonthStart);
  const prevMonthRevenue = sumRevenueBetween(prevMonthStart, prevMonthEnd);
  const inRangeRevenue = sumRevenueBetween(fromDate);

  const totalExpensesInRange = expensesInRange.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const curMonthExpenses = allExpenses
    .filter((e) => e.date >= curMonthStart)
    .reduce((s, e) => s + Number(e.amount || 0), 0);
  const prevMonthExpenses = allExpenses
    .filter((e) => e.date >= prevMonthStart && e.date < prevMonthEnd)
    .reduce((s, e) => s + Number(e.amount || 0), 0);

  // Installments payment status: Paid / Pending / Overdue
  let paidInstallmentsAmt = 0;
  let pendingInstallmentsAmt = 0;
  let overdueInstallmentsAmt = 0;
  let paidInstallmentsCount = 0;
  let pendingInstallmentsCount = 0;
  let overdueInstallmentsCount = 0;

  const upcomingDuesList: Array<{
    srNo: number;
    studentId: string;
    sName: string;
    course: string;
    mob: string;
    installmentNo: number;
    dueDate: string | null;
    pendingAmount: number;
    status: "Overdue" | "Due Soon";
  }> = [];

  for (const inst of allInstallments) {
    const amt = Number(inst.amount ?? 0);
    const paid = Number(inst.paidAmount ?? 0);
    const balance = Math.max(0, amt - paid);

    paidInstallmentsAmt += Math.min(amt, paid);
    if (balance <= 0) {
      paidInstallmentsCount++;
    } else if (inst.dueDate && inst.dueDate < todayStart) {
      overdueInstallmentsAmt += balance;
      overdueInstallmentsCount++;
      upcomingDuesList.push({
        srNo: Number(inst.srNo),
        studentId: inst.studentId,
        sName: inst.student.sName,
        course: inst.student.course,
        mob: inst.student.mob,
        installmentNo: Number(inst.installmentNo ?? 1),
        dueDate: inst.dueDate.toISOString(),
        pendingAmount: balance,
        status: "Overdue",
      });
    } else {
      pendingInstallmentsAmt += balance;
      pendingInstallmentsCount++;
      upcomingDuesList.push({
        srNo: Number(inst.srNo),
        studentId: inst.studentId,
        sName: inst.student.sName,
        course: inst.student.course,
        mob: inst.student.mob,
        installmentNo: Number(inst.installmentNo ?? 1),
        dueDate: inst.dueDate ? inst.dueDate.toISOString() : null,
        pendingAmount: balance,
        status: "Due Soon",
      });
    }
  }

  // Monthly time-series buckets across last 6 months (or 12 months when 1year)
  const bucketMonths = days >= 365 ? 12 : days >= 180 ? 6 : 6;
  const monthBuckets: string[] = [];
  for (let i = bucketMonths - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    monthBuckets.push(monthKey(d));
  }

  const feeSeriesMap = new Map<string, number>();
  const expSeriesMap = new Map<string, number>();
  const enrollSeriesMap = new Map<string, number>();
  for (const key of monthBuckets) {
    feeSeriesMap.set(key, 0);
    expSeriesMap.set(key, 0);
    enrollSeriesMap.set(key, 0);
  }

  for (const s of allStudents) {
    const k = monthKey(s.admissionDate);
    if (enrollSeriesMap.has(k)) {
      enrollSeriesMap.set(k, (enrollSeriesMap.get(k) ?? 0) + 1);
    }
    const linkedReceipts = receiptsByStudent.get(s.studentId) ?? 0;
    const initDep = Math.max(0, Number(s.depositFee || 0) - linkedReceipts);
    if (feeSeriesMap.has(k) && initDep > 0) {
      feeSeriesMap.set(k, (feeSeriesMap.get(k) ?? 0) + initDep);
    }
  }

  for (const f of allFees) {
    const k = monthKey(f.date);
    if (feeSeriesMap.has(k)) {
      feeSeriesMap.set(k, (feeSeriesMap.get(k) ?? 0) + Number(f.feeAmt || 0));
    }
  }

  for (const e of allExpenses) {
    const k = monthKey(e.date);
    if (expSeriesMap.has(k)) {
      expSeriesMap.set(k, (expSeriesMap.get(k) ?? 0) + Number(e.amount || 0));
    }
  }

  const monthlyFeeCollection = monthBuckets.map((k) => ({
    label: monthLabel(k),
    amount: feeSeriesMap.get(k) ?? 0,
  }));

  const revenueVsExpenses = monthBuckets.map((k) => ({
    label: monthLabel(k),
    revenue: feeSeriesMap.get(k) ?? 0,
    expenses: expSeriesMap.get(k) ?? 0,
  }));

  const enrollmentTrends = monthBuckets.map((k) => ({
    label: monthLabel(k),
    admissions: enrollSeriesMap.get(k) ?? 0,
  }));

  // Course breakdowns from real RegisterStudent & AddFee rows
  const courseStudentsMap = new Map<string, { students: number; collected: number; pending: number }>();
  for (const s of allStudents) {
    const cur = courseStudentsMap.get(s.course) ?? { students: 0, collected: 0, pending: 0 };
    cur.students += 1;
    cur.collected += Number(s.depositFee || 0);
    cur.pending += Math.max(0, Number(s.courseFee || 0) - Number(s.depositFee || 0));
    courseStudentsMap.set(s.course, cur);
  }

  const studentDistributionByCourse = Array.from(courseStudentsMap.entries()).map(([name, val]) => ({
    name,
    value: val.students,
  }));

  const courseWiseDistribution = Array.from(courseStudentsMap.entries())
    .map(([course, val]) => ({
      course,
      students: val.students,
      collected: val.collected,
      pending: val.pending,
    }))
    .sort((a, b) => b.students - a.students);

  const feePaymentStatus = [
    { name: "Paid", value: paidInstallmentsAmt, count: paidInstallmentsCount },
    { name: "Pending", value: pendingInstallmentsAmt, count: pendingInstallmentsCount },
    { name: "Overdue", value: overdueInstallmentsAmt, count: overdueInstallmentsCount },
  ];

  // Legacy charts compatibility
  const regMap = new Map<string, number>();
  for (const s of studentsInRange) {
    const key = s.admissionDate.toISOString().slice(0, 10);
    regMap.set(key, (regMap.get(key) ?? 0) + 1);
  }
  const feeCourseMap = new Map<string, number>();
  for (const f of feesInRange) {
    feeCourseMap.set(f.course, (feeCourseMap.get(f.course) ?? 0) + Number(f.feeAmt || 0));
  }
  const expenseCatMap = new Map<string, number>();
  for (const e of expensesInRange) {
    expenseCatMap.set(e.category, (expenseCatMap.get(e.category) ?? 0) + Number(e.amount || 0));
  }

  // Chronological recent activities stream (admissions, fee receipts, expenses, check-ins)
  const activityEvents: Array<{
    id: string;
    type: "admission" | "fee" | "expense" | "attendance";
    title: string;
    detail: string;
    timestamp: string;
  }> = [
    ...allStudents.slice(0, 4).map((s) => ({
      id: `adm-${s.studentId}`,
      type: "admission" as const,
      title: `Admitted ${s.sName}`,
      detail: `${s.studentId} enrolled in ${s.course}`,
      timestamp: s.admissionDate.toISOString(),
    })),
    ...allFees.slice(0, 4).map((f) => ({
      id: `fee-${f.id}`,
      type: "fee" as const,
      title: `Receipt #${String(f.receiptNo).padStart(4, "0")} — INR ${Number(f.feeAmt).toLocaleString("en-IN")}`,
      detail: `${f.sName} via ${f.paymentMode ?? "Cash"}`,
      timestamp: f.date.toISOString(),
    })),
    ...allExpenses.slice(0, 3).map((e) => ({
      id: `exp-${e.id}`,
      type: "expense" as const,
      title: `Expense: ${e.title}`,
      detail: `INR ${Number(e.amount).toLocaleString("en-IN")} (${e.category})`,
      timestamp: e.date.toISOString(),
    })),
    ...todayAttendance.slice(0, 3).map((a) => ({
      id: `att-${a.id}`,
      type: "attendance" as const,
      title: `${a.student.sName} checked ${a.checkOutAt ? "out" : "in"}`,
      detail: `${a.student.course} · ${a.batch ?? "Lab Session"}`,
      timestamp: a.checkInAt.toISOString(),
    })),
  ]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 8);

  const todayDeposit =
    allStudents
      .filter((s) => s.admissionDate >= todayStart)
      .reduce((sum, s) => {
        const rSum = receiptsByStudent.get(s.studentId) ?? 0;
        return sum + Math.max(0, Number(s.depositFee || 0) - rSum);
      }, 0) +
    allFees
      .filter((f) => f.date >= todayStart)
      .reduce((sum, f) => sum + Number(f.feeAmt || 0), 0);

  const weeklyDeposit = allStudents
    .filter((s) => s.admissionDate >= weekStart)
    .reduce((sum, s) => sum + Number(s.depositFee || 0), 0);

  const revSpark = revenueVsExpenses.map((m) => m.revenue);
  const expSpark = revenueVsExpenses.map((m) => m.expenses);
  const enrSpark = enrollmentTrends.map((m) => m.admissions);

  const kpiCards = {
    totalStudents: {
      value: totalStudentCount,
      previousValue: prevMonthStudentsTotal,
      growthPct: calcGrowthPct(totalStudentCount, prevMonthStudentsTotal),
      sparkline: enrSpark,
    },
    activeStudents: {
      value: activeStudentsCount,
      previousValue: prevMonthActiveCount,
      growthPct: calcGrowthPct(activeStudentsCount, prevMonthActiveCount),
      sparkline: enrSpark,
    },
    newAdmissions: {
      value: studentsInRange.length,
      previousValue: prevMonthAdmissions,
      growthPct: calcGrowthPct(curMonthAdmissions, prevMonthAdmissions),
      sparkline: enrSpark,
    },
    totalFeeCollection: {
      value: totalFeeCollectedAllTime,
      previousValue: prevMonthRevenue,
      growthPct: calcGrowthPct(curMonthRevenue, prevMonthRevenue),
      sparkline: revSpark,
    },
    pendingFees: {
      value: totalPendingFeesAllTime,
      previousValue: null as number | null,
      growthPct: null as number | null,
      sparkline: revSpark.map((v) => Math.max(0, totalPendingFeesAllTime - v * 0.1)),
    },
    totalExpenses: {
      value: totalExpensesInRange,
      previousValue: prevMonthExpenses,
      growthPct: calcGrowthPct(curMonthExpenses, prevMonthExpenses),
      sparkline: expSpark,
    },
    monthlyRevenue: {
      value: curMonthRevenue,
      previousValue: prevMonthRevenue,
      growthPct: calcGrowthPct(curMonthRevenue, prevMonthRevenue),
      sparkline: revSpark,
    },
    outstandingPayments: {
      value: overdueInstallmentsAmt,
      previousValue: null as number | null,
      growthPct: null as number | null,
      overdueCount: overdueInstallmentsCount,
      sparkline: expSpark,
    },
  };

  return {
    range,
    institute,
    subscription: subscriptionState.subscription
      ? {
          planCode: subscriptionState.subscription.planCode,
          status: subscriptionState.subscription.status,
          endsAt: subscriptionState.subscription.endsAt,
          isValid: subscriptionState.isValid,
          maxStudents: subscriptionState.subscription.maxStudents,
          maxStaff: subscriptionState.subscription.maxStaff,
        }
      : null,
    kpiCards,
    kpis: {
      totalStudentCount,
      admissionsInRange: studentsInRange.length,
      totalAdmissionDeposit: inRangeRevenue,
      weeklyDeposit,
      todayDeposit,
      totalFeeCollected: feesInRange.reduce((sum, f) => sum + Number(f.feeAmt || 0), 0),
      totalExpenses: totalExpensesInRange,
      netBalance: inRangeRevenue - totalExpensesInRange,
      presentToday: todayAttendance.length,
      currentlyCheckedIn: todayAttendance.filter((a) => !a.checkOutAt).length,
    },
    charts: {
      monthlyFeeCollection,
      revenueVsExpenses,
      enrollmentTrends,
      studentDistributionByCourse,
      feePaymentStatus,
      courseWiseDistribution,
      // Legacy chart fields kept intact
      registrationsByDate: Array.from(regMap.entries()).map(([date, count]) => ({ date, count })),
      feeByCourse: Array.from(feeCourseMap.entries()).map(([name, value]) => ({ name, value })),
      expensesByCategory: Array.from(expenseCatMap.entries()).map(([name, value]) => ({
        name,
        value,
      })),
    },
    recentStudents: allStudents.slice(0, 6).map((s) => ({
      studentId: s.studentId,
      sName: s.sName,
      course: s.course,
      courseFee: Number(s.courseFee || 0),
      depositFee: Number(s.depositFee || 0),
      dueFee: Math.max(0, Number(s.courseFee || 0) - Number(s.depositFee || 0)),
      admissionDate: s.admissionDate.toISOString(),
    })),
    recentFees: allFees.slice(0, 6).map((f) => ({
      id: Number(f.id),
      receiptNo: Number(f.receiptNo),
      studentId: f.studentId,
      sName: f.sName,
      fName: f.fName,
      course: f.course,
      mob: f.mob,
      date: f.date.toISOString(),
      feeAmt: Number(f.feeAmt),
      paymentMode: f.paymentMode ?? "Cash",
      submitBy: f.submitBy,
    })),
    upcomingDues: upcomingDuesList.slice(0, 6),
    recentAttendance: todayAttendance,
    recentActivities: activityEvents,
  };
}
