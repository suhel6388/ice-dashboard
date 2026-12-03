import { NextRequest } from "next/server";
import { handleRouteError, jsonError, jsonOk, requireApiAuth } from "@/lib/api-helpers";
import { getDashboardSummary } from "@/services/dashboard.service";

export async function GET(request: NextRequest) {
  const { instituteId, errorResponse } = await requireApiAuth(["INSTITUTE_ADMIN", "STAFF"]);
  if (errorResponse) return errorResponse;
  if (!instituteId) return jsonError("Institute context required.", 403);

  try {
    const range = request.nextUrl.searchParams.get("range") ?? "monthly";
    const summary = await getDashboardSummary(instituteId, range);
    return jsonOk(summary);
  } catch (err) {
    return handleRouteError(err);
  }
}
