import { Suspense } from "react";
import { FeesWorkspace } from "@/components/fees/FeesWorkspace";
import { TableSkeleton } from "@/components/ui/DataState";

export default function DashboardFeesPage() {
  return (
    <Suspense fallback={<TableSkeleton rows={6} cols={7} />}>
      <FeesWorkspace />
    </Suspense>
  );
}
