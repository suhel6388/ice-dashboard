import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth, type AppRole } from "@/lib/auth";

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

export async function requireApiAuth(allowedRoles?: AppRole[]) {
  const session = await getServerSession();
  if (!session?.user) {
    return {
      session: null,
      errorResponse: jsonError("Authentication required.", 401),
    };
  }

  const role = ((session.user as { role?: string }).role ?? "user") as AppRole;
  if (allowedRoles && !allowedRoles.includes(role)) {
    return {
      session: null,
      errorResponse: jsonError("You do not have permission for this action.", 403),
    };
  }

  return { session, role, errorResponse: null };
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
