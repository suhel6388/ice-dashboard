import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import type { z } from "zod";
import type { createFeeSchema } from "@/lib/validators/domain";

export type CreateFeeInput = z.infer<typeof createFeeSchema>;

function getDateFilter(range?: string): Prisma.DateTimeFilter | undefined {
  if (!range || range === "all") return undefined;

  const now = new Date();
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

  if (range === "today") {
    return { gte: today };
  }

  const daysMap: Record<string, number> = {
    week: 7,
    weekly: 7,
    month: 30,
    monthly: 30,
    "3month": 90,
    "6month": 180,
    year: 365,
    yearly: 365,
  };

  const days = daysMap[range];
  if (!days) return undefined;

  const from = new Date(today);
  from.setUTCDate(from.getUTCDate() - days);
  return { gte: from };
}

export async function generateNextReceiptNo(
  instituteId: string,
  tx: Prisma.TransactionClient | typeof prisma = prisma
): Promise<bigint> {
  const agg = await tx.addFee.aggregate({
    where: { instituteId },
    _max: { receiptNo: true },
  });
  const currentMax = agg._max.receiptNo ?? BigInt(0);
  return currentMax + BigInt(1);
}

export async function listFees(
  instituteId: string,
  params: {
    search?: string;
    range?: string;
    page?: number;
    pageSize?: number;
  }
) {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, params.pageSize ?? 12));
  const search = params.search?.trim();
  const dateFilter = getDateFilter(params.range);

  const numericSearch = search && /^\d+$/.test(search) ? BigInt(search) : null;

  const where: Prisma.AddFeeWhereInput = {
    instituteId,
    ...(dateFilter ? { date: dateFilter } : {}),
    ...(search
      ? {
          OR: [
            { sName: { contains: search, mode: "insensitive" } },
            { studentId: { contains: search, mode: "insensitive" } },
            { course: { contains: search, mode: "insensitive" } },
            ...(numericSearch !== null ? [{ receiptNo: numericSearch }] : []),
          ],
        }
      : {}),
  };

  const now = new Date();
  const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const startOfWeek = new Date(startOfToday);
  startOfWeek.setUTCDate(startOfWeek.getUTCDate() - 6);

  const [total, records, allFiltered, todayAgg, weekAgg, institute] = await Promise.all([
    prisma.addFee.count({ where }),
    prisma.addFee.findMany({
      where,
      orderBy: [{ receiptNo: "desc" }, { id: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.addFee.findMany({
      where,
      select: { feeAmt: true, course: true, paymentMode: true },
    }),
    prisma.addFee.aggregate({
      where: { instituteId, date: { gte: startOfToday } },
      _sum: { feeAmt: true },
    }),
    prisma.addFee.aggregate({
      where: { instituteId, date: { gte: startOfWeek } },
      _sum: { feeAmt: true },
    }),
    prisma.institute.findUnique({
      where: { id: instituteId },
      select: { name: true, phone: true, address: true, receiptPrefix: true },
    }),
  ]);

  const byCourseMap = new Map<string, number>();
  const byModeMap = new Map<string, number>();
  let totalAmount = 0;

  for (const row of allFiltered) {
    const amt = Number(row.feeAmt || 0);
    totalAmount += amt;
    byCourseMap.set(row.course, (byCourseMap.get(row.course) ?? 0) + amt);
    const mode = row.paymentMode || "Cash";
    byModeMap.set(mode, (byModeMap.get(mode) ?? 0) + amt);
  }

  return {
    records,
    institute,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    summary: {
      totalAmount,
      totalCount: total,
      todayAmount: Number(todayAgg._sum.feeAmt ?? 0),
      weekAmount: Number(weekAgg._sum.feeAmt ?? 0),
    },
    byCourse: Array.from(byCourseMap.entries()).map(([name, value]) => ({ name, value })),
    byPaymentMode: Array.from(byModeMap.entries()).map(([name, value]) => ({ name, value })),
  };
}

export async function collectFee(instituteId: string, input: CreateFeeInput) {
  return prisma.$transaction(async (tx) => {
    const student = await tx.registerStudent.findUnique({
      where: {
        instituteId_studentId: {
          instituteId,
          studentId: input.studentId.trim().toUpperCase(),
        },
      },
    });

    if (!student) {
      const err = new Error(`Student ID ${input.studentId} not found in your institute.`);
      (err as Error & { status?: number }).status = 404;
      throw err;
    }

    // Serial auto-generated receipt number per institute
    const receiptNo = await generateNextReceiptNo(instituteId, tx);
    const feeDate = new Date(`${input.date}T00:00:00.000Z`);

    const fee = await tx.addFee.create({
      data: {
        instituteId,
        studentId: student.studentId,
        sName: student.sName,
        fName: student.fName,
        course: student.course,
        mob: student.mob,
        date: feeDate,
        receiptNo,
        feeAmt: input.feeAmt,
        submitBy: input.submitBy?.trim() || student.sName,
        paymentMode: input.paymentMode,
      },
    });

    const newDepositFee = Number(student.depositFee) + Number(input.feeAmt);

    const updatedStudent = await tx.registerStudent.update({
      where: { id: student.id },
      data: { depositFee: newDepositFee },
    });

    // FIFO Installment Settlement scoped to instituteId
    const installments = await tx.installment.findMany({
      where: { instituteId, studentId: student.studentId },
      orderBy: [{ installmentNo: "asc" }, { srNo: "asc" }],
    });

    let remaining = Number(input.feeAmt);
    for (const inst of installments) {
      if (remaining <= 0) break;
      const instAmt = Number(inst.amount ?? 0);
      const alreadyPaid = Number(inst.paidAmount ?? 0);
      const balance = instAmt - alreadyPaid;
      if (balance <= 0) continue;

      const applied = Math.min(remaining, balance);
      await tx.installment.update({
        where: { srNo: inst.srNo },
        data: {
          paidAmount: alreadyPaid + applied,
          paidDate: feeDate,
        },
      });
      remaining -= applied;
    }

    const dueAmount = Math.max(0, Number(updatedStudent.courseFee) - newDepositFee);
    const institute = await tx.institute.findUnique({
      where: { id: instituteId },
      select: { name: true, phone: true, address: true, receiptPrefix: true },
    });

    return {
      fee,
      student: updatedStudent,
      dueAmount,
      institute,
    };
  });
}
