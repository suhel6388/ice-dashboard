"use client";

import { useState } from "react";
import { Check, Send, X } from "lucide-react";
import { SUBSCRIPTION_PLANS, type SubscriptionPlanMeta } from "@/lib/plans";
import { formatINR } from "@/lib/constants";

export function SubscriptionPricing() {
  const [modalPlan, setModalPlan] = useState<SubscriptionPlanMeta | null>(null);
  const [instituteName, setInstituteName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [expectedStudents, setExpectedStudents] = useState("");
  const [branchesCount, setBranchesCount] = useState("1");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function openPlanModal(plan: SubscriptionPlanMeta) {
    setModalPlan(plan);
    setStatusMsg(null);
    setErrorMsg(null);
    setMessage(
      plan.code === "CUSTOM"
        ? "We need a custom plan for multi-branch operations and higher student capacity."
        : `Interested in activating the ${plan.name} subscription plan for our institute.`
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/sales-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instituteName: instituteName.trim(),
          contactName: contactName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          expectedStudents: expectedStudents ? Number(expectedStudents) : undefined,
          branchesCount: Number(branchesCount || 1),
          message: `[${modalPlan?.name ?? "Plan Inquiry"}] ${message.trim()}`,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Unable to submit request.");
      setStatusMsg(
        "Request received. Our Super Admin team will contact you to activate your institute workspace."
      );
      setInstituteName("");
      setContactName("");
      setEmail("");
      setPhone("");
      setExpectedStudents("");
      setBranchesCount("1");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not send inquiry.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className="pricing-grid">
        {SUBSCRIPTION_PLANS.map((plan) => {
          const isCustom = plan.code === "CUSTOM";
          return (
            <article
              key={plan.code}
              className={`plan-card ${plan.highlight ? "plan-card--featured" : ""}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-[var(--color-ink)]">{plan.name}</h3>
                  {plan.highlight && (
                    <span className="px-2 py-0.5 rounded-[5px] bg-[var(--color-accent-soft)] text-[var(--color-accent)] text-[11px] font-semibold">
                      Popular
                    </span>
                  )}
                </div>

                <div className="mt-3 flex items-baseline gap-1.5">
                  <span className="text-2xl font-bold num text-[var(--color-ink)]">
                    {plan.priceInr !== null ? formatINR(plan.priceInr) : "Custom"}
                  </span>
                </div>
                <p className="text-xs text-[var(--color-muted)] mt-0.5">{plan.durationLabel}</p>

                <p className="text-xs text-[var(--color-ink-2)] mt-3 leading-relaxed">
                  {plan.summary}
                </p>

                <ul className="mt-4 space-y-2 text-xs text-[var(--color-ink-2)] list-none p-0">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check size={14} className="text-[var(--color-success)] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => openPlanModal(plan)}
                className={plan.highlight ? "btn-primary w-full mt-5" : "btn-quiet w-full mt-5"}
              >
                {isCustom ? "Contact Sales" : "Select Plan"}
              </button>
            </article>
          );
        })}
      </div>

      {modalPlan && (
        <div
          className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center bg-[var(--color-scrim)] p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Request ${modalPlan.name}`}
        >
          <div className="w-full max-w-lg max-h-[90dvh] overflow-y-auto sheet-surface p-5 sm:p-7">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--color-rule)]">
              <div>
                <h3 className="text-lg font-bold text-[var(--color-ink)]">
                  {modalPlan.code === "CUSTOM"
                    ? "Contact Sales for Custom Plan"
                    : `Activate ${modalPlan.name} Plan`}
                </h3>
                <p className="text-xs text-[var(--color-muted)] mt-0.5">
                  Submit your institute details. Our team creates your tenant workspace and admin login.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close inquiry dialog"
                onClick={() => setModalPlan(null)}
                className="btn-quiet min-h-[34px] px-2.5"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="s-inst" className="block text-xs text-[var(--color-muted)] mb-1">
                    Institute Name *
                  </label>
                  <input
                    id="s-inst"
                    required
                    value={instituteName}
                    onChange={(e) => setInstituteName(e.target.value)}
                    placeholder="Bright Future Computer Centre"
                    className="field-input"
                  />
                </div>
                <div>
                  <label htmlFor="s-cname" className="block text-xs text-[var(--color-muted)] mb-1">
                    Your Name *
                  </label>
                  <input
                    id="s-cname"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Director / Principal"
                    className="field-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="s-email" className="block text-xs text-[var(--color-muted)] mb-1">
                    Email Address *
                  </label>
                  <input
                    id="s-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="field-input"
                  />
                </div>
                <div>
                  <label htmlFor="s-phone" className="block text-xs text-[var(--color-muted)] mb-1">
                    Phone Number *
                  </label>
                  <input
                    id="s-phone"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="field-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="s-stu" className="block text-xs text-[var(--color-muted)] mb-1">
                    Active Students
                  </label>
                  <input
                    id="s-stu"
                    type="number"
                    min={1}
                    value={expectedStudents}
                    onChange={(e) => setExpectedStudents(e.target.value)}
                    placeholder="250"
                    className="field-input"
                  />
                </div>
                <div>
                  <label htmlFor="s-br" className="block text-xs text-[var(--color-muted)] mb-1">
                    Branches
                  </label>
                  <input
                    id="s-br"
                    type="number"
                    min={1}
                    value={branchesCount}
                    onChange={(e) => setBranchesCount(e.target.value)}
                    className="field-input"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="s-msg" className="block text-xs text-[var(--color-muted)] mb-1">
                  Requirements *
                </label>
                <textarea
                  id="s-msg"
                  required
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="field-input min-h-[80px]"
                />
              </div>

              {statusMsg && (
                <div role="status" className="well-surface p-3 text-xs text-[var(--color-success)]">
                  {statusMsg}
                </div>
              )}
              {errorMsg && (
                <div role="alert" className="well-surface p-3 text-xs text-[var(--color-error)]">
                  {errorMsg}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalPlan(null)} className="btn-quiet">
                  Close
                </button>
                <button type="submit" disabled={submitting} className="btn-primary">
                  <Send size={14} />
                  <span>{submitting ? "Sending…" : "Submit Request"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
