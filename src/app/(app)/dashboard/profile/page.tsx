import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { INSTITUTE_INFO } from "@/lib/constants";

export default async function DashboardProfilePage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  const user = session?.user;
  const role = (user as { role?: string } | undefined)?.role ?? "admin";

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b-2 border-[var(--color-ink)]">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[var(--color-ink)]">
          Account Profile
        </h1>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          Active Better Auth session details for {INSTITUTE_INFO.name}.
        </p>
      </div>

      <div className="sheet-surface p-6 max-w-2xl">
        <dl className="divide-y divide-[var(--color-rule)]">
          <div className="py-3 flex justify-between gap-4">
            <dt className="text-sm text-[var(--color-muted)]">Name</dt>
            <dd className="font-[family-name:var(--font-display)] font-medium text-sm">
              {user?.name ?? "—"}
            </dd>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <dt className="text-sm text-[var(--color-muted)]">Email</dt>
            <dd className="font-[family-name:var(--font-outlier)] text-sm">
              {user?.email ?? "—"}
            </dd>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <dt className="text-sm text-[var(--color-muted)]">Role</dt>
            <dd className="font-[family-name:var(--font-display)] font-medium text-sm text-[var(--color-accent)]">
              {role}
            </dd>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <dt className="text-sm text-[var(--color-muted)]">Session ID</dt>
            <dd className="font-[family-name:var(--font-outlier)] text-xs text-[var(--color-muted)]">
              {session?.session?.id ?? "—"}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
