import { prisma } from "@/lib/prisma";
import { getActiveSubscription } from "@/lib/api-helpers";
import type { Prisma } from "@/generated/prisma/client";
import type { z } from "zod";
import type { createStudentSchema, updateStudentSchema } from "@/lib/validators/domain";

export type CreateStudentInput = z.infer<typeof createStudentSchema>;
export type UpdateStudentInput = z.infer<typeof updateStudentSchema>;

export async function generateNextStudentId(
  instituteId: string,
  tx: Prisma.TransactionClient | typeof prisma = prisma
): Promise<string> {
  const institute = await tx.institute.findUnique({
    where: { id: instituteId },
    select: { studentPrefix: true },
  });
  const basePrefix = (institute?.studentPrefix || "ICE").toUpperCase();
  const year = new Date().getFullYear();
  const prefix = `${basePrefix}${year}`;

  const existing = await tx.registerStudent.findMany({
    where: { instituteId, studentId: { startsWith: prefix } },
    select: { studentId: true },
  });

  const usedNumbers = new Set(
    existing
      .map((row) => Number(row.studentId.slice(prefix.length)))
      .filter((n) => Number.isInteger(n) && n > 0)
  );

  let next = 1;
  while (usedNumbers.has(next)) {
    next++;
  }
  return `${prefix}${next}`;
}

