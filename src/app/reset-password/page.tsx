"use client";

import React, { useState } from "react";
import Link from "next/link";
import { HeartPulse } from "lucide-react";
import { useApp } from "@/components/Providers";

export default function ResetPasswordPage() {
  const { t } = useApp();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [reset, setReset] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError(t.auth.passwordMismatch);
      return;
    }

    const token = new URLSearchParams(window.location.search).get("token");
    if (!token) {
      setError(t.auth.invalidResetLink);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(
          response.status === 400
            ? t.auth.invalidResetLink
            : data.error || t.auth.resetRequestFailed
        );
        return;
      }
      setReset(true);
    } catch {
      setError(t.auth.resetRequestFailed);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mb-3">
            <HeartPulse className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            {t.auth.resetPasswordTitle}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {t.auth.resetPasswordSubtitle}
          </p>
        </div>

        {reset ? (
          <div className="space-y-4">
            <div
              role="status"
              className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-sm"
            >
              {t.auth.passwordResetSuccess}
            </div>
            <Link
              href="/login"
              className="block w-full py-3 rounded-xl bg-emerald-600 text-center text-white font-semibold text-sm hover:bg-emerald-700 transition"
            >
              {t.auth.backToLogin}
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                {t.auth.newPassword}
              </label>
              <input
                type="password"
                required
                minLength={6}
                maxLength={128}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                {t.auth.confirmPassword}
              </label>
              <input
                type="password"
                required
                minLength={6}
                maxLength={128}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
            {error && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-medium"
              >
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700 transition cursor-pointer disabled:opacity-60"
            >
              {loading ? t.auth.savingPassword : t.auth.resetPasswordBtn}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
