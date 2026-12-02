import { NextRequest } from "next/server";
import { z } from "zod";
import { handleRouteError, jsonError, jsonOk, requireApiAuth } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

const createUserSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  password: z.string().min(6).max(100),
  role: z.enum(["admin", "user"]).default("user"),
});

const updateRoleSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(["admin", "user"]),
});

export async function GET() {
  const { errorResponse } = await requireApiAuth(["admin"]);
  if (errorResponse) return errorResponse;

  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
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
  const { errorResponse } = await requireApiAuth(["admin"]);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = createUserSchema.parse(body);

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
      data: { role: parsed.role, emailVerified: true },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });

    return jsonOk({ user: updated }, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function PATCH(request: NextRequest) {
  const { session, errorResponse } = await requireApiAuth(["admin"]);
  if (errorResponse || !session) return errorResponse!;

  try {
    const body = await request.json();
    const parsed = updateRoleSchema.parse(body);

    if (parsed.userId === session.user.id && parsed.role !== "admin") {
      return jsonError("You cannot remove your own admin role.", 400);
    }

    const user = await prisma.user.update({
      where: { id: parsed.userId },
      data: { role: parsed.role },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });
    return jsonOk({ user });
  } catch (err) {
    return handleRouteError(err);
  }
}
