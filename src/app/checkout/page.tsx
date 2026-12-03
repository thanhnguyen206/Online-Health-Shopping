"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, CreditCard, Banknote, Building2, Lock } from "lucide-react";
import { useApp } from "@/components/Providers";
import { formatPrice } from "@/lib/i18n";

export default function CheckoutPage() {
  const {
    lang,
    t,
    user,
    authChecked,
    cart,
    cartSubtotal,
    clearCart,
    openAuthPrompt,
  } = useApp();
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [orderNumber, setOrderNumber] = useState("");

  useEffect(() => {
    if (!user) return;
    const id = window.setTimeout(() => {
      setCustomerName((prev) => prev || user.name || "");
      setCustomerPhone((prev) => prev || user.phone || "");
      setShippingAddress((prev) => prev || user.address || "");
    }, 0);
    return () => window.clearTimeout(id);
  }, [user]);

  const shippingFee = cartSubtotal >= 500000 || cartSubtotal === 0 ? 0 : 30000;
  const total = cartSubtotal + shippingFee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuthPrompt("checkout");
      return;
    }
    if (cart.length === 0) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          shippingAddress,
          paymentMethod,
          note,
          items: cart.map((i) => ({ productId: i.id, quantity: i.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to place order");
      } else {
        setOrderNumber(data.order.orderNumber);
        clearCart();
      }
    } catch {
      setError("Network error");
    } finally {
      setSubmitting(false);
    }
  };

  if (orderNumber) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-emerald-200 p-8 sm:p-10 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            {t.checkout.successTitle}
          </h1>
          <p className="text-sm text-slate-600 mt-2">
            {t.checkout.successDesc}
          </p>
          <div className="my-5 py-3 px-5 rounded-2xl bg-emerald-50 border border-emerald-200 inline-block font-mono font-bold text-lg text-emerald-800">
            {orderNumber}
          </div>
          <div className="flex flex-wrap justify-center gap-3 mt-4">
            {user && (
              <Link
                href="/account"
                className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700"
              >
                {t.checkout.viewOrders}
              </Link>
            )}
            <Link
              href="/products"
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50"
            >
              {t.cart.continueShopping}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (authChecked && !user && !orderNumber) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-5">
            <Lock className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            {lang === "vi"
              ? "Vui lòng đăng nhập để thanh toán"
              : "Sign in required to checkout"}
          </h1>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            {lang === "vi"
              ? "Bạn chưa có tài khoản hoặc chưa đăng nhập. Vui lòng đăng nhập hoặc đăng ký tài khoản VitaCare để tiến hành đặt hàng."
              : "You are not signed in yet. Please sign in or create a VitaCare account to place your order."}
          </p>
          <div className="flex flex-wrap justify-center gap-3 mt-6">
            <Link
              href="/login"
              className="px-6 py-3 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition"
            >
              {lang === "vi" ? "Đăng nhập" : "Sign In"}
            </Link>
            <Link
              href="/register"
              className="px-6 py-3 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 text-sm font-semibold hover:bg-emerald-100 transition"
            >
              {lang === "vi" ? "Đăng ký tài khoản" : "Register"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-8">
        {t.checkout.title}
      </h1>

      {cart.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
          <p className="text-slate-600 mb-4">{t.cart.empty}</p>
          <Link
            href="/products"
            className="px-5 py-2.5 rounded-full bg-emerald-600 text-white text-sm font-semibold"
          >
            {t.cart.continueShopping}
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8"
        >
          <div className="lg:col-span-7 space-y-6">
            {/* Shipping Info */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
              <h2 className="font-bold text-lg text-slate-900">
                {t.checkout.shippingInfo}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    {t.checkout.fullName} *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    {t.checkout.phone} *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  {t.checkout.address} *
                </label>
                <input
                  type="text"
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  {t.checkout.note}
                </label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3">
              <h2 className="font-bold text-lg text-slate-900 mb-2">
                {t.checkout.paymentMethod}
              </h2>

              {[
                { id: "COD", label: t.checkout.cod, icon: Banknote },
                { id: "BANK_TRANSFER", label: t.checkout.bank, icon: Building2 },
                { id: "CARD", label: t.checkout.card, icon: CreditCard },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <label
                    key={m.id}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition ${
                      paymentMethod === m.id
                        ? "border-emerald-500 bg-emerald-50/50"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={m.id}
                      checked={paymentMethod === m.id}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="accent-emerald-600"
                    />
                    <Icon className="w-5 h-5 text-emerald-600" />
                    <span className="text-sm font-medium text-slate-800">
                      {m.label}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Summary */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 sticky top-24">
              <h2 className="font-bold text-lg text-slate-900">
                {t.checkout.orderSummary}
              </h2>

              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 text-sm"
                  >
                    <img
                      src={item.imageUrl}
                      alt={lang === "vi" ? item.nameVi : item.nameEn}
                      className="w-12 h-12 rounded-lg object-cover bg-slate-50 border border-slate-100 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-900 truncate">
                        {lang === "vi" ? item.nameVi : item.nameEn}
                      </p>
                      <p className="text-xs text-slate-500">
                        x{item.quantity}
                      </p>
                    </div>
                    <span className="font-semibold text-slate-900">
                      {formatPrice(item.price * item.quantity, lang)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-100 pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>{t.cart.subtotal}</span>
                  <span>{formatPrice(cartSubtotal, lang)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>{t.cart.shipping}</span>
                  <span className="text-emerald-600 font-medium">
                    {shippingFee === 0
                      ? t.cart.freeShipping
                      : formatPrice(shippingFee, lang)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-base pt-2 border-t border-slate-100">
                  <span className="font-bold text-slate-900">
                    {t.cart.total}
                  </span>
                  <span className="font-extrabold text-xl text-emerald-700">
                    {formatPrice(total, lang)}
                  </span>
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-medium">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700 disabled:opacity-60 transition cursor-pointer"
              >
                {submitting ? t.checkout.placing : t.checkout.placeOrder}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
