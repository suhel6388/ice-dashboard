"use client";

import { useCallback, useEffect, useState } from "react";
import { Building2, Plus, RefreshCw, ShieldCheck, Sparkles, X } from "lucide-react";
import { SUBSCRIPTION_PLANS, type PlanCode as SubscriptionPlanCode } from "@/lib/plans";
import { formatDateISO, formatINR } from "@/lib/constants";
import { EmptyState, ErrorBanner, TableSkeleton } from "@/components/ui/DataState";

interface InstituteRow {
  id: string;
  name: string;
  slug: string;
  email: string | null;
  phone: string;
  address: string;
  studentPrefix: string;
  receiptPrefix: string;
  isActive: boolean;
  createdAt: string;
  currentSubscription: {
    id: string;
    planCode: SubscriptionPlanCode;
    status: "TRIAL" | "ACTIVE" | "EXPIRED" | "SUSPENDED";
    startsAt: string;
    endsAt: string;
    priceInr: number;
    maxStudents: number | null;
    maxStaff: number | null;
    notes: string | null;
  } | null;
  subscriptionValid: boolean;
  _count: {
    students: number;
    users: number;
    fees: number;
  };
}

interface SalesLeadRow {
  id: string;
  instituteName: string;
  contactName: string;
  email: string;
  phone: string;
  expectedStudents: number | null;
  branchesCount: number | null;
  message: string;
  status: "NEW" | "CONTACTED" | "CONVERTED" | "CLOSED";
  createdAt: string;
  institute: { id: string; name: string } | null;
}

