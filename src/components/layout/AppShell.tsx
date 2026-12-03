"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  Wallet,
  CalendarClock,
  Clock,
  Receipt,
  FileSpreadsheet,
  Settings,
  UserCircle,
  LogOut,
  Menu,
  X,
  Building2,
  CreditCard,
} from "lucide-react";
import { signOut } from "@/lib/auth-client";
import type { AppRole } from "@/lib/auth";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

interface AppShellProps {
  user: {
    id: string;
    name: string;
    email: string;
    role: AppRole;
    instituteName?: string | null;
  };
  children: React.ReactNode;
}

const SUPER_ADMIN_NAV = [
  { href: "/super-admin", label: "Institutes & Plans", icon: Building2 },
];

const ADMIN_NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/students", label: "Students", icon: Users },
  { href: "/dashboard/fees", label: "Fees", icon: Wallet },
  { href: "/dashboard/installments", label: "Installments", icon: CalendarClock },
  { href: "/dashboard/attendance", label: "Attendance", icon: Clock },
  { href: "/dashboard/expenses", label: "Expenses", icon: Receipt },
  { href: "/dashboard/reports", label: "Reports", icon: FileSpreadsheet },
  { href: "/dashboard/subscription", label: "Plan", icon: CreditCard },
];

const STAFF_NAV = [
  { href: "/user", label: "Desk", icon: LayoutDashboard },
  { href: "/user/attendance", label: "Attendance", icon: Clock },
  { href: "/user/students", label: "Students", icon: Users },
  { href: "/user/fees", label: "Fees", icon: Wallet },
  { href: "/user/installments", label: "Installments", icon: CalendarClock },
  { href: "/user/expenses", label: "Expenses", icon: Receipt },
];

export function AppShell({ user, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const navItems =
    user.role === "SUPER_ADMIN"
      ? SUPER_ADMIN_NAV
      : user.role === "INSTITUTE_ADMIN"
        ? ADMIN_NAV
        : STAFF_NAV;

  const homeHref =
    user.role === "SUPER_ADMIN"
      ? "/super-admin"
      : user.role === "INSTITUTE_ADMIN"
        ? "/dashboard"
        : "/user";

  const roleLabel =
    user.role === "SUPER_ADMIN"
      ? "Super Admin"
      : user.role === "INSTITUTE_ADMIN"
        ? "Institute Admin"
        : "Staff Desk";

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
      router.push("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="min-h-screen text-[var(--color-ink)]">
      <header className="sticky top-0 z-[var(--z-sticky-nav)] border-b border-[var(--color-rule)] bg-[var(--color-paper)] px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-[1360px] mx-auto flex items-center justify-between gap-4">
          <Link href={homeHref} className="flex items-center gap-3 no-underline shrink-0">
            <div className="w-9 h-9 rounded-[10px] bg-[var(--color-accent)] text-[var(--color-accent-ink)] flex items-center justify-center font-bold text-sm">
              IM
            </div>
            <div>
              <div className="font-[family-name:var(--font-display)] font-bold text-base leading-tight text-[var(--color-ink)]">
                {user.instituteName || "Institute Manager"}
              </div>
              <div className="text-[11px] font-medium text-[var(--color-muted)]">
                {roleLabel}
              </div>
            </div>
          </Link>

          <nav
            aria-label="Workspace navigation"
            className="hidden xl:flex items-center gap-1 p-1 rounded-[12px] border border-[var(--color-rule)] bg-[var(--color-plate-solid)]"
          >
            {navItems.map((item) => {
              const isRoot =
                item.href === "/dashboard" ||
                item.href === "/user" ||
                item.href === "/super-admin";
              const active = isRoot
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative px-3.5 py-2 rounded-[9px] text-sm font-medium no-underline transition-colors ${
                    active
                      ? "text-[var(--color-accent-ink)]"
                      : "text-[var(--color-ink-2)] hover:text-[var(--color-accent)]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="app-nav-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-[9px] bg-[var(--color-accent)] -z-10"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle />

            {user.role === "INSTITUTE_ADMIN" && (
              <>
                <Link
                  href="/dashboard/settings"
                  className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-[10px] text-xs font-medium no-underline border transition-colors ${
                    pathname === "/dashboard/settings"
                      ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)] border-transparent"
                      : "bg-[var(--color-plate-solid)] border-[var(--color-rule-2)] text-[var(--color-ink)] hover:bg-[var(--color-paper-2)]"
                  }`}
                >
                  <Settings size={14} />
                  <span>Settings</span>
                </Link>
                <Link
                  href="/dashboard/profile"
                  aria-label="Profile"
                  className={`hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-[10px] border no-underline transition-colors ${
                    pathname === "/dashboard/profile"
                      ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)] border-transparent"
                      : "bg-[var(--color-plate-solid)] border-[var(--color-rule-2)] text-[var(--color-ink)] hover:bg-[var(--color-paper-2)]"
                  }`}
                >
                  <UserCircle size={17} />
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              title={`Sign out (${user.name})`}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-[10px] text-xs font-medium border border-[var(--color-rule-2)] bg-[var(--color-plate-solid)] text-[var(--color-ink)] hover:bg-[var(--color-paper-2)] cursor-pointer transition-colors"
            >
              <LogOut size={14} />
              <span>{signingOut ? "Exiting…" : "Sign out"}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              className="xl:hidden inline-flex items-center justify-center w-9 h-9 rounded-[10px] border border-[var(--color-rule-2)] bg-[var(--color-plate-solid)] text-[var(--color-ink)] cursor-pointer"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="xl:hidden max-w-[1360px] mx-auto mt-3 sheet-surface p-4 space-y-3"
            >
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isRoot =
                    item.href === "/dashboard" ||
                    item.href === "/user" ||
                    item.href === "/super-admin";
                  const active = isRoot
                    ? pathname === item.href
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-[10px] text-sm font-medium no-underline border ${
                        active
                          ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)] border-transparent"
                          : "bg-[var(--color-paper-2)] text-[var(--color-ink)] border-[var(--color-rule)]"
                      }`}
                    >
                      <Icon size={16} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-[var(--color-muted)]">
                  Signed in as <strong className="text-[var(--color-ink)]">{user.name}</strong> ({roleLabel})
                </span>
                <div className="flex gap-2">
                  {user.role === "INSTITUTE_ADMIN" && (
                    <Link
                      href="/dashboard/settings"
                      onClick={() => setMobileOpen(false)}
                      className="btn-quiet min-h-[34px] px-3 text-xs"
                    >
                      Settings
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="btn-primary min-h-[34px] px-3 text-xs"
                  >
                    Sign out
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="px-4 sm:px-6 lg:px-8 py-6 pb-12">
        <div className="max-w-[1360px] mx-auto">{children}</div>
      </main>
    </div>
  );
}
