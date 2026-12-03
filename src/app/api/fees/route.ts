import { NextRequest } from "next/server";
import { handleRouteError, jsonError, jsonOk, requireApiAuth } from "@/lib/api-helpers";
import { createFeeSchema } from "@/lib/validators/domain";
import { collectFee, generateNextReceiptNo, listFees } from "@/services/fee.service";

export async function GET(request: NextRequest) {
  const { instituteId, errorResponse } = await requireApiAuth(["INSTITUTE_ADMIN", "STAFF"]);
  if (errorResponse) return errorResponse;
  if (!instituteId) return jsonError("Institute context required.", 403);

  try {
    const sp = request.nextUrl.searchParams;
    if (sp.get("nextReceipt") === "true") {
      const nextReceiptNo = await generateNextReceiptNo(instituteId);
      return jsonOk({ nextReceiptNo: Number(nextReceiptNo) });
    }

    const data = await listFees(instituteId, {
      search: sp.get("search") ?? undefined,
      range: sp.get("range") ?? "all",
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
    const parsed = createFeeSchema.parse(body);
    const result = await collectFee(instituteId, parsed);
    return jsonOk(result, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
