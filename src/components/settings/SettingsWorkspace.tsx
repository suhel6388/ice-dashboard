"use client";

import { useCallback, useEffect, useState } from "react";
import { UserPlus } from "lucide-react";
import { INSTITUTE_INFO } from "@/lib/constants";
import { ErrorBanner, TableSkeleton } from "@/components/ui/DataState";

interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: "admin" | "user";
  createdAt: string;
}

export function SettingsWorkspace() {
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"admin" | "user">("user");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/users");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to load users.");
      setUsers(json.users ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load staff accounts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    setError(null);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to create account.");

      setNotice(`Created ${json.user.role} account for ${json.user.email}.`);
      setName("");
      setEmail("");
      setPassword("");
      await fetchUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create account.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleRole(user: StaffUser) {
    const nextRole = user.role === "admin" ? "user" : "admin";
    try {
      const res = await fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, role: nextRole }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Could not update role.");
      setNotice(`Updated ${user.email} to ${nextRole}.`);
      await fetchUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Role update failed.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b-2 border-[var(--color-ink)]">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[var(--color-ink)]">
          Institute Settings &amp; Staff Access
        </h1>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          Manage administrator and front-desk Better Auth accounts and view centre details.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 sheet-surface p-6">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold pb-3 border-b border-[var(--color-rule)]">
            Create Staff or Admin Account
          </h2>

          <form onSubmit={handleCreateUser} className="mt-4 space-y-4">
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

            <div>
              <label htmlFor="u-role" className="block text-xs text-[var(--color-muted)] mb-1">
                Role
              </label>
              <select
                id="u-role"
                value={role}
                onChange={(e) => setRole(e.target.value as "admin" | "user")}
                className="field-input"
              >
                <option value="user">Desk Staff (user)</option>
                <option value="admin">Administrator (admin)</option>
              </select>
            </div>

            <button type="submit" disabled={saving} className="btn-primary w-full">
              <UserPlus size={16} />
              <span>{saving ? "Creating…" : "Create account"}</span>
            </button>
          </form>

          {notice && (
            <div role="status" className="mt-4 well-surface p-3 text-sm">
              {notice}
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-[var(--color-rule)] text-xs text-[var(--color-muted)] space-y-1">
            <div className="font-[family-name:var(--font-display)] font-semibold text-sm text-[var(--color-ink)]">
              {INSTITUTE_INFO.name}
            </div>
            <div>{INSTITUTE_INFO.addressLine1}</div>
            <div>{INSTITUTE_INFO.addressLine2}</div>
            <div className="font-[family-name:var(--font-outlier)]">
              {INSTITUTE_INFO.phonePrimary} / {INSTITUTE_INFO.phoneAdmission}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {loading ? (
            <TableSkeleton rows={4} cols={4} />
          ) : error ? (
            <ErrorBanner message={error} onRetry={fetchUsers} />
          ) : (
            <div className="sheet-surface overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b-2 border-[var(--color-rule-2)]">
                    <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium">Name</th>
                    <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium">Email</th>
                    <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium">Role</th>
                    <th className="py-3 px-4 text-sm text-[var(--color-muted)] font-medium text-right">
                      Access
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="border-t border-[var(--color-rule)]">
                      <td className="py-3 px-4 font-[family-name:var(--font-display)] font-medium text-sm">
                        {u.name}
                      </td>
                      <td className="py-3 px-4 font-[family-name:var(--font-outlier)] text-xs">
                        {u.email}
                      </td>
                      <td className="py-3 px-4 text-sm font-medium">
                        <span
                          className={
                            u.role === "admin"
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
                          Make {u.role === "admin" ? "user" : "admin"}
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