export function SuperAdminWorkspace() {
  const [tab, setTab] = useState<"institutes" | "leads">("institutes");
  const [institutes, setInstitutes] = useState<InstituteRow[]>([]);
  const [leads, setLeads] = useState<SalesLeadRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Create Institute Drawer
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: "",
    slug: "",
    email: "",
    phone: "",
    address: "",
    studentPrefix: "STU",
    receiptPrefix: "REC",
    planCode: "MONTHLY_1" as SubscriptionPlanCode,
    durationDays: "30",
    adminName: "",
    adminEmail: "",
    adminPassword: "",
  });

  // Upgrade Subscription Modal
  const [upgradeTarget, setUpgradeTarget] = useState<InstituteRow | null>(null);
  const [upgrading, setUpgrading] = useState(false);
  const [upgradeForm, setUpgradeForm] = useState({
    planCode: "ANNUAL_12" as SubscriptionPlanCode,
    status: "ACTIVE" as "ACTIVE" | "TRIAL" | "EXPIRED" | "SUSPENDED",
    durationDays: "365",
    priceInr: "8999",
    maxStudents: "2000",
    maxStaff: "25",
    notes: "",
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [instRes, leadsRes] = await Promise.all([
        fetch("/api/super-admin/institutes"),
        fetch("/api/sales-inquiry"),
      ]);
      const instJson = await instRes.json();
      const leadsJson = await leadsRes.json();
      if (!instRes.ok) throw new Error(instJson.error ?? "Failed to load institutes.");
      if (!leadsRes.ok) throw new Error(leadsJson.error ?? "Failed to load leads.");
      setInstitutes(instJson.institutes ?? []);
      setLeads(leadsJson.leads ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load SaaS overview.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  function openUpgradeModal(inst: InstituteRow) {
    const defaultPlan = SUBSCRIPTION_PLANS.find((p) => p.code === "ANNUAL_12")!;
    setUpgradeTarget(inst);
    setUpgradeForm({
      planCode: defaultPlan.code,
      status: "ACTIVE",
      durationDays: String((defaultPlan.durationMonths ?? 12) * 30),
      priceInr: String(defaultPlan.priceInr ?? 0),
      maxStudents: defaultPlan.maxStudents ? String(defaultPlan.maxStudents) : "",
      maxStaff: defaultPlan.maxStaff ? String(defaultPlan.maxStaff) : "",
      notes: "",
    });
  }

  function handleUpgradePlanSelect(code: SubscriptionPlanCode) {
    const meta = SUBSCRIPTION_PLANS.find((p) => p.code === code);
    setUpgradeForm((prev) => ({
      ...prev,
      planCode: code,
      durationDays: meta?.durationMonths ? String(meta.durationMonths * 30) : "365",
      priceInr: meta?.priceInr !== null && meta?.priceInr !== undefined ? String(meta.priceInr) : "0",
      maxStudents: meta?.maxStudents ? String(meta.maxStudents) : "",
      maxStaff: meta?.maxStaff ? String(meta.maxStaff) : "",
    }));
  }

  async function handleCreateSubmit(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/super-admin/institutes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: createForm.name,
          slug: createForm.slug,
          email: createForm.email,
          phone: createForm.phone,
          address: createForm.address,
          studentPrefix: createForm.studentPrefix,
          receiptPrefix: createForm.receiptPrefix,
          planCode: createForm.planCode,
          durationDays: Number(createForm.durationDays || 30),
          adminName: createForm.adminName,
          adminEmail: createForm.adminEmail,
          adminPassword: createForm.adminPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to create institute.");

      setNotice(`Onboarded "${json.institute.name}" with active subscription and admin login.`);
      setCreateOpen(false);
      setCreateForm({
        name: "",
        slug: "",
        email: "",
        phone: "",
        address: "",
        studentPrefix: "STU",
        receiptPrefix: "REC",
        planCode: "MONTHLY_1",
        durationDays: "30",
        adminName: "",
        adminEmail: "",
        adminPassword: "",
      });
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create institute.");
    } finally {
      setCreating(false);
    }
  }

  async function handleUpgradeSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!upgradeTarget) return;
    setUpgrading(true);
    setError(null);
    try {
      const res = await fetch("/api/super-admin/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instituteId: upgradeTarget.id,
          planCode: upgradeForm.planCode,
          status: upgradeForm.status,
          durationDays: Number(upgradeForm.durationDays || 30),
          priceInr: Number(upgradeForm.priceInr || 0),
          maxStudents: upgradeForm.maxStudents ? Number(upgradeForm.maxStudents) : null,
          maxStaff: upgradeForm.maxStaff ? Number(upgradeForm.maxStaff) : null,
          notes: upgradeForm.notes.trim() || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to upgrade subscription.");

      setNotice(`Updated subscription for "${upgradeTarget.name}" (${upgradeForm.planCode}).`);
      setUpgradeTarget(null);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update subscription.");
    } finally {
      setUpgrading(false);
    }
  }

  async function handleToggleInstituteStatus(inst: InstituteRow) {
    try {
      const res = await fetch("/api/super-admin/institutes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instituteId: inst.id,
          isActive: !inst.isActive,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to update institute status.");
      setNotice(`${inst.name} is now ${!inst.isActive ? "Active" : "Suspended"}.`);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Status update failed.");
    }
  }

  async function handleLeadStatusChange(
    id: string,
    status: "NEW" | "CONTACTED" | "CONVERTED" | "CLOSED"
  ) {
    try {
      const res = await fetch("/api/sales-inquiry", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to update lead.");
      setNotice(`Updated inquiry status to ${status}.`);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lead update failed.");
    }
  }

  const activeInstitutes = institutes.filter((i) => i.isActive && i.subscriptionValid).length;
  const totalStudents = institutes.reduce((sum, i) => sum + i._count.students, 0);
  const newLeads = leads.filter((l) => l.status === "NEW").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-[var(--color-rule)]">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[var(--color-accent-soft)] text-[var(--color-accent)] text-xs font-semibold mb-2">
            <ShieldCheck size={14} />
            Platform Super Admin
          </span>
          <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-[var(--color-ink)]">
            Institute Manager Control Center
          </h1>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Onboard institutes, upgrade 1, 3, 6, or 12 month and custom plans, and handle sales inquiries.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={loadAll} className="btn-quiet">
            <RefreshCw size={15} />
            <span>Refresh</span>
          </button>
          <button type="button" onClick={() => setCreateOpen(true)} className="btn-primary">
            <Plus size={16} />
            <span>New institute</span>
          </button>
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="sheet-surface p-4">
          <div className="text-xs text-[var(--color-muted)]">Total Institutes</div>
          <div className="mt-1 text-2xl font-bold num">{institutes.length}</div>
        </div>
        <div className="sheet-surface p-4">
          <div className="text-xs text-[var(--color-muted)]">Active Subscriptions</div>
          <div className="mt-1 text-2xl font-bold num text-[var(--color-success)]">
            {activeInstitutes}
          </div>
        </div>
        <div className="sheet-surface p-4">
          <div className="text-xs text-[var(--color-muted)]">Students Hosted</div>
          <div className="mt-1 text-2xl font-bold num">{totalStudents}</div>
        </div>
        <div className="sheet-surface p-4">
          <div className="text-xs text-[var(--color-muted)]">New Sales Leads</div>
          <div className="mt-1 text-2xl font-bold num text-[var(--color-accent)]">{newLeads}</div>
        </div>
      </div>

      {notice && (
        <div role="status" className="well-surface px-4 py-3 text-sm text-[var(--color-ink)]">
          {notice}
        </div>
      )}

      {error && <ErrorBanner message={error} onRetry={loadAll} />}

      {/* Tab switcher */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab("institutes")}
          className={tab === "institutes" ? "btn-primary" : "btn-quiet"}
        >
          <Building2 size={15} />
          <span>Institutes ({institutes.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("leads")}
          className={tab === "leads" ? "btn-primary" : "btn-quiet"}
        >
          <Sparkles size={15} />
          <span>Sales Leads ({leads.length})</span>
        </button>
      </div>

      {loading ? (
        <TableSkeleton rows={5} cols={6} />
      ) : tab === "institutes" ? (
        institutes.length === 0 ? (
          <EmptyState
            title="No institutes created yet"
            description="Create your first tenant institute to provision an admin login and subscription."
            actionLabel="Create institute"
            onAction={() => setCreateOpen(true)}
          />
        ) : (
          <div className="sheet-surface overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--color-rule-2)]">
                  <th className="py-3 px-4 text-xs font-semibold text-[var(--color-muted)]">
                    Institute
                  </th>
                  <th className="py-3 px-4 text-xs font-semibold text-[var(--color-muted)]">
                    Contact
                  </th>
                  <th className="py-3 px-4 text-xs font-semibold text-[var(--color-muted)]">
                    Usage
                  </th>
                  <th className="py-3 px-4 text-xs font-semibold text-[var(--color-muted)]">
                    Subscription Plan
                  </th>
                  <th className="py-3 px-4 text-xs font-semibold text-[var(--color-muted)]">
                    Valid Until
                  </th>
                  <th className="py-3 px-4 text-xs font-semibold text-[var(--color-muted)] text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {institutes.map((inst) => (
                  <tr
                    key={inst.id}
                    className="border-t border-[var(--color-rule)] hover:bg-[var(--color-paper-2)]"
                  >
                    <td className="py-3 px-4">
                      <div className="font-semibold text-sm text-[var(--color-ink)]">{inst.name}</div>
                      <div className="text-xs font-[family-name:var(--font-outlier)] text-[var(--color-muted)]">
                        {inst.slug} ({inst.studentPrefix} / {inst.receiptPrefix})
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-[var(--color-ink-2)]">
                      <div>{inst.phone}</div>
                      <div className="text-[var(--color-muted)]">{inst.email ?? "No email"}</div>
                    </td>
                    <td className="py-3 px-4 text-xs font-[family-name:var(--font-outlier)]">
                      <div>{inst._count.students} students</div>
                      <div>
                        {inst._count.users} users, {inst._count.fees} receipts
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-[6px] font-semibold ${
                          inst.subscriptionValid && inst.isActive
                            ? "bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
                            : "bg-[var(--color-paper-3)] text-[var(--color-error)]"
                        }`}
                      >
                        {inst.currentSubscription?.planCode ?? "NONE"} (
                        {inst.isActive ? inst.currentSubscription?.status ?? "EXPIRED" : "SUSPENDED"})
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs font-[family-name:var(--font-outlier)]">
                      {inst.currentSubscription
                        ? formatDateISO(inst.currentSubscription.endsAt)
                        : "—"}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => openUpgradeModal(inst)}
                          className="btn-primary min-h-[32px] px-3 text-xs"
                        >
                          Upgrade Plan
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleInstituteStatus(inst)}
                          className="btn-quiet min-h-[32px] px-3 text-xs"
                        >
                          {inst.isActive ? "Suspend" : "Activate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : leads.length === 0 ? (
        <EmptyState
          title="No custom sales inquiries yet"
          description="Leads submitted from the pricing page or institute dashboards appear here."
        />
      ) : (
        <div className="sheet-surface overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--color-rule-2)]">
                <th className="py-3 px-4 text-xs font-semibold text-[var(--color-muted)]">
                  Institute &amp; Contact
                </th>
                <th className="py-3 px-4 text-xs font-semibold text-[var(--color-muted)]">
                  Scale
                </th>
                <th className="py-3 px-4 text-xs font-semibold text-[var(--color-muted)]">
                  Message
                </th>
                <th className="py-3 px-4 text-xs font-semibold text-[var(--color-muted)]">
                  Submitted
                </th>
                <th className="py-3 px-4 text-xs font-semibold text-[var(--color-muted)] text-right">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead.id} className="border-t border-[var(--color-rule)]">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-sm">{lead.instituteName}</div>
                    <div className="text-xs text-[var(--color-muted)]">
                      {lead.contactName} ({lead.phone}) {lead.email}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs font-[family-name:var(--font-outlier)]">
                    {lead.expectedStudents ?? "?"} students / {lead.branchesCount ?? 1} branches
                  </td>
                  <td className="py-3 px-4 text-xs text-[var(--color-ink-2)] max-w-xs">
                    {lead.message}
                  </td>
                  <td className="py-3 px-4 text-xs font-[family-name:var(--font-outlier)]">
                    {formatDateISO(lead.createdAt)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <select
                      aria-label={`Lead status for ${lead.instituteName}`}
                      value={lead.status}
                      onChange={(e) =>
                        handleLeadStatusChange(
                          lead.id,
                          e.target.value as "NEW" | "CONTACTED" | "CONVERTED" | "CLOSED"
                        )
                      }
                      className="field-input max-w-[140px] inline-block text-xs min-h-[34px] py-1"
                    >
                      <option value="NEW">NEW</option>
                      <option value="CONTACTED">CONTACTED</option>
                      <option value="CONVERTED">CONVERTED</option>
                      <option value="CLOSED">CLOSED</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Institute Drawer */}
      {createOpen && (
        <div
          className="fixed inset-0 z-[var(--z-modal)] flex justify-end bg-[var(--color-scrim)]"
          role="dialog"
          aria-modal="true"
          aria-label="Create new institute"
        >
          <div className="w-full max-w-xl bg-[var(--color-paper)] border-l border-[var(--color-rule)] h-full overflow-y-auto p-6 sm:p-8">
            <div className="flex items-center justify-between pb-4 border-b border-[var(--color-rule)]">
              <h2 className="text-xl font-bold">Onboard New Institute</h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setCreateOpen(false)}
                className="btn-quiet min-h-[34px] px-2.5"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="c-name" className="block text-xs text-[var(--color-muted)] mb-1">
                    Institute Name *
                  </label>
                  <input
                    id="c-name"
                    required
                    value={createForm.name}
                    onChange={(e) => setCreateForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Apex Computer Academy"
                    className="field-input"
                  />
                </div>
                <div>
                  <label htmlFor="c-slug" className="block text-xs text-[var(--color-muted)] mb-1">
                    Unique Slug *
                  </label>
                  <input
                    id="c-slug"
                    required
                    value={createForm.slug}
                    onChange={(e) =>
                      setCreateForm((p) => ({
                        ...p,
                        slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
                      }))
                    }
                    placeholder="apex-computer"
                    className="field-input font-[family-name:var(--font-outlier)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="c-phone" className="block text-xs text-[var(--color-muted)] mb-1">
                    Phone *
                  </label>
                  <input
                    id="c-phone"
                    required
                    value={createForm.phone}
                    onChange={(e) => setCreateForm((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="9876543210"
                    className="field-input"
                  />
                </div>
                <div>
                  <label htmlFor="c-email" className="block text-xs text-[var(--color-muted)] mb-1">
                    Institute Email
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    value={createForm.email}
                    onChange={(e) => setCreateForm((p) => ({ ...p, email: e.target.value }))}
                    className="field-input"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="c-addr" className="block text-xs text-[var(--color-muted)] mb-1">
                  Address *
                </label>
                <input
                  id="c-addr"
                  required
                  value={createForm.address}
                  onChange={(e) => setCreateForm((p) => ({ ...p, address: e.target.value }))}
                  className="field-input"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label htmlFor="c-sprefix" className="block text-xs text-[var(--color-muted)] mb-1">
                    Student Prefix
                  </label>
                  <input
                    id="c-sprefix"
                    required
                    maxLength={8}
                    value={createForm.studentPrefix}
                    onChange={(e) =>
                      setCreateForm((p) => ({ ...p, studentPrefix: e.target.value.toUpperCase() }))
                    }
                    className="field-input font-[family-name:var(--font-outlier)]"
                  />
                </div>
                <div>
                  <label htmlFor="c-rprefix" className="block text-xs text-[var(--color-muted)] mb-1">
                    Receipt Prefix
                  </label>
                  <input
                    id="c-rprefix"
                    required
                    maxLength={8}
                    value={createForm.receiptPrefix}
                    onChange={(e) =>
                      setCreateForm((p) => ({ ...p, receiptPrefix: e.target.value.toUpperCase() }))
                    }
                    className="field-input font-[family-name:var(--font-outlier)]"
                  />
                </div>
                <div className="col-span-2">
                  <label htmlFor="c-plan" className="block text-xs text-[var(--color-muted)] mb-1">
                    Subscription Plan
                  </label>
                  <select
                    id="c-plan"
                    value={createForm.planCode}
                    onChange={(e) => {
                      const code = e.target.value as SubscriptionPlanCode;
                      const plan = SUBSCRIPTION_PLANS.find((p) => p.code === code);
                      setCreateForm((p) => ({
                        ...p,
                        planCode: code,
                        durationDays: plan?.durationMonths ? String(plan.durationMonths * 30) : "365",
                      }));
                    }}
                    className="field-input"
                  >
                    {SUBSCRIPTION_PLANS.map((p) => (
                      <option key={p.code} value={p.code}>
                        {p.name} ({p.priceInr !== null ? formatINR(p.priceInr) : "Custom"})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="well-surface p-4 space-y-3">
                <div className="text-xs font-semibold text-[var(--color-ink)]">
                  Initial Institute Admin Login
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="c-aname" className="block text-xs text-[var(--color-muted)] mb-1">
                      Admin Name *
                    </label>
                    <input
                      id="c-aname"
                      required
                      value={createForm.adminName}
                      onChange={(e) => setCreateForm((p) => ({ ...p, adminName: e.target.value }))}
                      className="field-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-aemail" className="block text-xs text-[var(--color-muted)] mb-1">
                      Admin Email *
                    </label>
                    <input
                      id="c-aemail"
                      type="email"
                      required
                      value={createForm.adminEmail}
                      onChange={(e) => setCreateForm((p) => ({ ...p, adminEmail: e.target.value }))}
                      className="field-input"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="c-apass" className="block text-xs text-[var(--color-muted)] mb-1">
                    Admin Password * (min 8 chars)
                  </label>
                  <input
                    id="c-apass"
                    type="password"
                    minLength={8}
                    required
                    value={createForm.adminPassword}
                    onChange={(e) =>
                      setCreateForm((p) => ({ ...p, adminPassword: e.target.value }))
                    }
                    className="field-input"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setCreateOpen(false)} className="btn-quiet">
                  Cancel
                </button>
                <button type="submit" disabled={creating} className="btn-primary">
                  {creating ? "Creating…" : "Create Institute"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upgrade Subscription Modal */}
      {upgradeTarget && (
        <div
          className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center bg-[var(--color-scrim)] p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Upgrade subscription for ${upgradeTarget.name}`}
        >
          <div className="w-full max-w-lg sheet-surface p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--color-rule)]">
              <div>
                <h2 className="text-lg font-bold">Upgrade Subscription</h2>
                <p className="text-xs text-[var(--color-muted)]">{upgradeTarget.name}</p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setUpgradeTarget(null)}
                className="btn-quiet min-h-[32px] px-2.5"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleUpgradeSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="u-plan" className="block text-xs text-[var(--color-muted)] mb-1">
                    Plan Tier
                  </label>
                  <select
                    id="u-plan"
                    value={upgradeForm.planCode}
                    onChange={(e) => handleUpgradePlanSelect(e.target.value as SubscriptionPlanCode)}
                    className="field-input"
                  >
                    {SUBSCRIPTION_PLANS.map((p) => (
                      <option key={p.code} value={p.code}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="u-status" className="block text-xs text-[var(--color-muted)] mb-1">
                    Status
                  </label>
                  <select
                    id="u-status"
                    value={upgradeForm.status}
                    onChange={(e) =>
                      setUpgradeForm((p) => ({
                        ...p,
                        status: e.target.value as "ACTIVE" | "TRIAL" | "EXPIRED" | "SUSPENDED",
                      }))
                    }
                    className="field-input"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="TRIAL">TRIAL</option>
                    <option value="EXPIRED">EXPIRED</option>
                    <option value="SUSPENDED">SUSPENDED</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label htmlFor="u-days" className="block text-xs text-[var(--color-muted)] mb-1">
                    Days
                  </label>
                  <input
                    id="u-days"
                    type="number"
                    min={1}
                    max={1825}
                    required
                    value={upgradeForm.durationDays}
                    onChange={(e) =>
                      setUpgradeForm((p) => ({ ...p, durationDays: e.target.value }))
                    }
                    className="field-input"
                  />
                </div>
                <div>
                  <label htmlFor="u-price" className="block text-xs text-[var(--color-muted)] mb-1">
                    Price (INR)
                  </label>
                  <input
                    id="u-price"
                    type="number"
                    min={0}
                    required
                    value={upgradeForm.priceInr}
                    onChange={(e) => setUpgradeForm((p) => ({ ...p, priceInr: e.target.value }))}
                    className="field-input"
                  />
                </div>
                <div>
                  <label htmlFor="u-mstu" className="block text-xs text-[var(--color-muted)] mb-1">
                    Max Students
                  </label>
                  <input
                    id="u-mstu"
                    type="number"
                    min={1}
                    placeholder="Unlimited"
                    value={upgradeForm.maxStudents}
                    onChange={(e) =>
                      setUpgradeForm((p) => ({ ...p, maxStudents: e.target.value }))
                    }
                    className="field-input"
                  />
                </div>
                <div>
                  <label htmlFor="u-mstaff" className="block text-xs text-[var(--color-muted)] mb-1">
                    Max Staff
                  </label>
                  <input
                    id="u-mstaff"
                    type="number"
                    min={1}
                    placeholder="Unlimited"
                    value={upgradeForm.maxStaff}
                    onChange={(e) => setUpgradeForm((p) => ({ ...p, maxStaff: e.target.value }))}
                    className="field-input"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="u-notes" className="block text-xs text-[var(--color-muted)] mb-1">
                  Billing / Upgrade Notes
                </label>
                <input
                  id="u-notes"
                  value={upgradeForm.notes}
                  onChange={(e) => setUpgradeForm((p) => ({ ...p, notes: e.target.value }))}
                  placeholder="Invoice or payment reference"
                  className="field-input"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setUpgradeTarget(null)} className="btn-quiet">
                  Cancel
                </button>
                <button type="submit" disabled={upgrading} className="btn-primary">
                  {upgrading ? "Applying…" : "Save Subscription"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
