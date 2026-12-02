import { NextRequest } from "next/server";
import { handleRouteError, jsonOk, requireApiAuth } from "@/lib/api-helpers";
import { deleteExpense } from "@/services/expense.service";

type RouteContext = { params: Promise<{ id: string }> };

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const { errorResponse } = await requireApiAuth(["admin"]);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const result = await deleteExpense(BigInt(id));
    return jsonOk(result);
  } catch (err) {
    return handleRouteError(err);
  }
}
