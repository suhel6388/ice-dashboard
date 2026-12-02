import { Suspense } from "react";
import { InstallmentsWorkspace } from "@/components/fees/InstallmentsWorkspace";
import { TableSkeleton } from "@/components/ui/DataState";

export default function DashboardInstallmentsPage() {
  return (
    <Suspense fallback={<TableSkeleton rows={6} cols={7} />}>
      <InstallmentsWorkspace feeBasePath="/dashboard/fees" />
    </Suspense>
  );
}
