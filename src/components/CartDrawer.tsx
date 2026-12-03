"use client";

import React from "react";
import Link from "next/link";
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useApp } from "./Providers";
import { formatPrice } from "@/lib/i18n";

export function CartDrawer() {
  const {
    lang,
    t,
    user,
    cart,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    openAuthPrompt,
  } = useApp();

  if (!isCartOpen) return null;

  const freeShippingThreshold = 500000;
  const remaining = Math.max(0, freeShippingThreshold - cartSubtotal);
  const progress = Math.min(100, (cartSubtotal / freeShippingThreshold) * 100);

  return (
    <div className="fixed inset-0 z-[60] flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Drawer */}
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-emerald-600" />
            <h2 className="font-bold text-lg text-slate-900">{t.cart.title}</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            className="p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping progress */}
        {cart.length > 0 && (
          <div className="px-6 py-3 bg-emerald-50/70 border-b border-emerald-100">
            <p className="text-xs font-medium text-emerald-800 mb-1.5">
              {remaining === 0
                ? lang === "vi"
                  ? "Bạn đã đủ điều kiện miễn phí vận chuyển!"
                  : "You've unlocked free shipping!"
                : t.cart.freeShipHint.replace(
                    "{amount}",
                    formatPrice(remaining, lang)
                  )}
            </p>
            <div className="w-full h-1.5 bg-emerald-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
                <ShoppingBag className="w-8 h-8 text-slate-400" />
              </div>
              <p className="font-semibold text-slate-800">{t.cart.empty}</p>
              <p className="text-sm text-slate-500 mt-1 mb-6">
                {t.cart.emptyDesc}
              </p>
              <Link
                href="/products"
                onClick={() => setIsCartOpen(false)}
                className="px-5 py-2.5 rounded-full bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 transition"
              >
                {t.cart.continueShopping}
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 p-3 rounded-2xl border border-slate-100 bg-slate-50/50"
              >
                <img
                  src={item.imageUrl}
                  alt={lang === "vi" ? item.nameVi : item.nameEn}
                  className="w-20 h-20 rounded-xl object-cover bg-white border border-slate-100 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={() => setIsCartOpen(false)}
                    className="font-semibold text-sm text-slate-900 hover:text-emerald-600 line-clamp-2"
                  >
                    {lang === "vi" ? item.nameVi : item.nameEn}
                  </Link>
                  <p className="text-xs text-slate-500 mt-0.5">{item.brand}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="font-bold text-sm text-emerald-700">
                      {formatPrice(item.price * item.quantity, lang)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, item.quantity - 1)
                        }
                        className="w-7 h-7 rounded-lg border border-slate-200 bg-white flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm font-medium">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, item.quantity + 1)
                        }
                        className="w-7 h-7 rounded-lg border border-slate-200 bg-white flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 ml-1 cursor-pointer"
                        title={t.cart.remove}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="border-t border-slate-200 p-6 space-y-4 bg-white">
            <div className="flex items-center justify-between text-base">
              <span className="text-slate-600 font-medium">
                {t.cart.subtotal}
              </span>
              <span className="font-bold text-xl text-slate-900">
                {formatPrice(cartSubtotal, lang)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/cart"
                onClick={() => setIsCartOpen(false)}
                className="py-3 px-4 rounded-xl border border-slate-300 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                {t.cart.viewCart}
              </Link>
              <Link
                href="/checkout"
                onClick={(e) => {
                  if (!user) {
                    e.preventDefault();
                    openAuthPrompt("checkout");
                    return;
                  }
                  setIsCartOpen(false);
                }}
                className="py-3 px-4 rounded-xl bg-emerald-600 text-white text-center text-sm font-semibold hover:bg-emerald-700 transition inline-flex items-center justify-center gap-1.5"
              >
                {t.cart.checkout}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
