import { NextRequest } from "next/server";
import { handleRouteError, jsonOk, requireApiAuth } from "@/lib/api-helpers";
import { createExpenseSchema } from "@/lib/validators/domain";
import { createExpense, listExpenses } from "@/services/expense.service";

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireApiAuth(["admin", "user"]);
  if (errorResponse) return errorResponse;

  try {
    const sp = request.nextUrl.searchParams;
    const data = await listExpenses({
      month: sp.get("month") ?? "all",
      category: sp.get("category") ?? "all",
      search: sp.get("search") ?? undefined,
      page: Number(sp.get("page") ?? 1),
      pageSize: Number(sp.get("pageSize") ?? 12),
    });
    return jsonOk(data);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireApiAuth(["admin", "user"]);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = createExpenseSchema.parse(body);
    const expense = await createExpense(parsed);
    return jsonOk({ expense }, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
