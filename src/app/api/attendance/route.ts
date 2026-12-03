import { NextRequest } from "next/server";
import { handleRouteError, jsonError, jsonOk, requireApiAuth } from "@/lib/api-helpers";
import { listAttendance } from "@/services/attendance.service";

export async function GET(request: NextRequest) {
  const { instituteId, errorResponse } = await requireApiAuth(["INSTITUTE_ADMIN", "STAFF"]);
  if (errorResponse) return errorResponse;
  if (!instituteId) return jsonError("Institute context required.", 403);

  try {
    const sp = request.nextUrl.searchParams;
    const stateParam = sp.get("state");
    const state =
      stateParam === "checked_in" || stateParam === "checked_out" ? stateParam : "all";

    const data = await listAttendance(instituteId, {
      date: sp.get("date") ?? undefined,
      studentId: sp.get("studentId") ?? undefined,
      course: sp.get("course") ?? undefined,
      status: sp.get("status") ?? undefined,
      state,
      search: sp.get("search") ?? undefined,
    });
    return jsonOk(data);
  } catch (err) {
    return handleRouteError(err);
  }
}
