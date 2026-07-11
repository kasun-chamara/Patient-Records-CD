"use client";

import { useEffect, useState, useCallback } from "react";
import { IconUserPlus, IconUsers, IconUser, IconLock, IconAlertCircle, IconShield } from "@tabler/icons-react";

interface User {
  id: string;
  username: string;
  role: string;
  created_at: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // new-user form state
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"staff" | "super_admin">("staff");
  const [formError, setFormError] = useState("");
  const [formOk, setFormOk] = useState("");

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/users");
      if (!res.ok) throw new Error("");
      const data = await res.json() as { users: User[] };
      setUsers(data.users);
    } catch {
      setError("Could not load users.");
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormOk("");

    if (!username.trim() || !password.trim()) {
      setFormError("Username and password are required.");
      return;
    }
    if (password.length < 8) {
      setFormError("Password must be at least 8 characters.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password, role }),
      });
      const data = await res.json().catch(() => ({})) as { error?: string; user?: { username: string } };

      if (!res.ok) {
        setFormError(data.error || "Failed to create user.");
        setSaving(false);
        return;
      }

      setFormOk(`User ${data.user?.username ?? username.trim()} created.`);
      setUsername("");
      setPassword("");
      setRole("staff");
      fetchUsers();
    } catch {
      setFormError("Couldn't reach the server.");
    }
    setSaving(false);
  };

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-10">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-clinic-50">
          <IconUsers size={20} className="text-clinic-600" />
        </div>
        <div>
          <h1 className="font-display text-[20px] font-medium text-ink">
            Staff accounts
          </h1>
          <p className="text-[13px] text-ink/50">Manage clinic user accounts</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1.05fr]">
        {/* Create user form */}
        <div className="rounded-card border border-sage-200 bg-panel p-5">
          <div className="mb-4 flex items-center gap-2">
            <IconUserPlus size={18} className="text-clinic-600" />
            <h2 className="font-display text-[18px] font-medium text-ink">
              Create account
            </h2>
          </div>

          <form onSubmit={handleCreate} className="flex flex-col gap-3.5">
            <div>
              <label className="field-label">Username</label>
              <div className="relative">
                <IconUser
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/35"
                />
                <input
                  type="text"
                  autoComplete="off"
                  className="field-input pl-9"
                  placeholder="j.doe"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="field-label">Password</label>
              <div className="relative">
                <IconLock
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/35"
                />
                <input
                  type="password"
                  autoComplete="new-password"
                  className="field-input pl-9"
                  placeholder="Min. 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="field-label">Role</label>
              <select
                className="field-input"
                value={role}
                onChange={(e) => setRole(e.target.value as "staff" | "super_admin")}
              >
                <option value="staff">Staff</option>
                <option value="super_admin">Super admin</option>
              </select>
            </div>

            {formError && (
              <p className="flex items-start gap-1.5 rounded-[8px] bg-flag-600/10 px-3 py-2 text-[12px] text-flag-600">
                <IconAlertCircle size={14} className="mt-0.5 shrink-0" />
                {formError}
              </p>
            )}

            {formOk && (
              <p className="rounded-[8px] bg-clinic-50/60 px-3 py-2 text-[12px] text-clinic-600">
                {formOk}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="mt-2 h-9 rounded-[10px] bg-clinic-500 text-[13px] font-medium text-white transition-colors hover:bg-clinic-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Creating..." : "Create account"}
            </button>
          </form>
        </div>

        {/* User list */}
        <div className="rounded-card border border-sage-200 bg-panel p-5">
          <h2 className="mb-4 font-display text-[18px] font-medium text-ink">
            Existing accounts
          </h2>

          {loading && (
            <p className="py-8 text-center text-[13px] text-ink/40">Loading...</p>
          )}

          {error && (
            <p className="py-4 text-center text-[13px] text-flag-600">{error}</p>
          )}

          {!loading && !error && users.length === 0 && (
            <p className="py-8 text-center text-[13px] text-ink/40">
              No accounts yet.
            </p>
          )}

          {!loading &&
            users.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between border-b border-sage-100 py-3 last:border-b-0"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sage-100">
                    <IconShield
                      size={16}
                      className={
                        user.role === "super_admin"
                          ? "text-ink/60"
                          : "text-ink/30"
                      }
                    />
                  </div>
                  <div>
                    <p className="text-[14px] font-medium text-ink">
                      {user.username}
                    </p>
                    <p className="text-[12px] text-ink/40">
                      {user.role === "super_admin" ? "Super admin" : "Staff"} &middot;{" "}
                      {new Date(user.created_at).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>
    </main>
  );
}
