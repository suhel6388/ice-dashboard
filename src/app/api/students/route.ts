import { NextRequest } from "next/server";
import { handleRouteError, jsonOk, requireApiAuth } from "@/lib/api-helpers";
import { createStudentSchema } from "@/lib/validators/domain";
import {
  createStudent,
  generateNextStudentId,
  listStudents,
} from "@/services/student.service";

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireApiAuth(["admin", "user"]);
  if (errorResponse) return errorResponse;

  try {
    const sp = request.nextUrl.searchParams;
    if (sp.get("nextId") === "true") {
      const nextId = await generateNextStudentId();
      return jsonOk({ nextId });
    }

    const data = await listStudents({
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
  const { errorResponse } = await requireApiAuth(["admin", "user"]);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = createStudentSchema.parse(body);
    const created = await createStudent(parsed);
    return jsonOk(created, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
