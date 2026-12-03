"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, CreditCard, Send } from "lucide-react";
import { SUBSCRIPTION_PLANS } from "@/lib/plans";
import { formatDateISO, formatINR } from "@/lib/constants";
import { ErrorBanner, TableSkeleton } from "@/components/ui/DataState";

interface InstituteSubscriptionInfo {
  institute: {
    id: string;
    name: string;
    email: string | null;
    phone: string;
    studentPrefix: string;
    receiptPrefix: string;
  };
  subscription: {
    planCode: string;
    status: string;
    startsAt: string;
    endsAt: string;
    priceInr: number;
    maxStudents: number | null;
    maxStaff: number | null;
  } | null;
  subscriptionValid: boolean;
  usage: {
    students: number;
    staff: number;
    receipts: number;
  };
}

export default function SubscriptionPage() {
  const [data, setData] = useState<InstituteSubscriptionInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedPlan, setSelectedPlan] = useState<string>("");
  const [contactName, setContactName] = useState("");
  const [phone, setPhone] = useState("");
  const [expectedStudents, setExpectedStudents] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sentNotice, setSentNotice] = useState<string | null>(null);

  const loadInfo = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/institute");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to load subscription.");
      setData(json);
      if (json.institute?.phone) setPhone(json.institute.phone);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load plan status.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInfo();
  }, [loadInfo]);

  async function handleRequestUpgrade(e: React.FormEvent) {
    e.preventDefault();
    if (!data?.institute) return;
    setSending(true);
    setSentNotice(null);
    setError(null);
    try {
      const res = await fetch("/api/sales-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instituteName: data.institute.name,
          contactName: contactName.trim() || "Institute Admin",
          email: data.institute.email || "admin@institute.local",
          phone: phone.trim(),
          expectedStudents: expectedStudents ? Number(expectedStudents) : undefined,
          branchesCount: 1,
          message:
            (selectedPlan ? `Requested plan: ${selectedPlan}. ` : "") +
            (message.trim() || "Please upgrade or extend our institute subscription."),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Could not submit upgrade request.");
      setSentNotice(
        "Request sent to Institute Manager Super Admin team. Your subscription will be updated shortly."
      );
      setMessage("");
      setSelectedPlan("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed.");
    } finally {
      setSending(false);
    }
  }

  if (loading) return <TableSkeleton rows={4} cols={4} />;
  if (error && !data) return <ErrorBanner message={error} onRetry={loadInfo} />;

  const sub = data?.subscription;

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-[var(--color-rule)]">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[var(--color-accent-soft)] text-[var(--color-accent)] text-xs font-semibold mb-2">
          <CreditCard size={14} />
          Subscription &amp; Quotas
        </span>
        <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold">
          {data?.institute.name} Plan
        </h1>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          Inspect your active billing cycle, seat limits, or request a 1, 3, 6, 12 month or custom plan upgrade.
        </p>
      </div>

      {/* Current Plan Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="sheet-surface p-4">
          <div className="text-xs text-[var(--color-muted)]">Current Plan</div>
          <div className="mt-1 text-lg font-bold text-[var(--color-accent)]">
            {sub?.planCode ?? "None"}
          </div>
          <div className="text-xs text-[var(--color-muted)]">
            Status: {data?.subscriptionValid ? sub?.status : "Inactive / Expired"}
          </div>
        </div>
        <div className="sheet-surface p-4">
          <div className="text-xs text-[var(--color-muted)]">Valid Until</div>
          <div className="mt-1 text-lg font-bold font-[family-name:var(--font-outlier)]">
            {sub ? formatDateISO(sub.endsAt) : "—"}
          </div>
        </div>
        <div className="sheet-surface p-4">
          <div className="text-xs text-[var(--color-muted)]">Students Used</div>
          <div className="mt-1 text-lg font-bold num">
            {data?.usage.students ?? 0} / {sub?.maxStudents ?? "Unlimited"}
          </div>
        </div>
        <div className="sheet-surface p-4">
          <div className="text-xs text-[var(--color-muted)]">Staff Logins Used</div>
          <div className="mt-1 text-lg font-bold num">
            {data?.usage.staff ?? 0} / {sub?.maxStaff ?? "Unlimited"}
          </div>
        </div>
      </div>

      {/* Plan Comparison */}
      <div>
        <h2 className="text-lg font-bold mb-3">Available Subscription Plans</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {SUBSCRIPTION_PLANS.map((plan) => {
            const isCurrent = sub?.planCode === plan.code;
            const isCustom = plan.code === "CUSTOM";
            return (
              <div
                key={plan.code}
                className={`sheet-surface p-4 flex flex-col justify-between ${
                  plan.highlight ? "border-[var(--color-accent)]" : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-bold text-sm">{plan.name}</div>
                    {isCurrent && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-[5px] bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                        Current
                      </span>
                    )}
                  </div>
                  <div className="mt-2 text-2xl font-bold num">
                    {plan.priceInr !== null ? formatINR(plan.priceInr) : "Custom"}
                  </div>
                  <div className="text-xs text-[var(--color-muted)] mt-0.5">{plan.durationLabel}</div>
                  <ul className="mt-3 space-y-1.5 text-xs text-[var(--color-ink-2)]">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-1.5">
                        <Check size={13} className="text-[var(--color-success)] shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedPlan(plan.name);
                    setMessage(
                      isCustom
                        ? "We would like a custom multi-branch plan for our institute."
                        : `Please upgrade our institute to the ${plan.name} plan.`
                    );
                  }}
                  className={isCurrent ? "btn-quiet w-full mt-4 text-xs" : "btn-primary w-full mt-4 text-xs"}
                >
                  {isCustom ? "Contact Sales" : "Request Upgrade"}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Request Upgrade / Contact Sales Form */}
      <div className="sheet-surface p-6 max-w-2xl">
        <h2 className="text-lg font-bold pb-3 border-b border-[var(--color-rule)]">
          Submit Upgrade or Custom Sales Request
        </h2>
        <form onSubmit={handleRequestUpgrade} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="req-name" className="block text-xs text-[var(--color-muted)] mb-1">
                Contact Name *
              </label>
              <input
                id="req-name"
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Director / Principal"
                className="field-input"
              />
            </div>
            <div>
              <label htmlFor="req-phone" className="block text-xs text-[var(--color-muted)] mb-1">
                Phone *
              </label>
              <input
                id="req-phone"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="field-input"
              />
            </div>
            <div>
              <label htmlFor="req-stu" className="block text-xs text-[var(--color-muted)] mb-1">
                Expected Students
              </label>
              <input
                id="req-stu"
                type="number"
                min={1}
                value={expectedStudents}
                onChange={(e) => setExpectedStudents(e.target.value)}
                className="field-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="req-msg" className="block text-xs text-[var(--color-muted)] mb-1">
              Plan &amp; Notes *
            </label>
            <textarea
              id="req-msg"
              required
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell our Super Admin which plan (1, 3, 6, 12 month or custom) you want activated."
              className="field-input min-h-[84px]"
            />
          </div>

          {sentNotice && (
            <div role="status" className="well-surface p-3 text-sm text-[var(--color-success)]">
              {sentNotice}
            </div>
          )}
          {error && (
            <div role="alert" className="well-surface p-3 text-sm text-[var(--color-error)]">
              {error}
            </div>
          )}

          <button type="submit" disabled={sending} className="btn-primary">
            <Send size={15} />
            <span>{sending ? "Sending…" : "Send Request to Super Admin"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
