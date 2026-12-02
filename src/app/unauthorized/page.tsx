import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <main className="min-h-screen bg-[var(--color-paper)] flex items-center justify-center p-6">
      <div className="max-w-md w-full sheet-surface p-8">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[var(--color-ink)]">
          Access restricted
        </h1>
        <p className="mt-3 text-[var(--color-ink-2)]">
          Your signed-in role does not have permission to open this workspace.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/login" className="btn-primary">
            Switch account
          </Link>
          <Link href="/" className="btn-quiet">
            Return home
          </Link>
        </div>
      </div>
    </main>
  );
}
