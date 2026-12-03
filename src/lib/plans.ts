export type PlanCode =
  | "MONTHLY_1"
  | "QUARTERLY_3"
  | "HALF_YEARLY_6"
  | "ANNUAL_12"
  | "CUSTOM";

export interface SubscriptionPlanMeta {
  code: PlanCode;
  name: string;
  durationLabel: string;
  durationMonths: number | null;
  priceInr: number | null;
  maxStudents: number | null;
  maxStaff: number | null;
  summary: string;
  features: string[];
  highlight?: boolean;
}

export const SUBSCRIPTION_PLANS: SubscriptionPlanMeta[] = [
  {
    code: "MONTHLY_1",
    name: "1 Month",
    durationLabel: "30 days",
    durationMonths: 1,
    priceInr: 999,
    maxStudents: 150,
    maxStaff: 3,
    summary: "Start managing admissions, serial receipts, and daily check-ins.",
    features: [
      "Up to 150 active students",
      "Up to 3 staff desk logins",
      "Auto serial fee receipts & PDF",
      "Daily check-in / check-out register",
    ],
  },
  {
    code: "QUARTERLY_3",
    name: "3 Months",
    durationLabel: "90 days",
    durationMonths: 3,
    priceInr: 2699,
    maxStudents: 350,
    maxStaff: 6,
    summary: "Ideal for term batches with installment tracking and Excel exports.",
    features: [
      "Up to 350 active students",
      "Up to 6 staff desk logins",
      "Installment schedules & overdue alerts",
      "Full Excel workbook exports",
    ],
  },
  {
    code: "HALF_YEARLY_6",
    name: "6 Months",
    durationLabel: "180 days",
    durationMonths: 6,
    priceInr: 4999,
    maxStudents: 750,
    maxStaff: 12,
    summary: "Built for growing institutes running morning through evening labs.",
    highlight: true,
    features: [
      "Up to 750 active students",
      "Up to 12 staff desk logins",
      "Role-based Admin & Staff permissions",
      "Expense ledger & course analytics",
    ],
  },
  {
    code: "ANNUAL_12",
    name: "12 Months",
    durationLabel: "365 days",
    durationMonths: 12,
    priceInr: 8999,
    maxStudents: 2000,
    maxStaff: 25,
    summary: "Full-year institute coverage with the lowest monthly rate.",
    features: [
      "Up to 2,000 active students",
      "Up to 25 staff desk logins",
      "All modules, PDFs & Excel reports",
      "Priority onboarding support",
    ],
  },
  {
    code: "CUSTOM",
    name: "Custom Plan",
    durationLabel: "Flexible term",
    durationMonths: null,
    priceInr: null,
    maxStudents: null,
    maxStaff: null,
    summary: "Multi-branch networks, custom limits, or dedicated database setup.",
    features: [
      "Unlimited or custom student caps",
      "Multiple branches under one group",
      "Dedicated onboarding & data migration",
      "Tailored billing cycle",
    ],
  },
];

export function getPlanMeta(code: PlanCode): SubscriptionPlanMeta {
  return (
    SUBSCRIPTION_PLANS.find((p) => p.code === code) ?? SUBSCRIPTION_PLANS[0]
  );
}
