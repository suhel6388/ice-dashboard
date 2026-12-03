import { hashPassword } from "better-auth/crypto";
import { auth } from "../src/lib/auth";
import { prisma } from "../src/lib/prisma";
import { createStudent } from "../src/services/student.service";
import { collectFee } from "../src/services/fee.service";

const DEFAULT_INSTITUTE_ID = "inst_ice_default";

async function ensureUser(params: {
  email: string;
  password: string;
  name: string;
  role: "SUPER_ADMIN" | "INSTITUTE_ADMIN" | "STAFF";
  instituteId: string | null;
}) {
  const existing = await prisma.user.findUnique({
    where: { email: params.email },
  });

  if (existing) {
    const hashedPassword = await hashPassword(params.password);
    await prisma.user.update({
      where: { id: existing.id },
      data: {
        role: params.role,
        instituteId: params.instituteId,
        emailVerified: true,
        name: params.name,
      },
    });
    await prisma.account.updateMany({
      where: { userId: existing.id, providerId: "credential" },
      data: { password: hashedPassword },
    });
    return existing;
  }

  const res = await auth.api.signUpEmail({
    body: {
      email: params.email,
      password: params.password,
      name: params.name,
    },
  });

  if (res?.user?.id) {
    return prisma.user.update({
      where: { id: res.user.id },
      data: {
        role: params.role,
        instituteId: params.instituteId,
        emailVerified: true,
      },
    });
  }

  return null;
}

async function ensureDefaultInstitute(superAdminId?: string) {
  const institute = await prisma.institute.upsert({
    where: { id: DEFAULT_INSTITUTE_ID },
    update: {},
    create: {
      id: DEFAULT_INSTITUTE_ID,
      name: "ICE Computer Institute",
      slug: "ice-computer-institute",
      email: "admin@iceinstitute.in",
      phone: "+91 6388939189",
      address: "Railway Crossing W. Bhopa Bazar, Chauri Chaura, Gorakhpur (U.P.) - 273201",
      studentPrefix: "ICE",
      receiptPrefix: "REC",
      isActive: true,
    },
  });

  const existingSub = await prisma.subscription.findFirst({
    where: { instituteId: institute.id },
  });

  if (!existingSub) {
    const startsAt = new Date();
    const endsAt = new Date(startsAt);
    endsAt.setDate(endsAt.getDate() + 365);

    await prisma.subscription.create({
      data: {
        instituteId: institute.id,
        planCode: "ANNUAL_12",
        status: "ACTIVE",
        startsAt,
        endsAt,
        priceInr: 8999,
        maxStudents: 2000,
        maxStaff: 25,
        notes: "Default annual tenant subscription",
        upgradedById: superAdminId ?? null,
      },
    });
  }

  return institute;
}

