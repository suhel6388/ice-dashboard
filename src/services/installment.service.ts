import { prisma } from "@/lib/prisma";

export type InstallmentStatusLabel = "Paid" | "Overdue" | "Current Due" | "Upcoming";

export interface StudentInstallmentSummary {
  studentId: string;
  sName: string;
  course: string;
  mob: string;
  totalInstallmentCount: number;
  totalAmount: number;
  totalPaid: number;
  pendingAmount: number;
  nextDueDate: string | null;
  monthsOverdue: number;
  status: InstallmentStatusLabel;
  installments: Array<{
    srNo: number;
    installmentNo: number | null;
    dueDate: string | null;
    amount: number;
    paidAmount: number;
    paidDate: string | null;
  }>;
}

export async function listDueInstallments(
  instituteId: string,
  params: {
    search?: string;
    status?: string;
    overdue?: string;
    page?: number;
    pageSize?: number;
  }
) {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, params.pageSize ?? 12));
  const search = params.search?.trim().toLowerCase() ?? "";
  const statusFilter = params.status ?? "All";
  const overdueFilter = params.overdue ?? "All";

  const students = await prisma.registerStudent.findMany({
    where: { instituteId },
    include: {
      installments: {
        orderBy: [{ installmentNo: "asc" }, { srNo: "asc" }],
      },
    },
    orderBy: { srNo: "desc" },
  });

  const now = new Date();
  const todayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

  const summaries: StudentInstallmentSummary[] = students
    .filter((s) => s.installments.length > 0)
    .map((s) => {
      let totalAmount = 0;
      let totalPaid = 0;
      let earliestUnpaidDue: Date | null = null;

      const instRows = s.installments.map((inst) => {
        const amt = Number(inst.amount ?? 0);
        const paid = Number(inst.paidAmount ?? 0);
        totalAmount += amt;
        totalPaid += paid;

        if (amt - paid > 0 && inst.dueDate) {
          if (!earliestUnpaidDue || inst.dueDate < earliestUnpaidDue) {
            earliestUnpaidDue = inst.dueDate;
          }
        }

        return {
          srNo: Number(inst.srNo),
          installmentNo: inst.installmentNo !== null ? Number(inst.installmentNo) : null,
          dueDate: inst.dueDate ? inst.dueDate.toISOString().slice(0, 10) : null,
          amount: amt,
          paidAmount: paid,
          paidDate: inst.paidDate ? inst.paidDate.toISOString().slice(0, 10) : null,
        };
      });

      const pendingAmount = Math.max(0, totalAmount - totalPaid);
      let status: InstallmentStatusLabel = "Upcoming";
      let monthsOverdue = 0;

      if (pendingAmount <= 0) {
        status = "Paid";
      } else if (earliestUnpaidDue) {
        const dueDateVal: Date = earliestUnpaidDue;
        if (dueDateVal < todayStart) {
          status = "Overdue";
          const diffDays = Math.floor(
            (todayStart.getTime() - dueDateVal.getTime()) / (1000 * 60 * 60 * 24)
          );
          monthsOverdue = Math.max(1, Math.floor(diffDays / 30));
        } else {
          const thirtyDaysOut = new Date(todayStart);
          thirtyDaysOut.setUTCDate(thirtyDaysOut.getUTCDate() + 30);
          status = dueDateVal <= thirtyDaysOut ? "Current Due" : "Upcoming";
        }
      }

      return {
        studentId: s.studentId,
        sName: s.sName,
        course: s.course,
        mob: s.mob,
        totalInstallmentCount: instRows.length,
        totalAmount,
        totalPaid,
        pendingAmount,
        nextDueDate: earliestUnpaidDue ? (earliestUnpaidDue as Date).toISOString().slice(0, 10) : null,
        monthsOverdue,
        status,
        installments: instRows,
      };
    })
    .filter((row) => {
      if (search) {
        const hit =
          row.sName.toLowerCase().includes(search) ||
          row.studentId.toLowerCase().includes(search) ||
          row.mob.toLowerCase().includes(search) ||
          row.course.toLowerCase().includes(search);
        if (!hit) return false;
      }

      if (statusFilter !== "All" && row.status !== statusFilter) {
        return false;
      }

      if (overdueFilter !== "All") {
        if (overdueFilter === "4+" && row.monthsOverdue < 4) return false;
        if (overdueFilter !== "4+" && row.monthsOverdue !== Number(overdueFilter)) {
          return false;
        }
      }

      return true;
    });

  const totalPendingAmount = summaries.reduce((acc, s) => acc + s.pendingAmount, 0);
  const overdueCount = summaries.filter((s) => s.status === "Overdue").length;
  const total = summaries.length;
  const paginated = summaries.slice((page - 1) * pageSize, page * pageSize);

  return {
    items: paginated,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    summary: {
      totalPendingAmount,
      overdueCount,
      currentDueCount: summaries.filter((s) => s.status === "Current Due").length,
      paidCount: summaries.filter((s) => s.status === "Paid").length,
    },
  };
}
