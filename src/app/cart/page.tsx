"use client";

import React from "react";
import Link from "next/link";
import { Plus, Minus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useApp } from "@/components/Providers";
import { formatPrice } from "@/lib/i18n";

export default function CartPage() {
  const {
    lang,
    t,
    user,
    cart,
    cartSubtotal,
    updateQuantity,
    removeFromCart,
    openAuthPrompt,
  } = useApp();

  const shippingFee = cartSubtotal >= 500000 || cartSubtotal === 0 ? 0 : 30000;
  const total = cartSubtotal + shippingFee;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-8">
        {t.cart.title}
      </h1>

      {cart.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
          <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-8 h-8 text-slate-400" />
          </div>
          <h2 className="font-bold text-lg text-slate-900">{t.cart.empty}</h2>
          <p className="text-sm text-slate-500 mt-1 mb-6">{t.cart.emptyDesc}</p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700"
          >
            {t.cart.continueShopping}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-4">
            {cart.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex items-center gap-4"
              >
                <img
                  src={item.imageUrl}
                  alt={lang === "vi" ? item.nameVi : item.nameEn}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover bg-slate-50 border border-slate-100 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${item.slug}`}
                    className="font-semibold text-slate-900 hover:text-emerald-600 text-sm sm:text-base"
                  >
                    {lang === "vi" ? item.nameVi : item.nameEn}
                  </Link>
                  <p className="text-xs text-slate-500 mt-0.5">{item.brand}</p>
                  <p className="font-bold text-emerald-700 mt-2">
                    {formatPrice(item.price, lang)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center font-semibold text-sm">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => removeFromCart(item.id)}
                  className="p-2 text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 sticky top-24">
              <h2 className="font-bold text-lg text-slate-900">
                {t.checkout.orderSummary}
              </h2>
              <div className="space-y-2.5 text-sm border-b border-slate-100 pb-4">
                <div className="flex justify-between text-slate-600">
                  <span>{t.cart.subtotal}</span>
                  <span className="font-medium text-slate-900">
                    {formatPrice(cartSubtotal, lang)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>{t.cart.shipping}</span>
                  <span className="font-medium text-emerald-600">
                    {shippingFee === 0
                      ? t.cart.freeShipping
                      : formatPrice(shippingFee, lang)}
                  </span>
                </div>
              </div>
              <div className="flex justify-between items-center text-base">
                <span className="font-bold text-slate-900">{t.cart.total}</span>
                <span className="font-extrabold text-xl text-emerald-700">
                  {formatPrice(total, lang)}
                </span>
              </div>
              <Link
                href="/checkout"
                onClick={(e) => {
                  if (!user) {
                    e.preventDefault();
                    openAuthPrompt("checkout");
                  }
                }}
                className="w-full py-3.5 rounded-xl bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700 transition inline-flex items-center justify-center gap-2"
              >
                {t.cart.checkout}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
