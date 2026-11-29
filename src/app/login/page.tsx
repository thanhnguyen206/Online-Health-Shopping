"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HeartPulse } from "lucide-react";
import { useApp } from "@/components/Providers";

export default function LoginPage() {
  const { t, setUser } = useApp();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setLoginSuccess(false);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          res.status === 401 ? t.auth.invalidCredentials : data.error || "Login failed"
        );
      } else {
        setUser(data.user);
        setLoginSuccess(true);
        window.setTimeout(
          () => router.push(data.user.role === "ADMIN" ? "/admin" : "/"),
          1200
        );
      }
    } catch {
      setError("Network error");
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
            {t.auth.loginTitle}
          </h1>
          <p className="text-sm text-slate-500 mt-1">{t.auth.loginSubtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.auth.email}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.auth.password}
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div className="text-right">
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-emerald-700 hover:underline"
            >
              {t.auth.forgotPassword}
            </Link>
          </div>

          {error && (
            <div role="alert" className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-medium">
              {error}
            </div>
          )}
          {loginSuccess && (
            <div
              aria-live="polite"
              className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-medium"
            >
              {t.auth.loginSuccess}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || loginSuccess}
            className="w-full py-3 rounded-xl bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700 transition cursor-pointer"
          >
            {t.auth.loginBtn}
          </button>
        </form>

        <p className="text-center text-sm text-slate-600 mt-6">
          {t.auth.noAccount}{" "}
          <Link
            href="/register"
            className="text-emerald-600 font-semibold hover:underline"
          >
            {t.nav.register}
          </Link>
        </p>
      </div>
    </div>
  );
}
