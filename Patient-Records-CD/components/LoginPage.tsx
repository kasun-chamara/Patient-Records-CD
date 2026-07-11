"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  IconStethoscope,
  IconUser,
  IconLock,
  IconEye,
  IconEyeOff,
  IconAlertCircle,
} from "@tabler/icons-react";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!username.trim() || !password.trim()) {
      setError("Enter your username and password to continue.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password, remember }),
      });
      const data = await res.json().catch(() => ({})) as { error?: string };

      if (!res.ok) {
        setError(data.error || "Incorrect username or password.");
        setLoading(false);
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-10">
      <div className="w-full max-w-[380px]">
        {/* Clinic mark — mirrors the header used on the records page */}
        <div className="mb-7 flex flex-col items-center text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-clinic-50">
            <IconStethoscope size={22} className="text-clinic-600" />
          </div>
          <h1 className="mt-3 font-display text-[20px] font-medium text-ink">
            City General Clinic
          </h1>
          <p className="mt-0.5 text-[13px] text-ink/50">
            Sign in to open patient records
          </p>
        </div>

        <div className="rounded-card border border-sage-200 bg-panel p-6">
          {/* Vitals-line divider — small signature touch, ties back to the clinic mark */}
          <svg
            viewBox="0 0 340 24"
            className="mb-5 h-5 w-full text-clinic-200"
            fill="none"
          >
            <path
              d="M0 12 H120 L132 12 L140 2 L150 22 L158 12 L166 12 L174 20 L182 12 H340"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            <div>
              <label className="field-label">Username</label>
              <div className="relative">
                <IconUser
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/35"
                />
                <input
                  type="text"
                  autoComplete="username"
                  className="field-input pl-9"
                  placeholder="j.doe"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 field-label">Password</label>
              <div className="relative">
                <IconLock
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/35"
                />
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  className="field-input pl-9 pr-9"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/35 transition-colors hover:text-ink/70"
                >
                  {showPassword ? <IconEyeOff size={15} /> : <IconEye size={15} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="flex items-start gap-1.5 rounded-[8px] bg-flag-600/10 px-3 py-2 text-[12px] text-flag-600">
                <IconAlertCircle size={14} className="mt-0.5 shrink-0" />
                {error}
              </p>
            )}

            <label className="mt-1 flex items-center gap-2 text-[12px] text-ink/60">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-sage-300 text-clinic-500 focus:ring-clinic-100"
              />
              Keep me signed in on this device
            </label>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 h-9 rounded-[10px] bg-clinic-500 text-[13px] font-medium text-white transition-colors hover:bg-clinic-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </div>

        <p className="mt-5 text-center text-[12px] text-ink/40">
          Staff access only &middot; contact IT if you&apos;ve been locked out.
        </p>
      </div>
    </main>
  );
}
