import { NextRequest } from "next/server";
import { handleRouteError, jsonError, jsonOk, requireApiAuth } from "@/lib/api-helpers";
import { createExpenseSchema } from "@/lib/validators/domain";
import { createExpense, listExpenses } from "@/services/expense.service";

export async function GET(request: NextRequest) {
  const { instituteId, errorResponse } = await requireApiAuth(["INSTITUTE_ADMIN", "STAFF"]);
  if (errorResponse) return errorResponse;
  if (!instituteId) return jsonError("Institute context required.", 403);

  try {
    const sp = request.nextUrl.searchParams;
    const data = await listExpenses(instituteId, {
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
  const { instituteId, errorResponse } = await requireApiAuth(["INSTITUTE_ADMIN", "STAFF"], {
    requireActiveSubscription: true,
  });
  if (errorResponse) return errorResponse;
  if (!instituteId) return jsonError("Institute context required.", 403);

  try {
    const body = await request.json();
    const parsed = createExpenseSchema.parse(body);
    const expense = await createExpense(instituteId, parsed);
    return jsonOk({ expense }, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
