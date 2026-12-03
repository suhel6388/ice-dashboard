import { handleRouteError, jsonError, jsonOk, requireApiAuth } from "@/lib/api-helpers";
import { COURSES, COURSE_NAMES } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const { instituteId, errorResponse } = await requireApiAuth(["INSTITUTE_ADMIN", "STAFF"]);
  if (errorResponse) return errorResponse;
  if (!instituteId) return jsonError("Institute context required.", 403);

  try {
    const [students, fees] = await Promise.all([
      prisma.registerStudent.findMany({
        where: { instituteId },
        select: {
          course: true,
          courseFee: true,
          depositFee: true,
          courseDuration: true,
        },
      }),
      prisma.addFee.findMany({
        where: { instituteId },
        select: { course: true, feeAmt: true },
      }),
    ]);

    const receiptMap = new Map<string, number>();
    for (const f of fees) {
      receiptMap.set(f.course, (receiptMap.get(f.course) ?? 0) + Number(f.feeAmt || 0));
    }

    const courseStats = new Map<
      string,
      {
        enrolledCount: number;
        totalCourseFee: number;
        totalCollected: number;
        totalPending: number;
      }
    >();

    for (const s of students) {
      const cur = courseStats.get(s.course) ?? {
        enrolledCount: 0,
        totalCourseFee: 0,
        totalCollected: 0,
        totalPending: 0,
      };
      const cFee = Number(s.courseFee || 0);
      const dFee = Number(s.depositFee || 0);
      cur.enrolledCount += 1;
      cur.totalCourseFee += cFee;
      cur.totalCollected += dFee;
      cur.totalPending += Math.max(0, cFee - dFee);
      courseStats.set(s.course, cur);
    }

    // Merge catalog courses with any custom courses found in DB
    const knownCodes = new Set<string>(COURSE_NAMES);
    const dynamicCourses = Array.from(courseStats.keys()).filter((c) => !knownCodes.has(c));

    const courses = [
      ...COURSES.map((meta) => {
        const stats = courseStats.get(meta.code) ?? {
          enrolledCount: 0,
          totalCourseFee: 0,
          totalCollected: 0,
          totalPending: 0,
        };
        return {
          ...meta,
          ...stats,
          receiptsCollected: receiptMap.get(meta.code) ?? 0,
        };
      }),
      ...dynamicCourses.map((code) => {
        const stats = courseStats.get(code)!;
        return {
          code,
          title: code,
          duration: "Custom",
          focus: "Institute-registered course program",
          ...stats,
          receiptsCollected: receiptMap.get(code) ?? 0,
        };
      }),
    ];

    return jsonOk({ courses });
  } catch (err) {
    return handleRouteError(err);
  }
}
