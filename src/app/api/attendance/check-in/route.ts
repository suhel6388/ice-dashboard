import { NextRequest } from "next/server";
import { handleRouteError, jsonError, jsonOk, requireApiAuth } from "@/lib/api-helpers";
import { checkInSchema } from "@/lib/validators/domain";
import { checkInStudent } from "@/services/attendance.service";

export async function POST(request: NextRequest) {
  const { session, instituteId, errorResponse } = await requireApiAuth(
    ["INSTITUTE_ADMIN", "STAFF"],
    { requireActiveSubscription: true }
  );
  if (errorResponse || !session) return errorResponse!;
  if (!instituteId) return jsonError("Institute context required.", 403);

  try {
    const body = await request.json();
    const parsed = checkInSchema.parse(body);
    const record = await checkInStudent(instituteId, {
      ...parsed,
      markedById: session.user.id,
    });
    return jsonOk({ record }, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
