"use client";

export function TableSkeleton({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="sheet-surface p-4" aria-busy="true" aria-label="Loading records">
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div
            key={rIdx}
            className="grid gap-4 py-2.5 border-b border-[var(--color-rule)]"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: cols }).map((__, cIdx) => (
              <div
                key={cIdx}
                className="h-4 bg-[var(--color-paper-2)] rounded-[2px]"
              />
            ))}
          </div>
        ))}
      </div>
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
