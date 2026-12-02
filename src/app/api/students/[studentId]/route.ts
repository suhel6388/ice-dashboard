import { NextRequest } from "next/server";
import { handleRouteError, jsonError, jsonOk, requireApiAuth } from "@/lib/api-helpers";
import { updateStudentSchema } from "@/lib/validators/domain";
import {
  deleteStudent,
  getStudentById,
  updateStudent,
} from "@/services/student.service";

type RouteContext = { params: Promise<{ studentId: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  const { errorResponse } = await requireApiAuth(["admin", "user"]);
  if (errorResponse) return errorResponse;

  try {
    const { studentId } = await context.params;
    const student = await getStudentById(studentId);
    if (!student) {
      return jsonError("Student not found.", 404);
    }
    return jsonOk({ student });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { errorResponse } = await requireApiAuth(["admin", "user"]);
  if (errorResponse) return errorResponse;

  try {
    const { studentId } = await context.params;
    const body = await request.json();
    const parsed = updateStudentSchema.parse(body);
    const student = await updateStudent(studentId, parsed);
    return jsonOk({ student });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const { errorResponse } = await requireApiAuth(["admin"]);
  if (errorResponse) return errorResponse;

  try {
    const { studentId } = await context.params;
    const result = await deleteStudent(studentId);
    return jsonOk(result);
  } catch (err) {
    return handleRouteError(err);
  }
}
