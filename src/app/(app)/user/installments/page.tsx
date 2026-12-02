import { Suspense } from "react";
import { InstallmentsWorkspace } from "@/components/fees/InstallmentsWorkspace";
import { TableSkeleton } from "@/components/ui/DataState";

export default function UserInstallmentsPage() {
  return (
    <Suspense fallback={<TableSkeleton rows={6} cols={7} />}>
      <InstallmentsWorkspace feeBasePath="/user/fees" />
    </Suspense>
  );
}
