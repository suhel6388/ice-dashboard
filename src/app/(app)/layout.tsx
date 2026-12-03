import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, normalizeRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/AppShell";

export const dynamic = "force-dynamic";

export default async function AuthenticatedAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      institute: {
        select: { name: true },
      },
    },
  });

  if (!dbUser) {
    redirect("/login");
  }

  const role = normalizeRole(dbUser.role);

  return (
    <AppShell
      user={{
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        role,
        instituteName:
          role === "SUPER_ADMIN"
            ? "Institute Manager SaaS"
            : dbUser.institute?.name ?? "Institute Manager",
      }}
    >
      {children}
    </AppShell>
  );
}
