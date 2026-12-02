import { NextRequest } from "next/server";
import { handleRouteError, jsonOk, requireApiAuth } from "@/lib/api-helpers";
import { createFeeSchema } from "@/lib/validators/domain";
import { collectFee, generateNextReceiptNo, listFees } from "@/services/fee.service";

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireApiAuth(["admin", "user"]);
  if (errorResponse) return errorResponse;

  try {
    const sp = request.nextUrl.searchParams;
    if (sp.get("nextReceipt") === "true") {
      const nextReceiptNo = await generateNextReceiptNo();
      return jsonOk({ nextReceiptNo: Number(nextReceiptNo) });
    }

    const data = await listFees({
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
  const { errorResponse } = await requireApiAuth(["admin", "user"]);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = createFeeSchema.parse(body);
    const result = await collectFee(parsed);
    return jsonOk(result, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
