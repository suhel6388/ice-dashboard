import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, normalizeRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function StaffDeskLayout({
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
    select: { role: true },
  });
  const role = normalizeRole(dbUser?.role ?? (session.user as { role?: string }).role);

  if (role === "SUPER_ADMIN") {
    redirect("/super-admin");
  }
  if (role !== "STAFF" && role !== "INSTITUTE_ADMIN") {
    redirect("/unauthorized");
  }

  return <>{children}</>;
}
