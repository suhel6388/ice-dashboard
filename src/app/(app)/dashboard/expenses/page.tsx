import { Suspense } from "react";
import { ExpensesWorkspace } from "@/components/expenses/ExpensesWorkspace";
import { TableSkeleton } from "@/components/ui/DataState";

export default function DashboardExpensesPage() {
  return (
    <Suspense fallback={<TableSkeleton rows={6} cols={6} />}>
      <ExpensesWorkspace canDelete={true} />
    </Suspense>
  );
}
