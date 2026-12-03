"use client";

import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

export function TableSkeleton({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="sheet-surface p-4" aria-busy="true" aria-label="Loading records">
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div
            key={rIdx}
            className="grid gap-4 py-2.5 border-b border-[var(--color-rule)] last:border-b-0"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: cols }).map((__, cIdx) => (
              <div
                key={cIdx}
                className="h-4 bg-[var(--color-paper-2)] rounded-[6px]"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function KpiGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4" aria-busy="true">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="sheet-surface p-5 space-y-3">
          <div className="h-3.5 w-28 bg-[var(--color-paper-2)] rounded-[4px]" />
          <div className="h-8 w-36 bg-[var(--color-paper-2)] rounded-[6px]" />
          <div className="h-3 w-24 bg-[var(--color-paper-2)] rounded-[4px]" />
        </div>
      ))}
    </div>
  );
}

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="sheet-surface p-5 border-l-4 border-l-[var(--color-error)] flex flex-wrap items-center justify-between gap-4"
    >
      <div>
        <p className="font-[family-name:var(--font-display)] font-semibold text-sm text-[var(--color-error)]">
          Could not load records
        </p>
        <p className="text-sm text-[var(--color-ink-2)] mt-0.5">{message}</p>
      </div>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-quiet">
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="sheet-surface p-8 text-left">
      <h3 className="font-[family-name:var(--font-display)] font-semibold text-lg text-[var(--color-ink)]">
        {title}
      </h3>
      <p className="mt-1 text-sm text-[var(--color-muted)] max-w-[52ch]">{description}</p>
      {actionLabel && onAction && (
        <div className="mt-4">
          <button type="button" onClick={onAction} className="btn-primary">
            {actionLabel}
          </button>
        </div>
      )}
    </div>
  );
}

export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger";

const TONE_MAP: Record<BadgeTone, string> = {
  neutral: "bg-[var(--color-paper-2)] text-[var(--color-ink-2)] border-[var(--color-rule)]",
  accent: "bg-[var(--color-accent-soft)] text-[var(--color-accent)] border-transparent",
  success: "bg-[var(--color-success-soft)] text-[var(--color-success)] border-transparent",
  warning: "bg-[var(--color-warning-soft)] text-[var(--color-warning)] border-transparent",
  danger: "bg-[var(--color-error-soft)] text-[var(--color-error)] border-transparent",
};

export function StatusBadge({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: BadgeTone;
}) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-[7px] border text-xs font-semibold whitespace-nowrap ${TONE_MAP[tone]}`}
    >
      {label}
    </span>
  );
}

function MiniSparkline({ data, strokeColor }: { data: number[]; strokeColor: string }) {
  if (!data || data.length < 2) return null;
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const span = Math.max(1, max - min);
  const w = 84;
  const h = 28;
  const points = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / span) * (h - 6) - 3;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" className="shrink-0">
      <polyline
        fill="none"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

export interface KpiCardProps {
  label: string;
  value: string;
  icon: ReactNode;
  growthPct?: number | null;
  comparisonLabel?: string;
  invertTrend?: boolean;
  sparkline?: number[];
  tone?: BadgeTone;
}

export function KpiCard({
  label,
  value,
  icon,
  growthPct,
  comparisonLabel,
  invertTrend = false,
  sparkline,
  tone = "accent",
}: KpiCardProps) {
  const hasGrowth = growthPct !== undefined && growthPct !== null;
  const isUp = hasGrowth && growthPct > 0;
  const isDown = hasGrowth && growthPct < 0;

  let trendTone: BadgeTone = "neutral";
  if (hasGrowth && growthPct !== 0) {
    const positiveMeaning = invertTrend ? isDown : isUp;
    trendTone = positiveMeaning ? "success" : "danger";
  }

  const sparkStroke =
    tone === "success"
      ? "var(--color-success)"
      : tone === "warning"
        ? "var(--color-warning)"
        : tone === "danger"
          ? "var(--color-error)"
          : "var(--color-accent)";

  return (
    <div className="sheet-surface p-5 flex flex-col justify-between gap-3 transition-colors hover:border-[var(--color-rule-2)]">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-[var(--color-muted)]">{label}</span>
        <span className="w-8 h-8 rounded-[9px] bg-[var(--color-paper-2)] border border-[var(--color-rule)] text-[var(--color-accent)] flex items-center justify-center shrink-0">
          {icon}
        </span>
      </div>

      <div className="flex items-end justify-between gap-2">
        <div className="font-[family-name:var(--font-display)] text-2xl font-bold num text-[var(--color-ink)] leading-tight">
          {value}
        </div>
        {sparkline && sparkline.length >= 2 && (
          <MiniSparkline data={sparkline} strokeColor={sparkStroke} />
        )}
      </div>

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--color-rule)] text-xs">
        {hasGrowth ? (
          <span
            className={`inline-flex items-center gap-0.5 font-semibold num ${
              trendTone === "success"
                ? "text-[var(--color-success)]"
                : trendTone === "danger"
                  ? "text-[var(--color-error)]"
                  : "text-[var(--color-muted)]"
            }`}
          >
            {isUp ? (
              <ArrowUpRight size={13} />
            ) : isDown ? (
              <ArrowDownRight size={13} />
            ) : (
              <Minus size={13} />
            )}
            <span>
              {growthPct > 0 ? `+${growthPct}%` : `${growthPct}%`}
            </span>
          </span>
        ) : (
          <span className="text-[var(--color-muted)]">Live balance</span>
        )}
        <span className="text-[var(--color-muted)] truncate">
          {comparisonLabel ?? "vs prev month"}
        </span>
      </div>
    </div>
  );
}
