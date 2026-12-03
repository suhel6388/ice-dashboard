"use client";

import { useCallback, useEffect, useState } from "react";
import { Building2, UserPlus } from "lucide-react";
import { ErrorBanner, TableSkeleton } from "@/components/ui/DataState";

interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "INSTITUTE_ADMIN" | "STAFF";
  createdAt: string;
}

export function SettingsWorkspace() {
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Institute settings form
  const [instForm, setInstForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    studentPrefix: "ICE",
    receiptPrefix: "REC",
  });
  const [savingInst, setSavingInst] = useState(false);

  // Create staff form
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [savingUser, setSavingUser] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [uRes, iRes] = await Promise.all([fetch("/api/users"), fetch("/api/institute")]);
      const uJson = await uRes.json();
      const iJson = await iRes.json();
      if (!uRes.ok) throw new Error(uJson.error ?? "Failed to load staff users.");
      if (!iRes.ok) throw new Error(iJson.error ?? "Failed to load institute settings.");

      setUsers(uJson.users ?? []);
      if (iJson.institute) {
        setInstForm({
          name: iJson.institute.name ?? "",
          phone: iJson.institute.phone ?? "",
          email: iJson.institute.email ?? "",
          address: iJson.institute.address ?? "",
          studentPrefix: iJson.institute.studentPrefix ?? "ICE",
          receiptPrefix: iJson.institute.receiptPrefix ?? "REC",
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleSaveInstitute(e: React.FormEvent) {
    e.preventDefault();
    setSavingInst(true);
    setNotice(null);
    setError(null);
    try {
      const res = await fetch("/api/institute", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(instForm),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to save institute profile.");
      setNotice("Institute receipt header and prefixes updated.");
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSavingInst(false);
    }
  }

  async function handleCreateStaff(e: React.FormEvent) {
    e.preventDefault();
    setSavingUser(true);
    setNotice(null);
    setError(null);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role: "STAFF" }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to create staff account.");

      setNotice(`Created STAFF login for ${json.user.email}.`);
      setName("");
      setEmail("");
      setPassword("");
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create account.");
    } finally {
      setSavingUser(false);
    }
  }

  async function handleToggleRole(user: StaffUser) {
    const nextRole = user.role === "INSTITUTE_ADMIN" ? "STAFF" : "INSTITUTE_ADMIN";
    try {
      const res = await fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, role: nextRole }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Could not update role.");
      setNotice(`Updated ${user.email} to ${nextRole}.`);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Role update failed.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-[var(--color-rule)]">
        <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-[var(--color-ink)]">
          Institute Settings &amp; Staff Access
        </h1>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          Configure receipt branding prefixes and manage your institute staff accounts (Read + Write only).
        </p>
      </div>

      {notice && (
        <div role="status" className="well-surface p-3 text-sm text-[var(--color-success)]">
          {notice}
        </div>
      )}
      {error && <ErrorBanner message={error} onRetry={loadAll} />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-6">
          <div className="sheet-surface p-6">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-bold pb-3 border-b border-[var(--color-rule)] flex items-center gap-2">
              <Building2 size={18} />
              <span>Institute Receipt Profile</span>
            </h2>

            <form onSubmit={handleSaveInstitute} className="mt-4 space-y-3">
              <div>
                <label htmlFor="i-name" className="block text-xs text-[var(--color-muted)] mb-1">
                  Institute Name *
                </label>
                <input
                  id="i-name"
                  required
                  value={instForm.name}
                  onChange={(e) => setInstForm((p) => ({ ...p, name: e.target.value }))}
                  className="field-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="i-phone" className="block text-xs text-[var(--color-muted)] mb-1">
                    Phone *
                  </label>
                  <input
                    id="i-phone"
                    required
                    value={instForm.phone}
                    onChange={(e) => setInstForm((p) => ({ ...p, phone: e.target.value }))}
                    className="field-input"
                  />
                </div>
                <div>
                  <label htmlFor="i-email" className="block text-xs text-[var(--color-muted)] mb-1">
                    Email
                  </label>
                  <input
                    id="i-email"
                    type="email"
                    value={instForm.email}
                    onChange={(e) => setInstForm((p) => ({ ...p, email: e.target.value }))}
                    className="field-input"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="i-addr" className="block text-xs text-[var(--color-muted)] mb-1">
                  Receipt Address *
                </label>
                <input
                  id="i-addr"
                  required
                  value={instForm.address}
                  onChange={(e) => setInstForm((p) => ({ ...p, address: e.target.value }))}
                  className="field-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="i-sp" className="block text-xs text-[var(--color-muted)] mb-1">
                    Student ID Prefix
                  </label>
                  <input
                    id="i-sp"
                    required
                    maxLength={8}
                    value={instForm.studentPrefix}
                    onChange={(e) =>
                      setInstForm((p) => ({ ...p, studentPrefix: e.target.value.toUpperCase() }))
                    }
                    className="field-input font-[family-name:var(--font-outlier)]"
                  />
                </div>
                <div>
                  <label htmlFor="i-rp" className="block text-xs text-[var(--color-muted)] mb-1">
                    Receipt Serial Prefix
                  </label>
                  <input
                    id="i-rp"
                    required
                    maxLength={8}
                    value={instForm.receiptPrefix}
                    onChange={(e) =>
                      setInstForm((p) => ({ ...p, receiptPrefix: e.target.value.toUpperCase() }))
                    }
                    className="field-input font-[family-name:var(--font-outlier)]"
                  />
                </div>
              </div>

              <button type="submit" disabled={savingInst} className="btn-primary w-full">
                {savingInst ? "Saving…" : "Save Institute Details"}
              </button>
            </form>
          </div>

          <div className="sheet-surface p-6">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-bold pb-3 border-b border-[var(--color-rule)]">
              Add Desk Staff Account
            </h2>

            <form onSubmit={handleCreateStaff} className="mt-4 space-y-3">
              <div>
                <label htmlFor="u-name" className="block text-xs text-[var(--color-muted)] mb-1">
                  Full Name *
                </label>
                <input
                  id="u-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="field-input"
                />
              </div>

              <div>
                <label htmlFor="u-email" className="block text-xs text-[var(--color-muted)] mb-1">
                  Email Address *
                </label>
                <input
                  id="u-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="field-input"
                />
              </div>

              <div>
                <label htmlFor="u-pass" className="block text-xs text-[var(--color-muted)] mb-1">
                  Temporary Password *
                </label>
                <input
                  id="u-pass"
                  type="password"
                  minLength={6}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="field-input"
                />
              </div>

              <button type="submit" disabled={savingUser} className="btn-primary w-full">
                <UserPlus size={16} />
                <span>{savingUser ? "Creating…" : "Create Staff Login"}</span>
              </button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-7">
          {loading ? (
            <TableSkeleton rows={4} cols={4} />
          ) : (
            <div className="sheet-surface overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[var(--color-rule-2)]">
                    <th className="py-3 px-4 text-xs text-[var(--color-muted)] font-semibold">
                      Name
                    </th>
                    <th className="py-3 px-4 text-xs text-[var(--color-muted)] font-semibold">
                      Email
                    </th>
                    <th className="py-3 px-4 text-xs text-[var(--color-muted)] font-semibold">
                      Role
                    </th>
                    <th className="py-3 px-4 text-xs text-[var(--color-muted)] font-semibold text-right">
                      Access
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="border-t border-[var(--color-rule)]">
                      <td className="py-3 px-4 font-semibold text-sm">{u.name}</td>
                      <td className="py-3 px-4 font-[family-name:var(--font-outlier)] text-xs">
                        {u.email}
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold">
                        <span
                          className={
                            u.role === "INSTITUTE_ADMIN"
                              ? "text-[var(--color-accent)]"
                              : "text-[var(--color-ink-2)]"
                          }
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleRole(u)}
                          className="btn-quiet min-h-[32px] px-3 text-xs"
                        >
                          Switch to {u.role === "INSTITUTE_ADMIN" ? "STAFF" : "INSTITUTE_ADMIN"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
