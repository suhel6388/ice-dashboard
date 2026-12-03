import { NextRequest } from "next/server";
import { jsonError } from "@/lib/api-helpers";

export async function POST(_request: NextRequest) {
  return jsonError(
    "Open self-signup is disabled in multi-tenant mode. Ask your Institute Admin to create a staff login, or contact sales to onboard your institute.",
    403
  );
}
