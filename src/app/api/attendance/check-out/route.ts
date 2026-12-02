import { NextRequest } from "next/server";
import { handleRouteError, jsonOk, requireApiAuth } from "@/lib/api-helpers";
import { checkOutSchema } from "@/lib/validators/domain";
import { checkOutStudent } from "@/services/attendance.service";

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireApiAuth(["admin", "user"]);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = checkOutSchema.parse(body);
    const record = await checkOutStudent(parsed);
    return jsonOk({ record });
  } catch (err) {
    return handleRouteError(err);
  }
}
