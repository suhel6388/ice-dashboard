"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  BookOpen,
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
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Bell,
  ChevronRight,
  ChevronDown,
  AlertTriangle,
} from "lucide-react";
import { signOut } from "@/lib/auth-client";
import type { AppRole } from "@/lib/auth";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { formatDateISO, formatINR } from "@/lib/constants";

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

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
}

const SUPER_ADMIN_NAV: NavItem[] = [
  { href: "/super-admin", label: "Institutes & Plans", icon: Building2 },
];

const ADMIN_NAV: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/students", label: "Students", icon: Users },
  { href: "/dashboard/courses", label: "Courses", icon: BookOpen },
  { href: "/dashboard/fees", label: "Fee Collection", icon: Wallet },
  { href: "/dashboard/installments", label: "Pending Dues", icon: CalendarClock },
  { href: "/dashboard/attendance", label: "Attendance", icon: Clock },
  { href: "/dashboard/expenses", label: "Expenses", icon: Receipt },
  { href: "/dashboard/reports", label: "Reports", icon: FileSpreadsheet },
  { href: "/dashboard/subscription", label: "Subscription", icon: CreditCard },
  { href: "/dashboard/settings", label: "Staff & Settings", icon: Settings },
];

const STAFF_NAV: NavItem[] = [
  { href: "/user", label: "Desk Home", icon: LayoutDashboard },
  { href: "/user/students", label: "Students", icon: Users },
  { href: "/user/courses", label: "Courses", icon: BookOpen },
  { href: "/user/fees", label: "Fee Collection", icon: Wallet },
  { href: "/user/installments", label: "Pending Dues", icon: CalendarClock },
  { href: "/user/attendance", label: "Attendance", icon: Clock },
  { href: "/user/expenses", label: "Expenses", icon: Receipt },
];

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard Overview",
  "/dashboard/students": "Student Management",
  "/dashboard/courses": "Course Management",
  "/dashboard/fees": "Fee Collection & Receipts",
  "/dashboard/installments": "Pending Fees & Installments",
  "/dashboard/attendance": "Lab Attendance",
  "/dashboard/expenses": "Expense Ledger",
  "/dashboard/reports": "Reports & Exports",
  "/dashboard/subscription": "Subscription & Quotas",
  "/dashboard/settings": "Staff & Settings",
  "/dashboard/profile": "Account Profile",
  "/user": "Staff Desk Home",
  "/user/students": "Student Register",
  "/user/courses": "Courses Overview",
  "/user/fees": "Collect Fee",
  "/user/installments": "Due Installments",
  "/user/attendance": "Attendance Desk",
  "/user/expenses": "Expense Entries",
  "/super-admin": "Super Admin Console",
};

interface AlertItem {
  id: string;
  title: string;
  detail: string;
  href: string;
}

