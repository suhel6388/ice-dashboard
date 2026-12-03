import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth, normalizeRole, type AppRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export function serializeJson<T>(data: T): T {
  return JSON.parse(
    JSON.stringify(data, (_key, value) => {
      if (typeof value === "bigint") {
        return Number(value);
      }
      return value;
    })
  ) as T;
}

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json(serializeJson(data), { status });
}

export function jsonError(message: string, status = 400, details?: unknown) {
  return NextResponse.json(
    { error: message, ...(details ? { details } : {}) },
    { status }
  );
}

export async function getServerSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

export async function getActiveSubscription(instituteId: string) {
  const now = new Date();
  const sub = await prisma.subscription.findFirst({
    where: {
      instituteId,
      status: { in: ["ACTIVE", "TRIAL"] },
    },
    orderBy: [{ endsAt: "desc" }],
  });

  if (!sub) return { subscription: null, isValid: false };
  if (sub.endsAt <= now) {
    return { subscription: sub, isValid: false };
  }
  return { subscription: sub, isValid: true };
}

export async function requireApiAuth(
  allowedRoles?: AppRole[],
  options: { requireInstitute?: boolean; requireActiveSubscription?: boolean } = {}
) {
  const session = await getServerSession();
  if (!session?.user) {
    return {
      session: null,
      role: null,
      instituteId: null,
      institute: null,
      errorResponse: jsonError("Authentication required.", 401),
    };
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      instituteId: true,
      institute: true,
    },
  });

  if (!dbUser) {
    return {
      session: null,
      role: null,
      instituteId: null,
      institute: null,
      errorResponse: jsonError("Account not found.", 401),
    };
  }

  const role = normalizeRole(dbUser.role);
  if (allowedRoles && !allowedRoles.includes(role)) {
    return {
      session: null,
      role: null,
      instituteId: null,
      institute: null,
      errorResponse: jsonError("You do not have permission for this action.", 403),
    };
  }

  const requireInstitute =
    options.requireInstitute ?? (role !== "SUPER_ADMIN");

  if (requireInstitute) {
    if (!dbUser.instituteId || !dbUser.institute) {
      return {
        session: null,
        role: null,
        instituteId: null,
        institute: null,
        errorResponse: jsonError(
          "Your account is not assigned to an institute yet.",
          403
        ),
      };
    }

    if (!dbUser.institute.isActive) {
      return {
        session: null,
        role: null,
        instituteId: null,
        institute: null,
        errorResponse: jsonError(
          "This institute account is suspended. Contact Institute Manager support.",
          403
        ),
      };
    }

    if (options.requireActiveSubscription) {
      const { isValid } = await getActiveSubscription(dbUser.instituteId);
      if (!isValid) {
        return {
          session: null,
          role: null,
          instituteId: null,
          institute: null,
          errorResponse: jsonError(
            "Institute subscription has expired. Please renew or upgrade your plan.",
            402
          ),
        };
      }
    }
  }

  return {
    session,
    userId: dbUser.id,
    role,
    instituteId: dbUser.instituteId,
    institute: dbUser.institute,
    errorResponse: null,
  };
}

export function handleRouteError(err: unknown) {
  if (err instanceof z.ZodError) {
    return jsonError("Validation failed.", 400, err.flatten().fieldErrors);
  }
  if (err instanceof Error) {
    const status =
      "status" in err && typeof (err as { status?: number }).status === "number"
        ? (err as { status: number }).status
        : 500;
    return jsonError(err.message, status);
  }
  return jsonError("Unexpected server error.", 500);
}
