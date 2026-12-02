import { Suspense } from "react";
import { ExpensesWorkspace } from "@/components/expenses/ExpensesWorkspace";
import { TableSkeleton } from "@/components/ui/DataState";

export default function UserExpensesPage() {
  return (
    <Suspense fallback={<TableSkeleton rows={6} cols={6} />}>
      <ExpensesWorkspace canDelete={false} />
    </Suspense>
  );
}
