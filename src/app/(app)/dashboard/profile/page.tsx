import { headers } from "next/headers";
import { auth, normalizeRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function DashboardProfilePage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  const dbUser = session?.user?.id
    ? await prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
          name: true,
          email: true,
          role: true,
          institute: { select: { name: true, slug: true } },
        },
      })
    : null;

  const role = normalizeRole(dbUser?.role ?? (session?.user as { role?: string } | undefined)?.role);

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-[var(--color-rule)]">
        <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-[var(--color-ink)]">
          Account Profile
        </h1>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          Active session details for {dbUser?.institute?.name ?? "Institute Manager"}.
        </p>
      </div>

      <div className="sheet-surface p-6 max-w-2xl">
        <dl className="divide-y divide-[var(--color-rule)]">
          <div className="py-3 flex justify-between gap-4">
            <dt className="text-sm text-[var(--color-muted)]">Name</dt>
            <dd className="font-[family-name:var(--font-display)] font-medium text-sm">
              {dbUser?.name ?? session?.user?.name ?? "—"}
            </dd>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <dt className="text-sm text-[var(--color-muted)]">Email</dt>
            <dd className="font-[family-name:var(--font-outlier)] text-sm">
              {dbUser?.email ?? session?.user?.email ?? "—"}
            </dd>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <dt className="text-sm text-[var(--color-muted)]">Role</dt>
            <dd className="font-[family-name:var(--font-display)] font-semibold text-sm text-[var(--color-accent)]">
              {role}
            </dd>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <dt className="text-sm text-[var(--color-muted)]">Institute</dt>
            <dd className="font-[family-name:var(--font-display)] text-sm">
              {dbUser?.institute?.name ?? "Platform Wide"}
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
