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
  "oklch(53% 0.15 38)",
  "oklch(16% 0.006 60)",
  "oklch(46% 0.01 60)",
  "oklch(50% 0.12 150)",
  "oklch(62% 0.12 75)",
  "oklch(34% 0.01 60)",
];

export function RegistrationsBarChart({
  data,
}: {
  data: Array<{ date: string; count: number }>;
}) {
  if (data.length === 0) {
    return (
      <div className="h-[240px] flex items-center justify-center text-sm text-[var(--color-muted)]">
        No admission entries in this period.
      </div>
    );
  }

  return (
    <div className="w-full h-[240px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid stroke="oklch(81% 0.012 80)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: "oklch(46% 0.01 60)" }}
            axisLine={{ stroke: "oklch(16% 0.006 60)" }}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: "oklch(46% 0.01 60)" }}
            axisLine={{ stroke: "oklch(16% 0.006 60)" }}
          />
          <Tooltip
            contentStyle={{
              background: "oklch(99.5% 0.003 82)",
              border: "2px solid oklch(16% 0.006 60)",
              borderRadius: 0,
              fontSize: 12,
            }}
          />
          <Bar dataKey="count" name="Admissions" fill="oklch(53% 0.15 38)" />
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
      <div className="h-[240px] flex items-center justify-center text-sm text-[var(--color-muted)]">
        {emptyLabel}
      </div>
    );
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
            cy="50%"
            innerRadius={48}
            outerRadius={82}
            paddingAngle={2}
          >
            {data.map((_, idx) => (
              <Cell key={idx} fill={CHART_PALETTE[idx % CHART_PALETTE.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(val) => `₹${Number(val ?? 0).toLocaleString("en-IN")}`}
            contentStyle={{
              background: "oklch(99.5% 0.003 82)",
              border: "2px solid oklch(16% 0.006 60)",
              borderRadius: 0,
              fontSize: 12,
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
