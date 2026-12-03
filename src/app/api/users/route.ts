import { NextRequest } from "next/server";
import { z } from "zod";
import {
  getActiveSubscription,
  handleRouteError,
  jsonError,
  jsonOk,
  requireApiAuth,
} from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

const createUserSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(6).max(100),
  role: z.enum(["SUPER_ADMIN", "INSTITUTE_ADMIN", "STAFF"]).default("STAFF"),
  instituteId: z.string().trim().optional(),
});

const updateRoleSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(["SUPER_ADMIN", "INSTITUTE_ADMIN", "STAFF"]),
});

export async function GET(request: NextRequest) {
  const { role, instituteId, errorResponse } = await requireApiAuth(
    ["SUPER_ADMIN", "INSTITUTE_ADMIN"],
    { requireInstitute: false }
  );
  if (errorResponse || !role) return errorResponse!;

  try {
    const requestedInstituteId = request.nextUrl.searchParams.get("instituteId") ?? undefined;
    const targetInstituteId = role === "SUPER_ADMIN" ? requestedInstituteId : instituteId;

    if (role !== "SUPER_ADMIN" && !targetInstituteId) {
      return jsonError("Institute context missing.", 403);
    }

    const users = await prisma.user.findMany({
      where: targetInstituteId ? { instituteId: targetInstituteId } : undefined,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        instituteId: true,
        institute: { select: { id: true, name: true, slug: true } },
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return jsonOk({ users });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: NextRequest) {
  const { role, instituteId, errorResponse } = await requireApiAuth(
    ["SUPER_ADMIN", "INSTITUTE_ADMIN"],
    { requireInstitute: false }
  );
  if (errorResponse || !role) return errorResponse!;

  try {
    const body = await request.json();
    const parsed = createUserSchema.parse(body);

    const targetInstituteId =
      role === "SUPER_ADMIN" ? parsed.instituteId ?? null : instituteId;
    const targetRole = role === "SUPER_ADMIN" ? parsed.role : "STAFF";

    if (role !== "SUPER_ADMIN" && !targetInstituteId) {
      return jsonError("Institute context required.", 403);
    }

    if (targetRole !== "SUPER_ADMIN" && targetInstituteId) {
      const { subscription, isValid } = await getActiveSubscription(targetInstituteId);
      if (!isValid && role !== "SUPER_ADMIN") {
        return jsonError("Active subscription required to add staff.", 402);
      }
      if (subscription && subscription.maxStaff !== null) {
        const staffCount = await prisma.user.count({
          where: { instituteId: targetInstituteId },
        });
        if (staffCount >= subscription.maxStaff) {
          return jsonError(
            `Staff limit (${subscription.maxStaff}) reached for current plan. Upgrade subscription to add more team members.`,
            403
          );
        }
      }
    }

    const existing = await prisma.user.findUnique({
      where: { email: parsed.email },
      select: { id: true },
    });
    if (existing) {
      return jsonError("A user with this email already exists.", 409);
    }

    const res = await auth.api.signUpEmail({
      body: {
        email: parsed.email,
        password: parsed.password,
        name: parsed.name,
      },
    });

    if (!res?.user?.id) {
      return jsonError("Unable to create user.", 500);
    }

    const updated = await prisma.user.update({
      where: { id: res.user.id },
      data: {
        role: targetRole,
        instituteId: targetRole === "SUPER_ADMIN" ? null : targetInstituteId,
        emailVerified: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        instituteId: true,
        createdAt: true,
      },
    });

    return jsonOk({ user: updated }, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function PATCH(request: NextRequest) {
  const { session, role, instituteId, errorResponse } = await requireApiAuth(
    ["SUPER_ADMIN", "INSTITUTE_ADMIN"],
    { requireInstitute: false }
  );
  if (errorResponse || !session || !role) return errorResponse!;

  try {
    const body = await request.json();
    const parsed = updateRoleSchema.parse(body);

    const targetUser = await prisma.user.findUnique({
      where: { id: parsed.userId },
      select: { id: true, instituteId: true, role: true },
    });
    if (!targetUser) {
      return jsonError("User not found.", 404);
    }

    if (role !== "SUPER_ADMIN") {
      if (!instituteId || targetUser.instituteId !== instituteId) {
        return jsonError("You can only manage users within your own institute.", 403);
      }
      if (parsed.role === "SUPER_ADMIN") {
        return jsonError("Cannot assign SUPER_ADMIN role.", 403);
      }
    }

    if (parsed.userId === session.user.id && parsed.role !== role) {
      return jsonError("You cannot demote your own role.", 400);
    }

    const user = await prisma.user.update({
      where: { id: parsed.userId },
      data: { role: parsed.role },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        instituteId: true,
        createdAt: true,
      },
    });
    return jsonOk({ user });
  } catch (err) {
    return handleRouteError(err);
  }
}
