import { NextRequest } from "next/server";
import { handleRouteError, jsonOk, requireApiAuth } from "@/lib/api-helpers";
import { createInstituteSchema, updateInstituteSchema } from "@/lib/validators/domain";
import {
  createInstituteWithAdmin,
  listInstitutesWithStats,
  updateInstitute,
} from "@/services/saas.service";
import { z } from "zod";

const patchInstitutePayloadSchema = updateInstituteSchema.extend({
  instituteId: z.string().min(1),
});

export async function GET() {
  const { errorResponse } = await requireApiAuth(["SUPER_ADMIN"], {
    requireInstitute: false,
  });
  if (errorResponse) return errorResponse;

  try {
    const institutes = await listInstitutesWithStats();
    return jsonOk({ institutes });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: NextRequest) {
  const { session, errorResponse } = await requireApiAuth(["SUPER_ADMIN"], {
    requireInstitute: false,
  });
  if (errorResponse || !session) return errorResponse!;

  try {
    const body = await request.json();
    const parsed = createInstituteSchema.parse(body);
    const institute = await createInstituteWithAdmin(parsed, session.user.id);
    return jsonOk({ institute }, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function PATCH(request: NextRequest) {
  const { errorResponse } = await requireApiAuth(["SUPER_ADMIN"], {
    requireInstitute: false,
  });
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const { instituteId, ...updates } = patchInstitutePayloadSchema.parse(body);
    const institute = await updateInstitute(instituteId, updates);
    return jsonOk({ institute });
  } catch (err) {
    return handleRouteError(err);
  }
}
