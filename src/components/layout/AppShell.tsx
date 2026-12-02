"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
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
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/students", label: "Students", icon: Users },
  { href: "/dashboard/fees", label: "Fees", icon: Wallet },
  { href: "/dashboard/installments", label: "Installments", icon: CalendarClock },
  { href: "/dashboard/attendance", label: "Attendance", icon: Clock },
  { href: "/dashboard/expenses", label: "Expenses", icon: Receipt },
  { href: "/dashboard/reports", label: "Reports", icon: FileSpreadsheet },
];

const USER_NAV = [
  { href: "/user", label: "Desk Home", icon: LayoutDashboard },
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
    <div className="min-h-screen text-[var(--color-ink)]">
      {/* Top Floating Glass Pill Header (Peoplexio style) */}
      <header className="sticky top-0 z-[var(--z-sticky-nav)] pt-4 pb-3 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1360px] mx-auto flex items-center justify-between gap-4">
          {/* Brand Lockup */}
          <Link
            href={user.role === "admin" ? "/dashboard" : "/user"}
            className="flex items-center gap-3 no-underline shrink-0"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#7c5cfc] to-[#4c2fe0] p-0.5 shadow-md flex items-center justify-center overflow-hidden">
              <Image
                src="/ice_logo.jpg"
                alt=""
                width={36}
                height={36}
                className="w-full h-full object-cover rounded-[14px]"
              />
            </div>
            <div>
              <div className="font-[family-name:var(--font-display)] font-bold text-lg leading-tight text-[var(--color-ink)]">
                {INSTITUTE_INFO.shortName}
              </div>
              <div className="text-[11px] font-medium text-[var(--color-muted)]">
                {user.role === "admin" ? "Admin Console" : "Front Desk"}
              </div>
            </div>
          </Link>

          {/* Center Floating Pill Nav (Desktop) */}
          <nav
            aria-label="Workspace navigation"
            className="hidden xl:flex items-center gap-1 glass-pill p-1.5"
          >
            {navItems.map((item) => {
              const isRoot = item.href === "/dashboard" || item.href === "/user";
              const active = isRoot
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative px-4 py-2 rounded-full text-sm font-medium no-underline transition-colors ${
                    active
                      ? "text-white"
                      : "text-[var(--color-ink-2)] hover:text-[var(--color-accent)]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="app-nav-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#221a58] shadow-sm -z-10"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {user.role === "admin" && (
              <>
                <Link
                  href="/dashboard/settings"
                  className={`hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium no-underline glass-pill transition-colors ${
                    pathname === "/dashboard/settings"
                      ? "!bg-[#221a58] !text-white"
                      : "text-[var(--color-ink)] hover:bg-white"
                  }`}
                >
                  <Settings size={15} />
                  <span>Settings</span>
                </Link>
                <Link
                  href="/dashboard/profile"
                  aria-label="Profile"
                  className={`hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full glass-pill no-underline transition-colors ${
                    pathname === "/dashboard/profile"
                      ? "!bg-[#221a58] !text-white"
                      : "text-[var(--color-ink)] hover:bg-white"
                  }`}
                >
                  <UserCircle size={18} />
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              title={`Sign out (${user.name})`}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium glass-pill text-[var(--color-ink)] hover:bg-white cursor-pointer transition-colors"
            >
              <LogOut size={15} />
              <span>{signingOut ? "Exiting…" : "Sign out"}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              className="xl:hidden inline-flex items-center justify-center w-10 h-10 rounded-full glass-pill text-[var(--color-ink)] cursor-pointer"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Tablet / Mobile Pill Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="xl:hidden max-w-[1360px] mx-auto mt-3 glass-panel p-4 space-y-2"
            >
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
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
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-2xl text-sm font-medium no-underline ${
                        active
                          ? "bg-[#221a58] text-white"
                          : "bg-white/60 text-[var(--color-ink)] hover:bg-white"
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
                  Signed in as <strong className="text-[var(--color-ink)]">{user.name}</strong> ({user.role})
                </span>
                <div className="flex gap-2">
                  {user.role === "admin" && (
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

      {/* Main Content */}
      <main className="px-4 sm:px-6 lg:px-8 pb-10">
        <div className="max-w-[1360px] mx-auto">{children}</div>
      </main>
    </div>
  );
}
