import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { getPlanMeta } from "@/lib/plans";
import type { z } from "zod";
import type {
  contactSalesSchema,
  createInstituteSchema,
  updateInstituteSchema,
  upgradeSubscriptionSchema,
} from "@/lib/validators/domain";

export type CreateInstituteInput = z.infer<typeof createInstituteSchema>;
export type UpdateInstituteInput = z.infer<typeof updateInstituteSchema>;
export type UpgradeSubscriptionInput = z.infer<typeof upgradeSubscriptionSchema>;
export type ContactSalesInput = z.infer<typeof contactSalesSchema>;

export async function listInstitutesWithStats() {
  const institutes = await prisma.institute.findMany({
    include: {
      subscriptions: {
        orderBy: [{ endsAt: "desc" }],
        take: 1,
      },
      _count: {
        select: {
          students: true,
          users: true,
          fees: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const now = new Date();
  return institutes.map((inst) => {
    const latestSub = inst.subscriptions[0] ?? null;
    const isActiveSub =
      latestSub !== null &&
      (latestSub.status === "ACTIVE" || latestSub.status === "TRIAL") &&
      latestSub.endsAt > now;

    return {
      ...inst,
      currentSubscription: latestSub,
      subscriptionValid: isActiveSub,
    };
  });
}

export async function createInstituteWithAdmin(
  input: CreateInstituteInput,
  superAdminId: string
) {
  const existingSlug = await prisma.institute.findUnique({
    where: { slug: input.slug },
    select: { id: true },
  });
  if (existingSlug) {
    const err = new Error(`Slug "${input.slug}" is already taken.`);
    (err as Error & { status?: number }).status = 409;
    throw err;
  }

  if (input.adminEmail) {
    const existingAdmin = await prisma.user.findUnique({
      where: { email: input.adminEmail },
      select: { id: true },
    });
    if (existingAdmin) {
      const err = new Error(`User email "${input.adminEmail}" is already registered.`);
      (err as Error & { status?: number }).status = 409;
      throw err;
    }
  }

  const plan = getPlanMeta(input.planCode);
  const startsAt = new Date();
  const endsAt = new Date(startsAt);
  const durationDays =
    input.durationDays ?? (plan.durationMonths ? plan.durationMonths * 30 : 30);
  endsAt.setDate(endsAt.getDate() + durationDays);

  const institute = await prisma.$transaction(async (tx) => {
    const created = await tx.institute.create({
      data: {
        name: input.name,
        slug: input.slug,
        email: input.email || null,
        phone: input.phone,
        address: input.address,
        studentPrefix: input.studentPrefix.toUpperCase(),
        receiptPrefix: input.receiptPrefix.toUpperCase(),
        isActive: true,
      },
    });

    await tx.subscription.create({
      data: {
        instituteId: created.id,
        planCode: input.planCode,
        status: "ACTIVE",
        startsAt,
        endsAt,
        priceInr: plan.priceInr ?? 0,
        maxStudents: plan.maxStudents,
        maxStaff: plan.maxStaff,
        notes: "Initial institute subscription",
        upgradedById: superAdminId,
      },
    });

    return created;
  });

  if (input.adminEmail && input.adminPassword && input.adminName) {
    const res = await auth.api.signUpEmail({
      body: {
        email: input.adminEmail,
        password: input.adminPassword,
        name: input.adminName,
      },
    });
    if (res?.user?.id) {
      await prisma.user.update({
        where: { id: res.user.id },
        data: {
          role: "INSTITUTE_ADMIN",
          instituteId: institute.id,
          emailVerified: true,
        },
      });
    }
  }

  return institute;
}

export async function updateInstitute(instituteId: string, input: UpdateInstituteInput) {
  return prisma.institute.update({
    where: { id: instituteId },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.email !== undefined ? { email: input.email || null } : {}),
      ...(input.phone !== undefined ? { phone: input.phone } : {}),
      ...(input.address !== undefined ? { address: input.address } : {}),
      ...(input.studentPrefix !== undefined
        ? { studentPrefix: input.studentPrefix.toUpperCase() }
        : {}),
      ...(input.receiptPrefix !== undefined
        ? { receiptPrefix: input.receiptPrefix.toUpperCase() }
        : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    },
  });
}

export async function upgradeInstituteSubscription(
  input: UpgradeSubscriptionInput,
  superAdminId: string
) {
  const institute = await prisma.institute.findUnique({
    where: { id: input.instituteId },
  });
  if (!institute) {
    const err = new Error("Institute not found.");
    (err as Error & { status?: number }).status = 404;
    throw err;
  }

  const plan = getPlanMeta(input.planCode);
  const startsAt = new Date();
  const endsAt = new Date(startsAt);
  const durationDays =
    input.durationDays ?? (plan.durationMonths ? plan.durationMonths * 30 : 365);
  endsAt.setDate(endsAt.getDate() + durationDays);

  return prisma.$transaction(async (tx) => {
    await tx.subscription.updateMany({
      where: {
        instituteId: input.instituteId,
        status: { in: ["ACTIVE", "TRIAL"] },
      },
      data: { status: "EXPIRED" },
    });

    return tx.subscription.create({
      data: {
        instituteId: input.instituteId,
        planCode: input.planCode,
        status: input.status,
        startsAt,
        endsAt,
        priceInr: input.priceInr ?? plan.priceInr ?? 0,
        maxStudents:
          input.maxStudents !== undefined ? input.maxStudents : plan.maxStudents,
        maxStaff: input.maxStaff !== undefined ? input.maxStaff : plan.maxStaff,
        notes: input.notes ?? `Upgraded to ${plan.name}`,
        upgradedById: superAdminId,
      },
    });
  });
}

export async function createSalesInquiry(
  input: ContactSalesInput,
  instituteId?: string | null
) {
  return prisma.contactSalesLead.create({
    data: {
      instituteName: input.instituteName,
      contactName: input.contactName,
      email: input.email,
      phone: input.phone,
      expectedStudents: input.expectedStudents ?? null,
      branchesCount: input.branchesCount,
      message: input.message,
      instituteId: instituteId ?? null,
    },
  });
}

export async function listSalesInquiries() {
  return prisma.contactSalesLead.findMany({
    include: {
      institute: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function updateSalesInquiryStatus(
  id: string,
  status: "NEW" | "CONTACTED" | "CONVERTED" | "CLOSED"
) {
  return prisma.contactSalesLead.update({
    where: { id },
    data: { status },
  });
}
