"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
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
} from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { INSTITUTE_INFO } from "@/lib/constants";

interface AppShellProps {
  user: {
    id: string;
    name: string;
    email: string;
    role: "admin" | "user";
  };
  children: React.ReactNode;
}

const ADMIN_NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/students", label: "Students", icon: Users },
  { href: "/dashboard/fees", label: "Fee Ledger", icon: Wallet },
  { href: "/dashboard/installments", label: "Installments", icon: CalendarClock },
  { href: "/dashboard/attendance", label: "Attendance", icon: Clock },
  { href: "/dashboard/expenses", label: "Expenses", icon: Receipt },
  { href: "/dashboard/reports", label: "Reports", icon: FileSpreadsheet },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
  { href: "/dashboard/profile", label: "Profile", icon: UserCircle },
];

const USER_NAV = [
  { href: "/user", label: "Desk Home", icon: LayoutDashboard },
  { href: "/user/attendance", label: "Attendance", icon: Clock },
  { href: "/user/students", label: "Students", icon: Users },
  { href: "/user/fees", label: "Fee Ledger", icon: Wallet },
  { href: "/user/installments", label: "Installments", icon: CalendarClock },
  { href: "/user/expenses", label: "Expenses", icon: Receipt },
];

export function AppShell({ user, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const navItems = user.role === "admin" ? ADMIN_NAV : USER_NAV;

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
    <div className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)] flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-[var(--color-ink)] text-[var(--color-sheet)] border-b border-[var(--color-rule-2)] sticky top-0 z-[var(--z-sticky-nav)]">
        <Link href={user.role === "admin" ? "/dashboard" : "/user"} className="flex items-center gap-2 no-underline text-[var(--color-sheet)]">
          <Image src="/ice_logo.jpg" alt="" width={28} height={28} className="object-cover" />
          <span className="font-[family-name:var(--font-display)] font-semibold text-base">
            {INSTITUTE_INFO.shortName}
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center border border-[var(--color-rule-2)] rounded-[2px] text-[var(--color-sheet)] cursor-pointer"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          mobileOpen ? "flex" : "hidden"
        } lg:flex flex-col justify-between w-full lg:w-[240px] shrink-0 bg-[var(--color-ink)] text-[var(--color-paper)] border-r border-[var(--color-rule-2)] lg:min-h-screen lg:sticky lg:top-0 lg:h-screen`}
      >
        <div className="p-5 overflow-y-auto">
          <Link
            href={user.role === "admin" ? "/dashboard" : "/user"}
            className="hidden lg:flex items-center gap-2.5 pb-5 border-b border-[var(--color-rule-2)] no-underline text-[var(--color-sheet)]"
          >
            <Image src="/ice_logo.jpg" alt="" width={30} height={30} className="object-cover" />
            <div>
              <div className="font-[family-name:var(--font-display)] font-semibold text-base leading-tight">
                {INSTITUTE_INFO.shortName}
              </div>
              <div className="font-[family-name:var(--font-body)] text-xs text-[var(--color-paper-2)]">
                {user.role === "admin" ? "Admin Console" : "Front Desk"}
              </div>
            </div>
          </Link>

          <nav aria-label="Workspace navigation" className="mt-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isRoot = item.href === "/dashboard" || item.href === "/user";
              const active = isRoot
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 min-h-[40px] font-[family-name:var(--font-body)] text-sm font-medium no-underline transition-colors ${
                    active
                      ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                      : "text-[var(--color-paper)] hover:bg-[var(--color-ink-2)]"
                  }`}
                >
                  <Icon size={18} strokeWidth={1.75} className="shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-5 border-t border-[var(--color-rule-2)] space-y-3">
          <div>
            <div className="font-[family-name:var(--font-display)] font-medium text-sm text-[var(--color-sheet)] truncate">
              {user.name}
            </div>
            <div className="font-[family-name:var(--font-body)] text-xs text-[var(--color-paper-2)] truncate">
              {user.email}
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="w-full min-h-[38px] px-3 flex items-center justify-center gap-2 border border-[var(--color-rule-2)] rounded-[2px] font-[family-name:var(--font-display)] text-sm font-medium text-[var(--color-paper)] hover:bg-[var(--color-ink-2)] cursor-pointer transition-colors"
          >
            <LogOut size={16} />
            <span>{signingOut ? "Signing out…" : "Sign out"}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
        <div className="max-w-[1320px] mx-auto">{children}</div>
      </main>
    </div>
  );
}
