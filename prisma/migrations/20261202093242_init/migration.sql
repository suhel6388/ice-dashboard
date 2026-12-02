-- CreateEnum
CREATE TYPE "AttendanceStatus" AS ENUM ('PRESENT', 'LATE', 'HALF_DAY', 'ABSENT');

-- CreateTable
CREATE TABLE "user" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "email_verified" BOOLEAN NOT NULL DEFAULT false,
    "image" TEXT,
    "role" TEXT NOT NULL DEFAULT 'user',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "session" (
    "id" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "token" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "ip_address" TEXT,
    "user_agent" TEXT,
    "user_id" TEXT NOT NULL,

    CONSTRAINT "session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "account" (
    "id" TEXT NOT NULL,
    "account_id" TEXT NOT NULL,
    "provider_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "access_token" TEXT,
    "refresh_token" TEXT,
    "id_token" TEXT,
    "access_token_expires_at" TIMESTAMP(3),
    "refresh_token_expires_at" TIMESTAMP(3),
    "scope" TEXT,
    "password" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "verification" (
    "id" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "verification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "register_students" (
    "student_id" TEXT NOT NULL,
    "sr_no" BIGSERIAL NOT NULL,
    "add_date" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "s_name" VARCHAR(80) NOT NULL,
    "f_name" VARCHAR(80) NOT NULL,
    "m_name" VARCHAR(80) NOT NULL,
    "dob" DATE NOT NULL,
    "gender" VARCHAR(16) NOT NULL,
    "course" VARCHAR(40) NOT NULL,
    "add_fee" DOUBLE PRECISION NOT NULL,
    "admision_date" DATE NOT NULL,
    "course_fee" DOUBLE PRECISION NOT NULL,
    "deposit_fee" DOUBLE PRECISION NOT NULL,
    "mob" VARCHAR(15) NOT NULL,
    "address" VARCHAR(200) NOT NULL,
    "course_duration" VARCHAR(40),
    "no_of_installment" BIGINT,

    CONSTRAINT "register_students_pkey" PRIMARY KEY ("student_id")
);

-- CreateTable
CREATE TABLE "add_fee" (
    "id" BIGSERIAL NOT NULL,
    "entry_date" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "student_id" TEXT NOT NULL,
    "s_name" VARCHAR(80) NOT NULL,
    "course" VARCHAR(40) NOT NULL,
    "date" DATE NOT NULL,
    "receipt_no" BIGINT NOT NULL,
    "fee_amt" DOUBLE PRECISION NOT NULL,
    "mob" VARCHAR(15) NOT NULL,
    "submit_by" VARCHAR(60),
    "payment_mode" VARCHAR(40),
    "f_name" VARCHAR(80),

    CONSTRAINT "add_fee_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "installments" (
    "sr_no" BIGSERIAL NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "installment_no" BIGINT,
    "due_date" DATE,
    "amount" DOUBLE PRECISION,
    "paid_amount" DOUBLE PRECISION DEFAULT 0,
    "paid_date" DATE,
    "student_id" TEXT NOT NULL,
    "s_name" VARCHAR(80),

    CONSTRAINT "installments_pkey" PRIMARY KEY ("sr_no")
);

-- CreateTable
CREATE TABLE "add_expenses" (
    "id" BIGSERIAL NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "title" VARCHAR(80) NOT NULL,
    "category" VARCHAR(60) NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "date" DATE NOT NULL,
    "paymentMode" VARCHAR(30) NOT NULL,
    "description" VARCHAR(200) NOT NULL,

    CONSTRAINT "add_expenses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "student_attendance" (
    "id" BIGSERIAL NOT NULL,
    "student_id" TEXT NOT NULL,
    "attendance_date" DATE NOT NULL,
    "check_in_at" TIMESTAMPTZ(6) NOT NULL,
    "check_out_at" TIMESTAMPTZ(6),
    "duration_minutes" INTEGER,
    "status" "AttendanceStatus" NOT NULL DEFAULT 'PRESENT',
    "batch" VARCHAR(40),
    "notes" VARCHAR(200),
    "marked_by_id" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "student_attendance_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_email_key" ON "user"("email");

-- CreateIndex
CREATE UNIQUE INDEX "session_token_key" ON "session"("token");

-- CreateIndex
CREATE INDEX "session_user_id_idx" ON "session"("user_id");

-- CreateIndex
CREATE INDEX "account_user_id_idx" ON "account"("user_id");

-- CreateIndex
CREATE INDEX "verification_identifier_idx" ON "verification"("identifier");

-- CreateIndex
CREATE INDEX "register_students_admision_date_idx" ON "register_students"("admision_date");

-- CreateIndex
CREATE INDEX "register_students_course_idx" ON "register_students"("course");

-- CreateIndex
CREATE UNIQUE INDEX "add_fee_receipt_no_key" ON "add_fee"("receipt_no");

-- CreateIndex
CREATE INDEX "add_fee_student_id_idx" ON "add_fee"("student_id");

-- CreateIndex
CREATE INDEX "add_fee_date_idx" ON "add_fee"("date");

-- CreateIndex
CREATE INDEX "installments_student_id_installment_no_idx" ON "installments"("student_id", "installment_no");

-- CreateIndex
CREATE INDEX "installments_due_date_idx" ON "installments"("due_date");

-- CreateIndex
CREATE INDEX "add_expenses_date_idx" ON "add_expenses"("date");

-- CreateIndex
CREATE INDEX "add_expenses_category_idx" ON "add_expenses"("category");

-- CreateIndex
CREATE INDEX "student_attendance_attendance_date_student_id_idx" ON "student_attendance"("attendance_date", "student_id");

-- CreateIndex
CREATE INDEX "student_attendance_student_id_check_out_at_idx" ON "student_attendance"("student_id", "check_out_at");

-- AddForeignKey
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "add_fee" ADD CONSTRAINT "add_fee_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "register_students"("student_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "installments" ADD CONSTRAINT "installments_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "register_students"("student_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_attendance" ADD CONSTRAINT "student_attendance_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "register_students"("student_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_attendance" ADD CONSTRAINT "student_attendance_marked_by_id_fkey" FOREIGN KEY ("marked_by_id") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
