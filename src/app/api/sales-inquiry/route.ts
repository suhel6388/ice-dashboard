import { NextRequest } from "next/server";
import { z } from "zod";
import {
  getServerSession,
  handleRouteError,
  jsonOk,
  requireApiAuth,
} from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { contactSalesSchema } from "@/lib/validators/domain";
import {
  createSalesInquiry,
  listSalesInquiries,
  updateSalesInquiryStatus,
} from "@/services/saas.service";

const updateLeadStatusSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["NEW", "CONTACTED", "CONVERTED", "CLOSED"]),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = contactSalesSchema.parse(body);

    const session = await getServerSession();
    let instituteId: string | null = null;
    if (session?.user?.id) {
      const dbUser = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { instituteId: true },
      });
      instituteId = dbUser?.instituteId ?? null;
    }

    const lead = await createSalesInquiry(parsed, instituteId);
    return jsonOk({ lead }, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function GET() {
  const { errorResponse } = await requireApiAuth(["SUPER_ADMIN"], {
    requireInstitute: false,
  });
  if (errorResponse) return errorResponse;

  try {
    const leads = await listSalesInquiries();
    return jsonOk({ leads });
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
    const parsed = updateLeadStatusSchema.parse(body);
    const lead = await updateSalesInquiryStatus(parsed.id, parsed.status);
    return jsonOk({ lead });
  } catch (err) {
    return handleRouteError(err);
  }
}
