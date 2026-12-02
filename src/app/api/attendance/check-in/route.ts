import { NextRequest } from "next/server";
import { handleRouteError, jsonOk, requireApiAuth } from "@/lib/api-helpers";
import { checkInSchema } from "@/lib/validators/domain";
import { checkInStudent } from "@/services/attendance.service";

export async function POST(request: NextRequest) {
  const { session, errorResponse } = await requireApiAuth(["admin", "user"]);
  if (errorResponse || !session) return errorResponse!;

  try {
    const body = await request.json();
    const parsed = checkInSchema.parse(body);
    const record = await checkInStudent({
      ...parsed,
      markedById: session.user.id,
    });
    return jsonOk({ record }, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
