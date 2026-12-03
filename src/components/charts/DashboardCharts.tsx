"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const CHART_PALETTE = [
  "#2563eb",
  "#0f766e",
  "#d97706",
  "#475569",
  "#0284c7",
  "#16a34a",
];

export function RegistrationsBarChart({
  data,
}: {
  data: Array<{ date: string; count: number }>;
}) {
  if (data.length === 0) {
    return (
      <div className="h-[220px] flex items-center justify-center text-sm text-[var(--color-muted)]">
        No admission entries in this period.
      </div>
    );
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
          <Tooltip
            cursor={{ fill: "var(--color-paper-2)" }}
            contentStyle={{
              background: "var(--color-plate-solid)",
              color: "var(--color-ink)",
              border: "1px solid var(--color-rule-2)",
              borderRadius: 10,
              fontSize: 12,
            }}
          />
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
    return (
      <div className="h-[220px] flex items-center justify-center text-sm text-[var(--color-muted)]">
        {emptyLabel}
      </div>
    );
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
            innerRadius={50}
            outerRadius={82}
            paddingAngle={3}
            cornerRadius={4}
          >
            {data.map((_, idx) => (
              <Cell key={idx} fill={CHART_PALETTE[idx % CHART_PALETTE.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(val) => `₹${Number(val ?? 0).toLocaleString("en-IN")}`}
            contentStyle={{
              background: "var(--color-plate-solid)",
              color: "var(--color-ink)",
              border: "1px solid var(--color-rule-2)",
              borderRadius: 10,
              fontSize: 12,
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
