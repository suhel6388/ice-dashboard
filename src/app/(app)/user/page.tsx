import Link from "next/link";
import {
  UserPlus,
  Wallet,
  Clock,
  CalendarClock,
  Receipt,
} from "lucide-react";

const DESK_LINKS = [
  {
    href: "/user/attendance",
    title: "Attendance Check-In & Out",
    desc: "Mark student arrival and departure timestamps by student ID and batch.",
    icon: Clock,
  },
  {
    href: "/user/students",
    title: "Student Register",
    desc: "Admit new students, assign ICE IDs, update records, and print A4 forms.",
    icon: UserPlus,
  },
  {
    href: "/user/fees",
    title: "Deposit Fee & Receipts",
    desc: "Collect tuition fees, auto-settle installments, and print A6 receipts.",
    icon: Wallet,
  },
  {
    href: "/user/installments",
    title: "Due Installments",
    desc: "Review current due and overdue monthly installments by student.",
    icon: CalendarClock,
  },
  {
    href: "/user/expenses",
    title: "Expense Entries",
    desc: "Record daily stationery, maintenance, and utility expenses.",
    icon: Receipt,
  },
];

export default function UserDeskHomePage() {
  return (
    <div className="space-y-6">
      <div className="pb-4 border-b-2 border-[var(--color-ink)]">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[var(--color-ink)]">
          Front Desk Workspace
        </h1>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          Quick access to admissions, fee collection, and daily check-in/check-out attendance.
        </p>
      </div>

      <div className="sheet-surface divide-y divide-[var(--color-rule)]">
        {DESK_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center justify-between gap-4 p-5 no-underline hover:bg-[var(--color-paper-2)] transition-colors"
            >
              <div className="flex items-start gap-4">
                <Icon size={20} className="mt-0.5 text-[var(--color-accent)] shrink-0" />
                <div>
                  <div className="font-[family-name:var(--font-display)] font-semibold text-base text-[var(--color-ink)]">
                    {item.title}
                  </div>
                  <p className="text-sm text-[var(--color-muted)] mt-0.5">{item.desc}</p>
                </div>
              </div>
              <span className="btn-quiet min-h-[36px] px-3 text-xs shrink-0">Open</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
