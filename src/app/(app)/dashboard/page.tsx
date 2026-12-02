import { Suspense } from "react";
import { DashboardOverview } from "@/components/dashboard/DashboardOverview";
import { TableSkeleton } from "@/components/ui/DataState";

export default function DashboardHomePage() {
  return (
    <Suspense fallback={<TableSkeleton rows={6} cols={4} />}>
      <DashboardOverview />
    </Suspense>
  );
}