export function AppShell({ user, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);

  useEffect(() => {
    try {
      if (localStorage.getItem("im-sidebar-collapsed") === "true") {
        setCollapsed(true);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (user.role === "SUPER_ADMIN") return;
    let cancelled = false;
    async function loadNotifications() {
      try {
        const feeBase = user.role === "INSTITUTE_ADMIN" ? "/dashboard/fees" : "/user/fees";
        const [instRes, dueRes] = await Promise.all([
          fetch("/api/institute"),
          fetch("/api/installments?overdue=Overdue&pageSize=4"),
        ]);
        if (cancelled) return;

        const nextAlerts: AlertItem[] = [];
        if (instRes.ok) {
          const instJson = await instRes.json();
          const sub = instJson.subscription;
          if (sub && sub.endsAt) {
            const daysLeft = Math.ceil(
              (new Date(sub.endsAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
            );
            if (!instJson.subscriptionValid || daysLeft <= 14) {
              nextAlerts.push({
                id: "sub-expiry",
                title:
                  daysLeft <= 0
                    ? "Subscription expired"
                    : `Plan renews in ${daysLeft} days`,
                detail: `${sub.planCode} valid until ${formatDateISO(sub.endsAt)}`,
                href: user.role === "INSTITUTE_ADMIN" ? "/dashboard/subscription" : "/user",
              });
            }
          }
        }
        if (dueRes.ok) {
          const dueJson = await dueRes.json();
          const items = (dueJson.items ?? []) as Array<{
            studentId: string;
            sName: string;
            pendingAmount: number;
          }>;
          for (const item of items.slice(0, 4)) {
            nextAlerts.push({
              id: `due-${item.studentId}`,
              title: `Overdue fee: ${item.sName}`,
              detail: `${item.studentId} owes ${formatINR(item.pendingAmount)}`,
              href: `${feeBase}?collect=${encodeURIComponent(item.studentId)}`,
            });
          }
        }
        setAlerts(nextAlerts);
      } catch {
        // silent background check
      }
    }
    loadNotifications();
    return () => {
      cancelled = true;
    };
  }, [user.role]);

  function toggleCollapse() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("im-sidebar-collapsed", String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  function handleGlobalSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = searchTerm.trim();
    const base =
      user.role === "SUPER_ADMIN"
        ? "/super-admin"
        : user.role === "INSTITUTE_ADMIN"
          ? "/dashboard/students"
          : "/user/students";
    router.push(q ? `${base}?search=${encodeURIComponent(q)}` : base);
  }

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

  const currentTitle = PAGE_TITLES[pathname] ?? "Workspace";
  const segments = pathname.split("/").filter(Boolean);

  return (
    <div className="min-h-screen flex bg-[var(--color-paper)] text-[var(--color-ink)]">
      {/* Desktop Collapsible Sidebar */}
      <aside
        aria-label="Sidebar navigation"
        className={`hidden lg:flex flex-col shrink-0 bg-[var(--color-sidebar)] border-r border-[var(--color-rule)] ${
          collapsed ? "w-[76px]" : "w-[252px]"
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-[var(--color-rule)]">
          <Link href={homeHref} className="flex items-center gap-3 no-underline min-w-0">
            <span className="w-9 h-9 rounded-[10px] bg-[var(--color-accent)] text-[var(--color-accent-ink)] flex items-center justify-center font-bold text-sm shrink-0">
              IM
            </span>
            {!collapsed && (
              <div className="min-w-0">
                <div className="font-[family-name:var(--font-display)] font-bold text-sm leading-tight truncate text-[var(--color-ink)]">
                  {user.instituteName || "Institute Manager"}
                </div>
                <div className="text-[11px] text-[var(--color-muted)] truncate">{roleLabel}</div>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={toggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="p-1.5 rounded-[8px] text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-paper-2)] cursor-pointer"
          >
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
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
                title={collapsed ? item.label : undefined}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-sm font-medium no-underline transition-colors ${
                  active
                    ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                    : "text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-paper-2)]"
                } ${collapsed ? "justify-center px-2" : ""}`}
              >
                <Icon size={18} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[var(--color-rule)]">
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            title="Sign out"
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-sm font-medium text-[var(--color-muted)] hover:text-[var(--color-error)] hover:bg-[var(--color-paper-2)] cursor-pointer transition-colors ${
              collapsed ? "justify-center px-2" : ""
            }`}
          >
            <LogOut size={17} />
            {!collapsed && <span>{signingOut ? "Signing out…" : "Sign out"}</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-[var(--z-modal)] lg:hidden flex bg-[var(--color-scrim)]"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div className="w-[272px] max-w-[85vw] bg-[var(--color-sidebar)] border-r border-[var(--color-rule)] h-full flex flex-col">
            <div className="h-16 px-4 flex items-center justify-between border-b border-[var(--color-rule)]">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-[9px] bg-[var(--color-accent)] text-[var(--color-accent-ink)] flex items-center justify-center font-bold text-xs shrink-0">
                  IM
                </span>
                <span className="font-bold text-sm truncate">
                  {user.instituteName || "Institute Manager"}
                </span>
              </div>
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-[8px] border border-[var(--color-rule)] text-[var(--color-ink)]"
              >
                <X size={16} />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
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
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-sm font-medium no-underline ${
                      active
                        ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                        : "text-[var(--color-muted)] hover:bg-[var(--color-paper-2)] hover:text-[var(--color-ink)]"
                    }`}
                  >
                    <Icon size={17} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="p-3 border-t border-[var(--color-rule)] space-y-2">
              <div className="px-2 text-xs text-[var(--color-muted)] truncate">
                {user.name} ({roleLabel})
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className="btn-quiet w-full justify-start"
              >
                <LogOut size={15} />
                <span>Sign out</span>
              </button>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close backdrop"
            className="flex-1"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-[var(--z-sticky-nav)] h-16 bg-[var(--color-sidebar)] border-b border-[var(--color-rule)] px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation drawer"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-[10px] border border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-ink)] cursor-pointer"
            >
              <Menu size={18} />
            </button>

            <div className="min-w-0">
              <div className="hidden sm:flex items-center gap-1 text-[11px] text-[var(--color-muted)]">
                <span>Workspace</span>
                {segments.map((seg, i) => (
                  <span key={`${seg}-${i}`} className="inline-flex items-center gap-1 capitalize">
                    <ChevronRight size={11} />
                    <span>{seg.replace(/-/g, " ")}</span>
                  </span>
                ))}
              </div>
              <div className="font-[family-name:var(--font-display)] font-semibold text-sm sm:text-base text-[var(--color-ink)] truncate">
                {currentTitle}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Global Search */}
            <form onSubmit={handleGlobalSearch} className="hidden md:flex items-center relative">
              <Search
                size={15}
                className="absolute left-3.5 text-[var(--color-muted)] pointer-events-none"
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search student ID or name..."
                aria-label="Global student search"
                className="h-9 w-56 lg:w-64 pl-10 pr-3 rounded-[10px] border border-[var(--color-rule)] bg-[var(--color-paper-2)] text-xs text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus-visible:outline-2 focus-visible:outline-[var(--color-focus)]"
              />
            </form>

            {/* Notifications */}
            {user.role !== "SUPER_ADMIN" && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((p) => !p);
                    setProfileOpen(false);
                  }}
                  aria-label="Notifications"
                  aria-expanded={notifOpen}
                  className="relative inline-flex items-center justify-center w-9 h-9 rounded-[10px] border border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-ink-2)] hover:text-[var(--color-ink)] cursor-pointer"
                >
                  <Bell size={16} />
                  {alerts.length > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[var(--color-error)] text-[var(--color-accent-ink)] text-[10px] font-bold flex items-center justify-center num">
                      {alerts.length}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 sheet-surface p-3 z-[var(--z-dropdown)] space-y-2">
                    <div className="flex items-center justify-between px-1 pb-2 border-b border-[var(--color-rule)]">
                      <span className="text-xs font-semibold">Alerts &amp; Overdue Dues</span>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="text-xs text-[var(--color-muted)] hover:text-[var(--color-ink)] cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                    {alerts.length === 0 ? (
                      <p className="p-2 text-xs text-[var(--color-muted)]">
                        No overdue installments or subscription alerts.
                      </p>
                    ) : (
                      <div className="space-y-1.5 max-h-72 overflow-y-auto">
                        {alerts.map((a) => (
                          <Link
                            key={a.id}
                            href={a.href}
                            onClick={() => setNotifOpen(false)}
                            className="flex items-start gap-2.5 p-2 rounded-[9px] hover:bg-[var(--color-paper-2)] no-underline"
                          >
                            <AlertTriangle
                              size={15}
                              className="text-[var(--color-warning)] shrink-0 mt-0.5"
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-[var(--color-ink)] truncate">
                                {a.title}
                              </div>
                              <div className="text-[11px] text-[var(--color-muted)] truncate">
                                {a.detail}
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            <ThemeToggle />

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((p) => !p);
                  setNotifOpen(false);
                }}
                aria-expanded={profileOpen}
                aria-label="User menu"
                className="inline-flex items-center gap-2 h-9 px-2.5 rounded-[10px] border border-[var(--color-rule)] bg-[var(--color-paper-2)] text-xs font-medium text-[var(--color-ink)] cursor-pointer"
              >
                <span className="w-6 h-6 rounded-[6px] bg-[var(--color-accent-soft)] text-[var(--color-accent)] font-bold text-[11px] flex items-center justify-center">
                  {user.name.slice(0, 2).toUpperCase()}
                </span>
                <span className="hidden sm:inline max-w-[110px] truncate">{user.name}</span>
                <ChevronDown size={13} className="text-[var(--color-muted)]" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 sheet-surface p-2 z-[var(--z-dropdown)] space-y-1">
                  <div className="px-2.5 py-2 border-b border-[var(--color-rule)]">
                    <div className="text-xs font-semibold truncate">{user.name}</div>
                    <div className="text-[11px] text-[var(--color-muted)] truncate">
                      {user.email}
                    </div>
                    <div className="mt-1 text-[10px] font-semibold text-[var(--color-accent)]">
                      {roleLabel}
                    </div>
                  </div>
                  {user.role === "INSTITUTE_ADMIN" && (
                    <>
                      <Link
                        href="/dashboard/profile"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 px-2.5 py-2 rounded-[8px] text-xs text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)] no-underline"
                      >
                        <UserCircle size={14} />
                        <span>Profile</span>
                      </Link>
                      <Link
                        href="/dashboard/subscription"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 px-2.5 py-2 rounded-[8px] text-xs text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)] no-underline"
                      >
                        <CreditCard size={14} />
                        <span>Subscription</span>
                      </Link>
                      <Link
                        href="/dashboard/settings"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 px-2.5 py-2 rounded-[8px] text-xs text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)] no-underline"
                      >
                        <Settings size={14} />
                        <span>Staff &amp; Settings</span>
                      </Link>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="w-full flex items-center gap-2 px-2.5 py-2 rounded-[8px] text-xs text-[var(--color-error)] hover:bg-[var(--color-paper-2)] cursor-pointer text-left"
                  >
                    <LogOut size={14} />
                    <span>{signingOut ? "Signing out…" : "Sign out"}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
