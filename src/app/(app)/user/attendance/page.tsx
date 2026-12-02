import { Suspense } from "react";
import { AttendanceWorkspace } from "@/components/attendance/AttendanceWorkspace";
import { TableSkeleton } from "@/components/ui/DataState";

export default function UserAttendancePage() {
  return (
    <Suspense fallback={<TableSkeleton rows={6} cols={7} />}>
      <AttendanceWorkspace canAdminEdit={false} />
    </Suspense>
  );
}
