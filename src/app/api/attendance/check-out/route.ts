import { NextRequest } from "next/server";
import { handleRouteError, jsonError, jsonOk, requireApiAuth } from "@/lib/api-helpers";
import { checkOutSchema } from "@/lib/validators/domain";
import { checkOutStudent } from "@/services/attendance.service";

export async function POST(request: NextRequest) {
  const { instituteId, errorResponse } = await requireApiAuth(["INSTITUTE_ADMIN", "STAFF"], {
    requireActiveSubscription: true,
  });
  if (errorResponse) return errorResponse;
  if (!instituteId) return jsonError("Institute context required.", 403);

  try {
    const body = await request.json();
    const parsed = checkOutSchema.parse(body);
    const record = await checkOutStudent(instituteId, parsed);
    return jsonOk({ record });
  } catch (err) {
    return handleRouteError(err);
  }
}
