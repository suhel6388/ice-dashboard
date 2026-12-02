import { NextRequest } from "next/server";
import { handleRouteError, jsonOk, requireApiAuth } from "@/lib/api-helpers";
import { listDueInstallments } from "@/services/installment.service";

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireApiAuth(["admin", "user"]);
  if (errorResponse) return errorResponse;

  try {
    const sp = request.nextUrl.searchParams;
    const data = await listDueInstallments({
      search: sp.get("search") ?? undefined,
      status: sp.get("status") ?? "All",
      overdue: sp.get("overdue") ?? "All",
      page: Number(sp.get("page") ?? 1),
      pageSize: Number(sp.get("pageSize") ?? 12),
    });
    return jsonOk(data);
  } catch (err) {
    return handleRouteError(err);
  }
}
