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
    accent: "bg-[#6f4df6] text-white",
  },
  {
    href: "/user/students",
    title: "Student Register",
    desc: "Admit new students, assign ICE IDs, update records, and print A4 forms.",
    icon: UserPlus,
    accent: "bg-[#221a58] text-white",
  },
  {
    href: "/user/fees",
    title: "Deposit Fee & Receipts",
    desc: "Collect tuition fees, auto-settle installments, and print A6 receipts.",
    icon: Wallet,
    accent: "bg-[#f9e8be] text-[#5a4312]",
  },
  {
    href: "/user/installments",
    title: "Due Installments",
    desc: "Review current due and overdue monthly installments by student.",
    icon: CalendarClock,
    accent: "bg-[#ebe6ff] text-[#5b38e6]",
  },
  {
    href: "/user/expenses",
    title: "Expense Entries",
    desc: "Record daily stationery, maintenance, and utility expenses.",
    icon: Receipt,
    accent: "bg-[#ebe6ff] text-[#221a58]",
  },
];

export default function UserDeskHomePage() {
  return (
    <div className="space-y-6 pt-2">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-extrabold text-[var(--color-ink)]">
          Welcome to <span className="text-[#6f4df6]">Front Desk</span>
        </h1>
        <p className="mt-1.5 text-sm text-[var(--color-muted)]">
          Quick access to admissions, fee collection, and daily check-in/check-out attendance.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {DESK_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="glass-panel p-6 flex flex-col justify-between gap-5 no-underline hover:-translate-y-0.5 transition-transform"
            >
              <div className="flex items-start justify-between gap-3">
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${item.accent}`}>
                  <Icon size={20} />
                </div>
                <span className="w-8 h-8 rounded-full border border-[var(--color-rule)] bg-white/80 flex items-center justify-center text-[var(--color-ink)]">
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
