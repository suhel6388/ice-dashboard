"use client";

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const CHART_PALETTE = [
  "#6366F1",
  "#22C55E",
  "#F59E0B",
  "#38BDF8",
  "#A855F7",
  "#EC4899",
];

const STATUS_COLORS: Record<string, string> = {
  Paid: "#22C55E",
  Pending: "#F59E0B",
  Overdue: "#EF4444",
};

const TOOLTIP_STYLE = {
  background: "var(--color-paper-2)",
  color: "var(--color-ink)",
  border: "1px solid var(--color-rule-2)",
  borderRadius: 10,
  fontSize: 12,
};

function EmptyChart({ label }: { label: string }) {
  return (
    <div className="h-[240px] flex items-center justify-center text-xs text-[var(--color-muted)] border border-dashed border-[var(--color-rule)] rounded-[10px]">
      {label}
    </div>
  );
}

// 1. Monthly Fee Collection — Column/Bar chart
export function MonthlyFeeBarChart({
  data,
}: {
  data: Array<{ label: string; amount: number }>;
}) {
  if (!data || data.every((d) => d.amount === 0)) {
    return <EmptyChart label="No fee collections recorded in this window." />;
  }
  return (
    <div className="w-full h-[240px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -8, bottom: 0 }}>
          <CartesianGrid stroke="var(--color-rule)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: "var(--color-muted)" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "var(--color-muted)" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `₹${Math.round(Number(v) / 1000)}k`}
          />
          <Tooltip
            cursor={{ fill: "var(--color-paper-3)" }}
            formatter={(val) => `₹${Number(val ?? 0).toLocaleString("en-IN")}`}
            contentStyle={TOOLTIP_STYLE}
          />
          <Bar
            dataKey="amount"
            name="Fee Collection"
            fill="#6366F1"
            radius={[6, 6, 0, 0]}
            barSize={26}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// 2. Revenue vs Expenses — Comparative Column Chart
export function RevenueExpensesChart({
  data,
}: {
  data: Array<{ label: string; revenue: number; expenses: number }>;
}) {
  if (!data || data.every((d) => d.revenue === 0 && d.expenses === 0)) {
    return <EmptyChart label="No revenue or expense activity in this window." />;
  }
  return (
    <div className="w-full h-[240px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -8, bottom: 0 }}>
          <CartesianGrid stroke="var(--color-rule)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: "var(--color-muted)" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "var(--color-muted)" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `₹${Math.round(Number(v) / 1000)}k`}
          />
          <Tooltip
            cursor={{ fill: "var(--color-paper-3)" }}
            formatter={(val) => `₹${Number(val ?? 0).toLocaleString("en-IN")}`}
            contentStyle={TOOLTIP_STYLE}
          />
          <Legend wrapperStyle={{ fontSize: 11, color: "var(--color-muted)" }} />
          <Bar dataKey="revenue" name="Revenue" fill="#22C55E" radius={[5, 5, 0, 0]} barSize={16} />
          <Bar dataKey="expenses" name="Expenses" fill="#EF4444" radius={[5, 5, 0, 0]} barSize={16} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// 3. Student Enrollment Trends — Line Chart
export function EnrollmentTrendLineChart({
  data,
}: {
  data: Array<{ label: string; admissions: number }>;
}) {
  if (!data || data.every((d) => d.admissions === 0)) {
    return <EmptyChart label="No enrollment records in this window." />;
  }
  return (
    <div className="w-full h-[240px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 14, left: -18, bottom: 0 }}>
          <CartesianGrid stroke="var(--color-rule)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: "var(--color-muted)" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: "var(--color-muted)" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip contentStyle={TOOLTIP_STYLE} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Line
            type="monotone"
            dataKey="admissions"
            name="Admissions"
            stroke="#6366F1"
            strokeWidth={2.5}
            dot={{ r: 4, fill: "#6366F1", strokeWidth: 0 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

// 4. Student Distribution by Course — Donut Chart
export function CourseDonutChart({
  data,
}: {
  data: Array<{ name: string; value: number }>;
}) {
  if (!data || data.length === 0) {
    return <EmptyChart label="No enrolled students to group by course." />;
  }
  return (
    <div className="w-full h-[240px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="46%"
            innerRadius={50}
            outerRadius={78}
            paddingAngle={3}
            cornerRadius={4}
          >
            {data.map((_, idx) => (
              <Cell key={idx} fill={CHART_PALETTE[idx % CHART_PALETTE.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(val) => `${Number(val ?? 0)} students`}
            contentStyle={TOOLTIP_STYLE}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

// 5. Fee Payment Status — Paid, Pending, Overdue
export function FeeStatusChart({
  data,
}: {
  data: Array<{ name: string; value: number; count: number }>;
}) {
  if (!data || data.every((d) => d.value === 0)) {
    return <EmptyChart label="No installment payment breakdown available." />;
  }
  return (
    <div className="w-full h-[240px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="46%"
            innerRadius={50}
            outerRadius={78}
            paddingAngle={3}
            cornerRadius={4}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={STATUS_COLORS[entry.name] ?? "#6366F1"} />
            ))}
          </Pie>
          <Tooltip
            formatter={(val, name, item) => [
              `₹${Number(val ?? 0).toLocaleString("en-IN")} (${item?.payload?.count ?? 0} inst.)`,
              String(name),
            ]}
            contentStyle={TOOLTIP_STYLE}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

// 6. Course-wise Student Distribution — Bar Chart
export function CourseBarChart({
  data,
}: {
  data: Array<{ course: string; students: number; collected: number }>;
}) {
  if (!data || data.length === 0) {
    return <EmptyChart label="No course distribution data yet." />;
  }
  return (
    <div className="w-full h-[240px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid stroke="var(--color-rule)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="course"
            tick={{ fontSize: 11, fill: "var(--color-muted)" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: "var(--color-muted)" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip cursor={{ fill: "var(--color-paper-3)" }} contentStyle={TOOLTIP_STYLE} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Bar
            dataKey="students"
            name="Students Enrolled"
            fill="#38BDF8"
            radius={[6, 6, 0, 0]}
            barSize={26}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// Legacy exports kept for FeesWorkspace and ExpensesWorkspace
export function RegistrationsBarChart({
  data,
}: {
  data: Array<{ date: string; count: number }>;
}) {
  if (data.length === 0) {
    return <EmptyChart label="No admission entries in this period." />;
  }
  return (
    <div className="w-full h-[220px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid stroke="var(--color-rule)" strokeDasharray="4 4" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: "var(--color-muted)" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: "var(--color-muted)" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip cursor={{ fill: "var(--color-paper-3)" }} contentStyle={TOOLTIP_STYLE} />
          <Bar
            dataKey="count"
            name="Admissions"
            fill="var(--color-accent)"
            radius={[6, 6, 0, 0]}
            barSize={18}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BreakdownPieChart({
  data,
  emptyLabel,
}: {
  data: Array<{ name: string; value: number }>;
  emptyLabel: string;
}) {
  if (data.length === 0) {
    return <EmptyChart label={emptyLabel} />;
  }
  return (
    <div className="w-full h-[220px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={48}
            outerRadius={78}
            paddingAngle={3}
            cornerRadius={4}
          >
            {data.map((_, idx) => (
              <Cell key={idx} fill={CHART_PALETTE[idx % CHART_PALETTE.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(val) => `₹${Number(val ?? 0).toLocaleString("en-IN")}`}
            contentStyle={TOOLTIP_STYLE}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
