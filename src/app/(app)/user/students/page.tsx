import { Suspense } from "react";
import { StudentsWorkspace } from "@/components/students/StudentsWorkspace";
import { TableSkeleton } from "@/components/ui/DataState";

export default function UserStudentsPage() {
  return (
    <Suspense fallback={<TableSkeleton rows={6} cols={7} />}>
      <StudentsWorkspace canEdit={false} canDelete={false} />
    </Suspense>
  );
}
