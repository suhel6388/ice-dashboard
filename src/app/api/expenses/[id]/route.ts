import { NextRequest } from "next/server";
import { handleRouteError, jsonError, jsonOk, requireApiAuth } from "@/lib/api-helpers";
import { deleteExpense } from "@/services/expense.service";

type RouteContext = { params: Promise<{ id: string }> };

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const { instituteId, errorResponse } = await requireApiAuth(["INSTITUTE_ADMIN"], {
    requireActiveSubscription: true,
  });
  if (errorResponse) return errorResponse;
  if (!instituteId) return jsonError("Institute context required.", 403);

  try {
    const { id } = await context.params;
    const result = await deleteExpense(instituteId, BigInt(id));
    return jsonOk(result);
  } catch (err) {
    return handleRouteError(err);
  }
}