async function seedDomainData(instituteId: string, adminUserId?: string) {
  const studentCount = await prisma.registerStudent.count({
    where: { instituteId },
  });
  if (studentCount > 0) {
    console.log(`Skipping sample domain data (${studentCount} students already exist).`);
    return;
  }

  const today = new Date().toISOString().slice(0, 10);
  const year = new Date().getFullYear();

  const starterStudents = [
    {
      studentId: `ICE${year}1`,
      sName: "AARAV SHARMA",
      fName: "RAJESH SHARMA",
      mName: "SUNITA DEVI",
      dob: "2005-04-12",
      gender: "Male" as const,
      course: "ADCA",
      addFee: 500,
      admissionDate: today,
      courseFee: 12000,
      depositFee: 3000,
      mob: "9839001122",
      address: "Bhopa Bazar, Chauri Chaura, Gorakhpur",
      courseDuration: "12 Months",
      noOfInstallment: 6,
    },
    {
      studentId: `ICE${year}2`,
      sName: "PRIYA VERMA",
      fName: "MAHESH VERMA",
      mName: "GEETA VERMA",
      dob: "2006-08-19",
      gender: "Female" as const,
      course: "TALLY PRIME",
      addFee: 300,
      admissionDate: today,
      courseFee: 4500,
      depositFee: 1500,
      mob: "9839002233",
      address: "Ward 4, Chauri Chaura, Gorakhpur",
      courseDuration: "3 Months",
      noOfInstallment: 3,
    },
    {
      studentId: `ICE${year}3`,
      sName: "FAIZAN KHAN",
      fName: "IRFAN KHAN",
      mName: "NASREEN BEGUM",
      dob: "2004-11-03",
      gender: "Male" as const,
      course: "O LEVEL",
      addFee: 500,
      admissionDate: today,
      courseFee: 16000,
      depositFee: 4000,
      mob: "9839003344",
      address: "Mundera Bazar, Gorakhpur",
      courseDuration: "12 Months",
      noOfInstallment: 4,
    },
    {
      studentId: `ICE${year}4`,
      sName: "ANJALI GUPTA",
      fName: "SURESH GUPTA",
      mName: "MEENA GUPTA",
      dob: "2006-01-25",
      gender: "Female" as const,
      course: "DCA",
      addFee: 300,
      admissionDate: today,
      courseFee: 6000,
      depositFee: 2000,
      mob: "9839004455",
      address: "Sardarnagar, Gorakhpur",
      courseDuration: "6 Months",
      noOfInstallment: 4,
    },
  ];

  for (const s of starterStudents) {
    await createStudent(instituteId, s);
  }

  await collectFee(instituteId, {
    studentId: `ICE${year}1`,
    date: today,
    feeAmt: 2000,
    paymentMode: "UPI",
    submitBy: "AARAV SHARMA",
  });
  await collectFee(instituteId, {
    studentId: `ICE${year}2`,
    date: today,
    feeAmt: 1500,
    paymentMode: "Cash",
    submitBy: "PRIYA VERMA",
  });

  await prisma.addExpense.createMany({
    data: [
      {
        instituteId,
        title: "Printer Paper & Toner Refill",
        category: "Stationary",
        amount: 1450,
        date: new Date(`${today}T00:00:00.000Z`),
        paymentMode: "Cash",
        description: "A4 paper reams and receipt printer toner",
      },
      {
        instituteId,
        title: "Lab UPS Battery Service",
        category: "Maintenance",
        amount: 2200,
        date: new Date(`${today}T00:00:00.000Z`),
        paymentMode: "UPI",
        description: "Routine backup maintenance for computer lab 1",
      },
      {
        instituteId,
        title: "Electricity Bill",
        category: "Electricity",
        amount: 3800,
        date: new Date(`${today}T00:00:00.000Z`),
        paymentMode: "Bank",
        description: "Monthly campus power bill",
      },
    ],
  });

  const attendanceDate = new Date(`${today}T00:00:00.000Z`);
  const now = new Date();
  const twoHoursAgo = new Date(now.getTime() - 125 * 60000);
  const fiveMinAgo = new Date(now.getTime() - 5 * 60000);
  const ninetyMinAgo = new Date(now.getTime() - 90 * 60000);

  await prisma.studentAttendance.createMany({
    data: [
      {
        instituteId,
        studentId: `ICE${year}1`,
        attendanceDate,
        checkInAt: twoHoursAgo,
        checkOutAt: fiveMinAgo,
        durationMinutes: 120,
        status: "PRESENT",
        batch: "Morning (07:30 - 10:30)",
        notes: "System 04",
        markedById: adminUserId ?? null,
      },
      {
        instituteId,
        studentId: `ICE${year}2`,
        attendanceDate,
        checkInAt: ninetyMinAgo,
        checkOutAt: null,
        durationMinutes: null,
        status: "PRESENT",
        batch: "Forenoon (10:30 - 13:30)",
        notes: "System 09",
        markedById: adminUserId ?? null,
      },
      {
        instituteId,
        studentId: `ICE${year}3`,
        attendanceDate,
        checkInAt: twoHoursAgo,
        checkOutAt: fiveMinAgo,
        durationMinutes: 120,
        status: "LATE",
        batch: "Morning (07:30 - 10:30)",
        notes: "Python lab",
        markedById: adminUserId ?? null,
      },
    ],
  });

  console.log("Seeded starter tenant data.");
}

async function main() {
  const superAdminEmail = process.env.SEED_ADMIN_EMAIL ?? "suhelali72786@gmail.com";
  const superAdminPassword = process.env.SEED_ADMIN_PASSWORD ?? "SUhelali@72786";
  const instAdminEmail = process.env.SEED_INST_ADMIN_EMAIL ?? "admin@iceinstitute.in";
  const instAdminPassword = process.env.SEED_INST_ADMIN_PASSWORD ?? "Admin@12345";
  const staffEmail = process.env.SEED_STAFF_EMAIL ?? "staff@iceinstitute.in";
  const staffPassword = process.env.SEED_STAFF_PASSWORD ?? "Staff@12345";

  const superAdmin = await ensureUser({
    email: superAdminEmail,
    password: superAdminPassword,
    name: "Platform Super Admin",
    role: "SUPER_ADMIN",
    instituteId: null,
  });

  const institute = await ensureDefaultInstitute(superAdmin?.id);

  const instAdmin = await ensureUser({
    email: instAdminEmail,
    password: instAdminPassword,
    name: "ICE Institute Admin",
    role: "INSTITUTE_ADMIN",
    instituteId: institute.id,
  });

  await ensureUser({
    email: staffEmail,
    password: staffPassword,
    name: "Front Desk Staff",
    role: "STAFF",
    instituteId: institute.id,
  });

  await seedDomainData(institute.id, instAdmin?.id ?? superAdmin?.id);
  console.log("Seeded Institute Manager Super Admin, Institute Admin, and Staff accounts.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
