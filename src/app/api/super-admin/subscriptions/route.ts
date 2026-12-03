import { NextRequest } from "next/server";
import { handleRouteError, jsonOk, requireApiAuth } from "@/lib/api-helpers";
import { upgradeSubscriptionSchema } from "@/lib/validators/domain";
import { upgradeInstituteSubscription } from "@/services/saas.service";

export async function POST(request: NextRequest) {
  const { session, errorResponse } = await requireApiAuth(["SUPER_ADMIN"], {
    requireInstitute: false,
  });
  if (errorResponse || !session) return errorResponse!;

  try {
    const body = await request.json();
    const parsed = upgradeSubscriptionSchema.parse(body);
    const subscription = await upgradeInstituteSubscription(parsed, session.user.id);
    return jsonOk({ subscription }, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
