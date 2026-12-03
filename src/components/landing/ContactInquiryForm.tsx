"use client";

import { useState } from "react";
import { Send } from "lucide-react";

export function ContactInquiryForm() {
  const [instituteName, setInstituteName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/sales-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instituteName: instituteName.trim(),
          contactName: contactName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          branchesCount: 1,
          message: message.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Unable to submit inquiry.");

      setStatusMsg("Message sent. Our team will contact you shortly to onboard your institute.");
      setInstituteName("");
      setContactName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not submit message.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="sheet-surface p-5 sm:p-7 space-y-4">
      <div>
        <h3 className="text-lg font-bold text-[var(--color-ink)]">Send us a message</h3>
        <p className="text-xs text-[var(--color-muted)] mt-1">
          Ask about setup, custom multi-branch pricing, or data migration.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="c-inst" className="block text-xs text-[var(--color-muted)] mb-1">
            Institute Name *
          </label>
          <input
            id="c-inst"
            required
            value={instituteName}
            onChange={(e) => setInstituteName(e.target.value)}
            placeholder="Apex Computer Centre"
            className="field-input"
          />
        </div>
        <div>
          <label htmlFor="c-name" className="block text-xs text-[var(--color-muted)] mb-1">
            Your Name *
          </label>
          <input
            id="c-name"
            required
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            placeholder="Director Name"
            className="field-input"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="c-email" className="block text-xs text-[var(--color-muted)] mb-1">
            Email Address *
          </label>
          <input
            id="c-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@yourinstitute.in"
            className="field-input"
          />
        </div>
        <div>
          <label htmlFor="c-phone" className="block text-xs text-[var(--color-muted)] mb-1">
            Phone / WhatsApp *
          </label>
          <input
            id="c-phone"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
            className="field-input"
          />
        </div>
      </div>

      <div>
        <label htmlFor="c-msg" className="block text-xs text-[var(--color-muted)] mb-1">
          Message *
        </label>
        <textarea
          id="c-msg"
          required
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your courses, student volume, or preferred plan."
          className="field-input min-h-[84px]"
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

      <button type="submit" disabled={submitting} className="btn-primary w-full">
        <Send size={15} />
        <span>{submitting ? "Sending…" : "Send Message"}</span>
      </button>
    </form>
  );
}
