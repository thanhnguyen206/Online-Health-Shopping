"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  HeartPulse,
  Search,
  ShoppingBag,
  User,
  LogOut,
  Shield,
  Menu,
  X,
  Globe,
} from "lucide-react";
import { useApp } from "./Providers";

export function Navbar() {
  const { lang, setLang, t, user, logout, cartCount, setIsCartOpen } = useApp();
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      {/* Top promo bar */}
      <div className="bg-emerald-700 text-white text-xs py-1.5 px-4 text-center font-medium">
        {lang === "vi"
          ? "Miễn phí vận chuyển cho đơn hàng từ 500.000₫ • Cam kết 100% chính hãng chuẩn GMP"
          : "Free shipping on orders over 500,000 ₫ • 100% Authentic & GMP-Certified"}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
              <HeartPulse className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <span className="font-bold text-lg tracking-tight text-slate-900">
                Vita<span className="text-emerald-600">Care</span>
              </span>
              <p className="text-[10px] text-slate-500 hidden sm:block">
                {t.brandTagline}
              </p>
            </div>
          </Link>

          {/* Desktop Search */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-md relative"
          >
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.nav.searchPlaceholder}
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-100 border border-transparent rounded-full focus:bg-white focus:border-emerald-500 focus:outline-none transition"
            />
          </form>

          {/* Desktop Nav & Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-slate-700 mr-2">
              <Link href="/" className="hover:text-emerald-600 transition">
                {t.nav.home}
              </Link>
              <Link
                href="/products"
                className="hover:text-emerald-600 transition"
              >
                {t.nav.products}
              </Link>
              {user?.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1 text-emerald-700 font-semibold hover:text-emerald-800"
                >
                  <Shield className="w-4 h-4" />
                  {t.nav.admin}
                </Link>
              )}
            </nav>

            {/* Language Switcher */}
            <button
              type="button"
              onClick={() => setLang(lang === "vi" ? "en" : "vi")}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              title="Switch Language"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-600" />
              <span>{lang === "vi" ? "VI" : "EN"}</span>
            </button>

            {/* Cart Button */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-sm font-medium transition cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">{t.nav.cart}</span>
              {cartCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 text-[11px] font-bold rounded-full bg-emerald-600 text-white leading-none">
                  {cartCount}
                </span>
              )}
            </button>

            {/* User Menu */}
            {user ? (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  href="/account"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-100 transition"
                >
                  <User className="w-4 h-4 text-emerald-600" />
                  <span className="max-w-[100px] truncate">{user.name}</span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="p-2 rounded-full text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                  title={t.nav.logout}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition"
              >
                <User className="w-4 h-4" />
                {t.nav.login}
              </Link>
            )}

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden py-4 border-t border-slate-100 space-y-3">
            <form onSubmit={handleSearch} className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.nav.searchPlaceholder}
                className="w-full pl-10 pr-4 py-2 text-sm bg-slate-100 rounded-full focus:outline-none"
              />
            </form>
            <div className="flex flex-col gap-2 text-sm font-medium">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-slate-100"
              >
                {t.nav.home}
              </Link>
              <Link
                href="/products"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-slate-100"
              >
                {t.nav.products}
              </Link>
              {user ? (
                <>
                  <Link
                    href="/account"
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2 rounded-lg hover:bg-slate-100"
                  >
                    {t.nav.account} ({user.name})
                  </Link>
                  {user.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="px-3 py-2 rounded-lg text-emerald-700 font-semibold hover:bg-emerald-50"
                    >
                      {t.nav.admin}
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMobileOpen(false);
                    }}
                    className="text-left px-3 py-2 rounded-lg text-rose-600 hover:bg-rose-50"
                  >
                    {t.nav.logout}
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 rounded-lg bg-slate-900 text-white text-center"
                >
                  {t.nav.login}
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
