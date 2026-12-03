import { prisma } from "@/lib/prisma";
import type { z } from "zod";
import type { createExpenseSchema } from "@/lib/validators/domain";

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;

export async function listExpenses(
  instituteId: string,
  params: {
    month?: string;
    category?: string;
    search?: string;
    page?: number;
    pageSize?: number;
  }
) {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, params.pageSize ?? 12));
  const search = params.search?.trim().toLowerCase() ?? "";
  const monthFilter = params.month && params.month !== "all" ? Number(params.month) : null;
  const categoryFilter = params.category && params.category !== "all" ? params.category : null;

  const allExpenses = await prisma.addExpense.findMany({
    where: { instituteId },
    orderBy: [{ date: "desc" }, { id: "desc" }],
  });

  const categories = Array.from(new Set(allExpenses.map((e) => e.category))).sort();

  const filtered = allExpenses.filter((item) => {
    if (monthFilter !== null) {
      const m = item.date.getUTCMonth() + 1;
      if (m !== monthFilter) return false;
    }
    if (categoryFilter && item.category !== categoryFilter) {
      return false;
    }
    if (search) {
      const hit =
        item.title.toLowerCase().includes(search) ||
        item.category.toLowerCase().includes(search) ||
        item.description.toLowerCase().includes(search) ||
        item.paymentMode.toLowerCase().includes(search);
      if (!hit) return false;
    }
    return true;
  });

  const categoryTotals = new Map<string, number>();
  const monthlyTotals = new Map<string, number>();
  let totalExpense = 0;

  for (const item of filtered) {
    const amt = Number(item.amount || 0);
    totalExpense += amt;
    categoryTotals.set(item.category, (categoryTotals.get(item.category) ?? 0) + amt);
    const monthKey = item.date.toISOString().slice(0, 7);
    monthlyTotals.set(monthKey, (monthlyTotals.get(monthKey) ?? 0) + amt);
  }

  const sortedCategories = Array.from(categoryTotals.entries()).sort((a, b) => b[1] - a[1]);
  const topCategory = sortedCategories[0]?.[0] ?? "—";

  const total = filtered.length;
  const records = filtered.slice((page - 1) * pageSize, page * pageSize);

  return {
    records,
    categories,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    summary: {
      totalExpense,
      totalTransactions: total,
      avgExpense: total > 0 ? Math.round(totalExpense / total) : 0,
      topCategory,
    },
    byCategory: sortedCategories.map(([name, value]) => ({ name, value })),
    byMonth: Array.from(monthlyTotals.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([month, amount]) => ({ month, amount })),
  };
}

export async function createExpense(instituteId: string, input: CreateExpenseInput) {
  return prisma.addExpense.create({
    data: {
      instituteId,
      title: input.title,
      category: input.category,
      amount: input.amount,
      date: new Date(`${input.date}T00:00:00.000Z`),
      paymentMode: input.paymentMode,
      description: input.description ?? "",
    },
  });
}

export async function deleteExpense(instituteId: string, id: bigint) {
  const existing = await prisma.addExpense.findFirst({
    where: { id, instituteId },
  });
  if (!existing) {
    const err = new Error("Expense record not found.");
    (err as Error & { status?: number }).status = 404;
    throw err;
  }
  await prisma.addExpense.delete({ where: { id } });
  return { deleted: true, id: Number(id) };
}
