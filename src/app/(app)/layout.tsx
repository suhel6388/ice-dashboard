import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, type AppRole } from "@/lib/auth";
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

  const role = (((session.user as { role?: string }).role ?? "user") === "admin"
    ? "admin"
    : "user") as AppRole;

  return (
    <AppShell
      user={{
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        role,
      }}
    >
      {children}
    </AppShell>
  );
}
