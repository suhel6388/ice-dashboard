import { z } from "zod";

export const createStudentSchema = z.object({
  studentId: z.string().trim().min(4).max(32).optional(),
  sName: z.string().trim().min(2, "Student name is required").max(80),
  fName: z.string().trim().min(2, "Father name is required").max(80),
  mName: z.string().trim().min(2, "Mother name is required").max(80),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Valid DOB (YYYY-MM-DD) required"),
  gender: z.enum(["Male", "Female", "Other"]),
  course: z.string().trim().min(1, "Course is required").max(40),
  addFee: z.coerce.number().min(0, "Admission fee cannot be negative"),
  admissionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Valid admission date required"),
  courseFee: z.coerce.number().min(0, "Course fee cannot be negative"),
  depositFee: z.coerce.number().min(0, "Deposit fee cannot be negative"),
  mob: z.string().trim().min(10, "Valid mobile number required").max(15),
  address: z.string().trim().min(3, "Address is required").max(200),
  courseDuration: z.string().trim().min(1, "Course duration is required").max(40),
  noOfInstallment: z.coerce.number().int().min(0).max(36).default(0),
});

export const updateStudentSchema = createStudentSchema
  .omit({ studentId: true, noOfInstallment: true })
  .partial();

// receiptNo is auto-generated serially on the server per institute
export const createFeeSchema = z.object({
  studentId: z.string().trim().min(1, "Student ID is required"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Valid date required"),
  feeAmt: z.coerce.number().positive("Fee amount must be greater than zero"),
  submitBy: z.string().trim().max(60).optional(),
  paymentMode: z.enum(["Cash", "UPI", "Bank"]).default("Cash"),
});

export const createExpenseSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(80),
  category: z.string().trim().min(2, "Category is required").max(60),
  amount: z.coerce.number().positive("Amount must be greater than zero"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Valid date required"),
  paymentMode: z.enum(["Cash", "UPI", "Bank"]),
  description: z.string().trim().max(200).default(""),
});

export const checkInSchema = z.object({
  studentId: z.string().trim().min(1, "Student ID is required"),
  batch: z.string().trim().max(40).optional(),
  status: z.enum(["PRESENT", "LATE", "HALF_DAY"]).optional(),
  notes: z.string().trim().max(200).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export const checkOutSchema = z.object({
  studentId: z.string().trim().min(1, "Student ID is required"),
  notes: z.string().trim().max(200).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export const updateAttendanceSchema = z.object({
  status: z.enum(["PRESENT", "LATE", "HALF_DAY", "ABSENT"]).optional(),
  checkInAt: z.string().datetime().optional(),
  checkOutAt: z.string().datetime().nullable().optional(),
  batch: z.string().trim().max(40).nullable().optional(),
  notes: z.string().trim().max(200).nullable().optional(),
});

export const createInstituteSchema = z.object({
  name: z.string().trim().min(2, "Institute name is required").max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, or hyphens"),
  email: z.string().trim().email().optional().or(z.literal("")),
  phone: z.string().trim().min(8, "Phone is required").max(25),
  address: z.string().trim().min(4, "Address is required").max(240),
  studentPrefix: z.string().trim().min(2).max(10).default("ICE"),
  receiptPrefix: z.string().trim().min(2).max(10).default("REC"),
  planCode: z
    .enum(["MONTHLY_1", "QUARTERLY_3", "HALF_YEARLY_6", "ANNUAL_12", "CUSTOM"])
    .default("MONTHLY_1"),
  durationDays: z.coerce.number().int().min(1).max(1825).optional(),
  adminName: z.string().trim().min(2).max(80).optional(),
  adminEmail: z.string().trim().email().optional(),
  adminPassword: z.string().min(6).max(100).optional(),
});

export const updateInstituteSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  email: z.string().trim().email().optional().or(z.literal("")),
  phone: z.string().trim().min(8).max(25).optional(),
  address: z.string().trim().min(4).max(240).optional(),
  studentPrefix: z.string().trim().min(2).max(10).optional(),
  receiptPrefix: z.string().trim().min(2).max(10).optional(),
  isActive: z.boolean().optional(),
});

export const upgradeSubscriptionSchema = z.object({
  instituteId: z.string().min(1, "Institute ID is required"),
  planCode: z.enum(["MONTHLY_1", "QUARTERLY_3", "HALF_YEARLY_6", "ANNUAL_12", "CUSTOM"]),
  status: z.enum(["TRIAL", "ACTIVE", "EXPIRED", "SUSPENDED"]).default("ACTIVE"),
  durationDays: z.coerce.number().int().min(1).max(1825).optional(),
  priceInr: z.coerce.number().int().min(0).optional(),
  maxStudents: z.coerce.number().int().min(1).nullable().optional(),
  maxStaff: z.coerce.number().int().min(1).nullable().optional(),
  notes: z.string().trim().max(240).optional(),
});

export const contactSalesSchema = z.object({
  instituteName: z.string().trim().min(2, "Institute name is required").max(120),
  contactName: z.string().trim().min(2, "Your name is required").max(80),
  email: z.string().trim().email("Valid email is required"),
  phone: z.string().trim().min(8, "Valid phone number is required").max(25),
  expectedStudents: z.coerce.number().int().min(1).max(100000).optional(),
  branchesCount: z.coerce.number().int().min(1).max(500).default(1),
  message: z.string().trim().min(5, "Tell us briefly what your institute needs").max(500),
});
