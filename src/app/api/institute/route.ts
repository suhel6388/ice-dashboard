import { NextRequest } from "next/server";
import {
  getActiveSubscription,
  handleRouteError,
  jsonError,
  jsonOk,
  requireApiAuth,
} from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { updateInstituteSchema } from "@/lib/validators/domain";
import { updateInstitute } from "@/services/saas.service";

export async function GET() {
  const { instituteId, errorResponse } = await requireApiAuth([
    "INSTITUTE_ADMIN",
    "STAFF",
  ]);
  if (errorResponse) return errorResponse;
  if (!instituteId) return jsonError("Institute context required.", 403);

  try {
    const [institute, subInfo, counts] = await Promise.all([
      prisma.institute.findUnique({ where: { id: instituteId } }),
      getActiveSubscription(instituteId),
      prisma.$transaction([
        prisma.registerStudent.count({ where: { instituteId } }),
        prisma.user.count({ where: { instituteId } }),
        prisma.addFee.count({ where: { instituteId } }),
      ]),
    ]);

    return jsonOk({
      institute,
      subscription: subInfo.subscription,
      subscriptionValid: subInfo.isValid,
      usage: {
        students: counts[0],
        staff: counts[1],
        receipts: counts[2],
      },
    });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function PATCH(request: NextRequest) {
  const { instituteId, errorResponse } = await requireApiAuth(["INSTITUTE_ADMIN"]);
  if (errorResponse) return errorResponse;
  if (!instituteId) return jsonError("Institute context required.", 403);

  try {
    const body = await request.json();
    const parsed = updateInstituteSchema.parse(body);
    // Institute admins cannot toggle suspension (`isActive`) on themselves
    const { isActive: _ignored, ...safeUpdates } = parsed;
    const institute = await updateInstitute(instituteId, safeUpdates);
    return jsonOk({ institute });
  } catch (err) {
    return handleRouteError(err);
  }
}
