import { NextRequest } from "next/server";
import { handleRouteError, jsonError, jsonOk, requireApiAuth } from "@/lib/api-helpers";
import { createStudentSchema } from "@/lib/validators/domain";
import {
  createStudent,
  generateNextStudentId,
  listStudents,
} from "@/services/student.service";

export async function GET(request: NextRequest) {
  const { instituteId, errorResponse } = await requireApiAuth(["INSTITUTE_ADMIN", "STAFF"]);
  if (errorResponse) return errorResponse;
  if (!instituteId) return jsonError("Institute context required.", 403);

  try {
    const sp = request.nextUrl.searchParams;
    if (sp.get("nextId") === "true") {
      const nextId = await generateNextStudentId(instituteId);
      return jsonOk({ nextId });
    }

    const data = await listStudents(instituteId, {
      search: sp.get("search") ?? undefined,
      course: sp.get("course") ?? undefined,
      page: Number(sp.get("page") ?? 1),
      pageSize: Number(sp.get("pageSize") ?? 12),
    });

    return jsonOk(data);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: NextRequest) {
  const { instituteId, errorResponse } = await requireApiAuth(["INSTITUTE_ADMIN", "STAFF"], {
    requireActiveSubscription: true,
  });
  if (errorResponse) return errorResponse;
  if (!instituteId) return jsonError("Institute context required.", 403);

  try {
    const body = await request.json();
    const parsed = createStudentSchema.parse(body);
    const created = await createStudent(instituteId, parsed);
    return jsonOk(created, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