export async function listStudents(
  instituteId: string,
  params: {
    search?: string;
    course?: string;
    page?: number;
    pageSize?: number;
  }
) {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, params.pageSize ?? 12));
  const search = params.search?.trim();
  const course = params.course?.trim();

  const where: Prisma.RegisterStudentWhereInput = {
    instituteId,
    ...(course && course !== "All Courses" ? { course } : {}),
    ...(search
      ? {
          OR: [
            { sName: { contains: search, mode: "insensitive" } },
            { fName: { contains: search, mode: "insensitive" } },
            { studentId: { contains: search, mode: "insensitive" } },
            { mob: { contains: search, mode: "insensitive" } },
            { course: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [total, rows] = await Promise.all([
    prisma.registerStudent.count({ where }),
    prisma.registerStudent.findMany({
      where,
      orderBy: [{ srNo: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    students: rows.map((s) => ({
      ...s,
      dueFee: Math.max(0, Number(s.courseFee) - Number(s.depositFee)),
    })),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getStudentById(instituteId: string, studentId: string) {
  const student = await prisma.registerStudent.findUnique({
    where: {
      instituteId_studentId: { instituteId, studentId },
    },
    include: {
      installments: { orderBy: { installmentNo: "asc" } },
      fees: { orderBy: { date: "desc" } },
      attendances: { orderBy: { checkInAt: "desc" }, take: 30 },
    },
  });

  if (!student) return null;

  return {
    ...student,
    dueFee: Math.max(0, Number(student.courseFee) - Number(student.depositFee)),
  };
}

export async function createStudent(instituteId: string, input: CreateStudentInput) {
  const { subscription } = await getActiveSubscription(instituteId);
  if (subscription?.maxStudents) {
    const count = await prisma.registerStudent.count({ where: { instituteId } });
    if (count >= subscription.maxStudents) {
      const err = new Error(
        `Student limit (${subscription.maxStudents}) reached for your current plan. Please upgrade your subscription.`
      );
      (err as Error & { status?: number }).status = 403;
      throw err;
    }
  }

  return prisma.$transaction(async (tx) => {
    const studentId =
      input.studentId?.trim().toUpperCase() ||
      (await generateNextStudentId(instituteId, tx));

    const duplicate = await tx.registerStudent.findUnique({
      where: { instituteId_studentId: { instituteId, studentId } },
      select: { id: true },
    });
    if (duplicate) {
      const err = new Error(`Student ID ${studentId} already exists in this institute.`);
      (err as Error & { status?: number }).status = 409;
      throw err;
    }

    const admissionDate = new Date(`${input.admissionDate}T00:00:00.000Z`);
    const dob = new Date(`${input.dob}T00:00:00.000Z`);

    const student = await tx.registerStudent.create({
      data: {
        instituteId,
        studentId,
        sName: input.sName.toUpperCase(),
        fName: input.fName.toUpperCase(),
        mName: input.mName.toUpperCase(),
        dob,
        gender: input.gender,
        course: input.course.toUpperCase(),
        addFee: input.addFee,
        admissionDate,
        courseFee: input.courseFee,
        depositFee: input.depositFee,
        mob: input.mob,
        address: input.address,
        courseDuration: input.courseDuration,
        noOfInstallment: BigInt(input.noOfInstallment),
      },
    });

    const installmentCount = input.noOfInstallment;
    const createdInstallments = [];

    if (installmentCount > 0 && input.courseFee > 0) {
      const baseAmount = Math.round(input.courseFee / installmentCount);
      let remainingDeposit = Number(input.depositFee);

      for (let i = 1; i <= installmentCount; i++) {
        const dueDate = new Date(admissionDate);
        dueDate.setUTCMonth(dueDate.getUTCMonth() + (i - 1));

        const instAmount =
          i === installmentCount
            ? Math.max(0, input.courseFee - baseAmount * (installmentCount - 1))
            : baseAmount;

        const appliedPayment = Math.min(Math.max(0, remainingDeposit), instAmount);
        remainingDeposit -= appliedPayment;

        const row = await tx.installment.create({
          data: {
            instituteId,
            studentId,
            sName: student.sName,
            installmentNo: BigInt(i),
            dueDate,
            amount: instAmount,
            paidAmount: appliedPayment,
            paidDate: appliedPayment > 0 ? admissionDate : null,
          },
        });
        createdInstallments.push(row);
      }
    }

    const institute = await tx.institute.findUnique({
      where: { id: instituteId },
      select: { name: true, phone: true, address: true },
    });

    return {
      student: {
        ...student,
        dueFee: Math.max(0, Number(student.courseFee) - Number(student.depositFee)),
      },
      installments: createdInstallments,
      institute,
    };
  });
}

export async function updateStudent(
  instituteId: string,
  studentId: string,
  input: UpdateStudentInput
) {
  const existing = await prisma.registerStudent.findUnique({
    where: { instituteId_studentId: { instituteId, studentId } },
  });
  if (!existing) {
    const err = new Error("Student not found.");
    (err as Error & { status?: number }).status = 404;
    throw err;
  }

  const updated = await prisma.registerStudent.update({
    where: { instituteId_studentId: { instituteId, studentId } },
    data: {
      ...(input.sName !== undefined ? { sName: input.sName.toUpperCase() } : {}),
      ...(input.fName !== undefined ? { fName: input.fName.toUpperCase() } : {}),
      ...(input.mName !== undefined ? { mName: input.mName.toUpperCase() } : {}),
      ...(input.dob !== undefined ? { dob: new Date(`${input.dob}T00:00:00.000Z`) } : {}),
      ...(input.gender !== undefined ? { gender: input.gender } : {}),
      ...(input.course !== undefined ? { course: input.course.toUpperCase() } : {}),
      ...(input.addFee !== undefined ? { addFee: input.addFee } : {}),
      ...(input.admissionDate !== undefined
        ? { admissionDate: new Date(`${input.admissionDate}T00:00:00.000Z`) }
        : {}),
      ...(input.courseFee !== undefined ? { courseFee: input.courseFee } : {}),
      ...(input.depositFee !== undefined ? { depositFee: input.depositFee } : {}),
      ...(input.mob !== undefined ? { mob: input.mob } : {}),
      ...(input.address !== undefined ? { address: input.address } : {}),
      ...(input.courseDuration !== undefined ? { courseDuration: input.courseDuration } : {}),
    },
  });

  return {
    ...updated,
    dueFee: Math.max(0, Number(updated.courseFee) - Number(updated.depositFee)),
  };
}

export async function deleteStudent(instituteId: string, studentId: string) {
  const existing = await prisma.registerStudent.findUnique({
    where: { instituteId_studentId: { instituteId, studentId } },
  });
  if (!existing) {
    const err = new Error("Student not found.");
    (err as Error & { status?: number }).status = 404;
    throw err;
  }

  await prisma.registerStudent.delete({
    where: { instituteId_studentId: { instituteId, studentId } },
  });
  return { deleted: true, studentId };
}
