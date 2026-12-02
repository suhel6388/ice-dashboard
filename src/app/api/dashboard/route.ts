import { NextRequest } from "next/server";
import { handleRouteError, jsonOk, requireApiAuth } from "@/lib/api-helpers";
import { getDashboardSummary } from "@/services/dashboard.service";

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireApiAuth(["admin", "user"]);
  if (errorResponse) return errorResponse;

  try {
    const range = request.nextUrl.searchParams.get("range") ?? "monthly";
    const summary = await getDashboardSummary(range);
    return jsonOk(summary);
  } catch (err) {
    return handleRouteError(err);
  }
}
