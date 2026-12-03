import { NextRequest } from "next/server";
import { handleRouteError, jsonError, jsonOk, requireApiAuth } from "@/lib/api-helpers";
import { updateAttendanceSchema } from "@/lib/validators/domain";
import {
  deleteAttendanceRecord,
  updateAttendanceRecord,
} from "@/services/attendance.service";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { instituteId, errorResponse } = await requireApiAuth(["INSTITUTE_ADMIN"], {
    requireActiveSubscription: true,
  });
  if (errorResponse) return errorResponse;
  if (!instituteId) return jsonError("Institute context required.", 403);

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateAttendanceSchema.parse(body);
    const record = await updateAttendanceRecord(instituteId, BigInt(id), parsed);
    return jsonOk({ record });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const { instituteId, errorResponse } = await requireApiAuth(["INSTITUTE_ADMIN"], {
    requireActiveSubscription: true,
  });
  if (errorResponse) return errorResponse;
  if (!instituteId) return jsonError("Institute context required.", 403);

  try {
    const { id } = await context.params;
    const result = await deleteAttendanceRecord(instituteId, BigInt(id));
    return jsonOk(result);
  } catch (err) {
    return handleRouteError(err);
  }
}
