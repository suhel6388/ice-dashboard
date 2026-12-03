-- CreateEnum
CREATE TYPE "PlanCode" AS ENUM ('MONTHLY_1', 'QUARTERLY_3', 'HALF_YEARLY_6', 'ANNUAL_12', 'CUSTOM');

-- CreateEnum
CREATE TYPE "SubscriptionStatus" AS ENUM ('TRIAL', 'ACTIVE', 'EXPIRED', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "SalesLeadStatus" AS ENUM ('NEW', 'CONTACTED', 'CONVERTED', 'CLOSED');

-- CreateTable
CREATE TABLE "institutes" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "slug" VARCHAR(80) NOT NULL,
    "email" VARCHAR(120),
    "phone" VARCHAR(25) NOT NULL,
    "address" VARCHAR(240) NOT NULL,
    "student_prefix" VARCHAR(10) NOT NULL DEFAULT 'ICE',
    "receipt_prefix" VARCHAR(10) NOT NULL DEFAULT 'REC',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "institutes_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "institutes_slug_key" ON "institutes"("slug");

-- CreateTable
CREATE TABLE "subscriptions" (
    "id" TEXT NOT NULL,
    "institute_id" TEXT NOT NULL,
    "plan_code" "PlanCode" NOT NULL,
    "status" "SubscriptionStatus" NOT NULL DEFAULT 'ACTIVE',
    "starts_at" TIMESTAMPTZ(6) NOT NULL,
    "ends_at" TIMESTAMPTZ(6) NOT NULL,
    "price_inr" INTEGER NOT NULL DEFAULT 0,
    "max_students" INTEGER,
    "max_staff" INTEGER,
    "notes" VARCHAR(240),
    "upgraded_by_id" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "subscriptions_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "subscriptions_institute_id_status_idx" ON "subscriptions"("institute_id", "status");
CREATE INDEX "subscriptions_ends_at_idx" ON "subscriptions"("ends_at");

-- CreateTable
CREATE TABLE "contact_sales_leads" (
    "id" TEXT NOT NULL,
    "institute_name" VARCHAR(120) NOT NULL,
    "contact_name" VARCHAR(80) NOT NULL,
    "email" VARCHAR(120) NOT NULL,
    "phone" VARCHAR(25) NOT NULL,
    "expected_students" INTEGER,
    "branches_count" INTEGER DEFAULT 1,
    "message" VARCHAR(500) NOT NULL,
    "status" "SalesLeadStatus" NOT NULL DEFAULT 'NEW',
    "institute_id" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "contact_sales_leads_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "contact_sales_leads_status_idx" ON "contact_sales_leads"("status");

-- Seed default tenant for existing rows
INSERT INTO "institutes" ("id", "name", "slug", "email", "phone", "address", "student_prefix", "receipt_prefix")
VALUES (
    'inst_ice_default',
    'ICE Computer Institute',
    'ice-computer-institute',
    'admin@iceinstitute.in',
    '+91 6388939189',
    'Railway Crossing W. Bhopa Bazar, Chauri Chaura, Gorakhpur (U.P.) - 273201',
    'ICE',
    'REC'
)
ON CONFLICT ("id") DO NOTHING;

-- Update user table
ALTER TABLE "user" ADD COLUMN "institute_id" TEXT;
ALTER TABLE "user" ALTER COLUMN "role" SET DEFAULT 'STAFF';
UPDATE "user" SET "role" = 'INSTITUTE_ADMIN', "institute_id" = 'inst_ice_default' WHERE "role" = 'admin';
UPDATE "user" SET "role" = 'STAFF', "institute_id" = 'inst_ice_default' WHERE "role" = 'user';
CREATE INDEX "user_institute_id_idx" ON "user"("institute_id");
CREATE INDEX "user_role_idx" ON "user"("role");

-- Drop old single-column foreign keys & indexes before restructuring PKs
ALTER TABLE "add_fee" DROP CONSTRAINT IF EXISTS "add_fee_student_id_fkey";
ALTER TABLE "installments" DROP CONSTRAINT IF EXISTS "installments_student_id_fkey";
ALTER TABLE "student_attendance" DROP CONSTRAINT IF EXISTS "student_attendance_student_id_fkey";
DROP INDEX IF EXISTS "add_fee_receipt_no_key";
DROP INDEX IF EXISTS "register_students_admision_date_idx";
DROP INDEX IF EXISTS "register_students_course_idx";
DROP INDEX IF EXISTS "add_fee_student_id_idx";
DROP INDEX IF EXISTS "add_fee_date_idx";
DROP INDEX IF EXISTS "installments_student_id_installment_no_idx";
DROP INDEX IF EXISTS "installments_due_date_idx";
DROP INDEX IF EXISTS "add_expenses_date_idx";
DROP INDEX IF EXISTS "add_expenses_category_idx";
DROP INDEX IF EXISTS "student_attendance_attendance_date_student_id_idx";
DROP INDEX IF EXISTS "student_attendance_student_id_check_out_at_idx";

-- Restructure register_students for multi-tenant isolation
ALTER TABLE "register_students" DROP CONSTRAINT "register_students_pkey";
ALTER TABLE "register_students" ADD COLUMN "id" TEXT;
ALTER TABLE "register_students" ADD COLUMN "institute_id" TEXT;
UPDATE "register_students" SET "id" = 'stu_' || "sr_no"::TEXT, "institute_id" = 'inst_ice_default' WHERE "id" IS NULL;
ALTER TABLE "register_students" ALTER COLUMN "id" SET NOT NULL;
ALTER TABLE "register_students" ALTER COLUMN "institute_id" SET NOT NULL;
ALTER TABLE "register_students" ADD CONSTRAINT "register_students_pkey" PRIMARY KEY ("id");
CREATE UNIQUE INDEX "register_students_institute_id_student_id_key" ON "register_students"("institute_id", "student_id");
CREATE INDEX "register_students_institute_id_admision_date_idx" ON "register_students"("institute_id", "admision_date");
CREATE INDEX "register_students_institute_id_course_idx" ON "register_students"("institute_id", "course");

-- Add institute_id to domain tables & backfill
ALTER TABLE "add_fee" ADD COLUMN "institute_id" TEXT;
UPDATE "add_fee" SET "institute_id" = 'inst_ice_default' WHERE "institute_id" IS NULL;
ALTER TABLE "add_fee" ALTER COLUMN "institute_id" SET NOT NULL;
CREATE UNIQUE INDEX "add_fee_institute_id_receipt_no_key" ON "add_fee"("institute_id", "receipt_no");
CREATE INDEX "add_fee_institute_id_student_id_idx" ON "add_fee"("institute_id", "student_id");
CREATE INDEX "add_fee_institute_id_date_idx" ON "add_fee"("institute_id", "date");

ALTER TABLE "installments" ADD COLUMN "institute_id" TEXT;
UPDATE "installments" SET "institute_id" = 'inst_ice_default' WHERE "institute_id" IS NULL;
ALTER TABLE "installments" ALTER COLUMN "institute_id" SET NOT NULL;
CREATE INDEX "installments_institute_id_student_id_installment_no_idx" ON "installments"("institute_id", "student_id", "installment_no");
CREATE INDEX "installments_institute_id_due_date_idx" ON "installments"("institute_id", "due_date");

ALTER TABLE "add_expenses" ADD COLUMN "institute_id" TEXT;
UPDATE "add_expenses" SET "institute_id" = 'inst_ice_default' WHERE "institute_id" IS NULL;
ALTER TABLE "add_expenses" ALTER COLUMN "institute_id" SET NOT NULL;
CREATE INDEX "add_expenses_institute_id_date_idx" ON "add_expenses"("institute_id", "date");
CREATE INDEX "add_expenses_institute_id_category_idx" ON "add_expenses"("institute_id", "category");

ALTER TABLE "student_attendance" ADD COLUMN "institute_id" TEXT;
UPDATE "student_attendance" SET "institute_id" = 'inst_ice_default' WHERE "institute_id" IS NULL;
ALTER TABLE "student_attendance" ALTER COLUMN "institute_id" SET NOT NULL;
CREATE INDEX "student_attendance_institute_id_attendance_date_student_id_idx" ON "student_attendance"("institute_id", "attendance_date", "student_id");
CREATE INDEX "student_attendance_institute_id_student_id_check_out_at_idx" ON "student_attendance"("institute_id", "student_id", "check_out_at");

-- Foreign Keys
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_institute_id_fkey" FOREIGN KEY ("institute_id") REFERENCES "institutes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_upgraded_by_id_fkey" FOREIGN KEY ("upgraded_by_id") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "contact_sales_leads" ADD CONSTRAINT "contact_sales_leads_institute_id_fkey" FOREIGN KEY ("institute_id") REFERENCES "institutes"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "user" ADD CONSTRAINT "user_institute_id_fkey" FOREIGN KEY ("institute_id") REFERENCES "institutes"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "register_students" ADD CONSTRAINT "register_students_institute_id_fkey" FOREIGN KEY ("institute_id") REFERENCES "institutes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "add_fee" ADD CONSTRAINT "add_fee_institute_id_fkey" FOREIGN KEY ("institute_id") REFERENCES "institutes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "add_fee" ADD CONSTRAINT "add_fee_institute_id_student_id_fkey" FOREIGN KEY ("institute_id", "student_id") REFERENCES "register_students"("institute_id", "student_id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "installments" ADD CONSTRAINT "installments_institute_id_fkey" FOREIGN KEY ("institute_id") REFERENCES "institutes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "installments" ADD CONSTRAINT "installments_institute_id_student_id_fkey" FOREIGN KEY ("institute_id", "student_id") REFERENCES "register_students"("institute_id", "student_id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "add_expenses" ADD CONSTRAINT "add_expenses_institute_id_fkey" FOREIGN KEY ("institute_id") REFERENCES "institutes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "student_attendance" ADD CONSTRAINT "student_attendance_institute_id_fkey" FOREIGN KEY ("institute_id") REFERENCES "institutes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "student_attendance" ADD CONSTRAINT "student_attendance_institute_id_student_id_fkey" FOREIGN KEY ("institute_id", "student_id") REFERENCES "register_students"("institute_id", "student_id") ON DELETE CASCADE ON UPDATE CASCADE;
