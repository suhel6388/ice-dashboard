import Link from "next/link";
import {
  UserPlus,
  Wallet,
  Clock,
  CalendarClock,
  Receipt,
  ArrowUpRight,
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
    desc: "Admit new students, view fee status, and print admission forms.",
    icon: UserPlus,
  },
  {
    href: "/user/fees",
    title: "Deposit Fee & Serial Receipts",
    desc: "Collect tuition fees, auto-assign serial receipts, and settle installments.",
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
    <div className="space-y-6 pt-1">
      <div className="pb-4 border-b border-[var(--color-rule)]">
        <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-[var(--color-ink)]">
          Staff Front Desk
        </h1>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          Read and write access for daily admissions, serial fee receipts, expenses, and attendance.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {DESK_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="sheet-surface p-6 flex flex-col justify-between gap-5 no-underline hover:border-[var(--color-accent)] transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="w-10 h-10 rounded-[10px] bg-[var(--color-accent-soft)] text-[var(--color-accent)] flex items-center justify-center">
                  <Icon size={20} />
                </div>
                <span className="w-8 h-8 rounded-[8px] border border-[var(--color-rule)] bg-[var(--color-paper-2)] flex items-center justify-center text-[var(--color-ink)]">
                  <ArrowUpRight size={15} />
                </span>
              </div>
              <div>
                <div className="font-bold text-base text-[var(--color-ink)]">{item.title}</div>
                <p className="text-xs text-[var(--color-muted)] mt-1 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
