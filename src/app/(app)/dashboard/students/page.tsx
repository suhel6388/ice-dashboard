import { Suspense } from "react";
import { StudentsWorkspace } from "@/components/students/StudentsWorkspace";
import { TableSkeleton } from "@/components/ui/DataState";

export default function DashboardStudentsPage() {
  return (
    <Suspense fallback={<TableSkeleton rows={6} cols={7} />}>
      <StudentsWorkspace canEdit={true} canDelete={true} />
    </Suspense>
  );
}
