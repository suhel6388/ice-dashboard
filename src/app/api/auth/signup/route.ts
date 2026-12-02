import { headers } from "next/headers";
import { NextRequest } from "next/server";
import { z } from "zod";
import { handleRouteError, jsonError, jsonOk } from "@/lib/api-helpers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const signupSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().toLowerCase().email("Valid email address is required"),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = signupSchema.parse(body);

    const existing = await prisma.user.findUnique({
      where: { email: parsed.email },
      select: { id: true },
    });

    if (existing) {
      return jsonError("An account with this email already exists.", 409);
    }

    const result = await auth.api.signUpEmail({
      body: {
        name: parsed.name,
        email: parsed.email,
        password: parsed.password,
      },
      headers: await headers(),
    });

    if (!result?.user?.id) {
      return jsonError("Unable to create account.", 500);
    }

    return jsonOk(
      {
        user: {
          id: result.user.id,
          name: result.user.name,
          email: result.user.email,
          role: (result.user as { role?: string }).role ?? "user",
        },
      },
      201
    );
  } catch (err) {
    return handleRouteError(err);
  }
}
