"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Package, User as UserIcon, Shield } from "lucide-react";
import { useApp } from "@/components/Providers";
import { formatPrice } from "@/lib/i18n";

interface OrderItemView {
  id: string;
  quantity: number;
  priceAtPurchase: number;
  product: {
    id: string;
    slug: string;
    nameVi: string;
    nameEn: string;
    imageUrl: string;
  };
}

interface OrderView {
  id: string;
  orderNumber: string;
  status: keyof typeof statusColors;
  totalAmount: number;
  createdAt: string;
  paymentMethod: string;
  items: OrderItemView[];
}

const statusColors = {
  PENDING: "bg-amber-100 text-amber-800",
  CONFIRMED: "bg-sky-100 text-sky-800",
  SHIPPING: "bg-indigo-100 text-indigo-800",
  DELIVERED: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-rose-100 text-rose-800",
};

export default function AccountPage() {
  const { lang, t, user } = useApp();
  const [orders, setOrders] = useState<OrderView[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    fetch("/api/orders")
      .then((r) => r.json())
      .then((d) => setOrders(d.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-3xl border border-slate-200 p-8">
          <p className="text-slate-600 mb-4">
            {lang === "vi"
              ? "Vui lòng đăng nhập để xem thông tin tài khoản và đơn hàng."
              : "Please sign in to view your account and orders."}
          </p>
          <Link
            href="/login"
            className="inline-block px-6 py-2.5 rounded-full bg-emerald-600 text-white text-sm font-semibold"
          >
            {t.nav.login}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          {t.account.title}
        </h1>
        {user.role === "ADMIN" && (
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700"
          >
            <Shield className="w-4 h-4" />
            {t.nav.admin}
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Profile Card */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <UserIcon className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900">{user.name}</h2>
                <p className="text-xs text-slate-500">{user.email}</p>
              </div>
            </div>
            <div className="border-t border-slate-100 pt-4 space-y-2 text-sm">
              <div>
                <span className="text-slate-500">{t.auth.phone}: </span>
                <span className="font-medium text-slate-900">
                  {user.phone || "—"}
                </span>
              </div>
              <div>
                <span className="text-slate-500">{t.auth.address}: </span>
                <span className="font-medium text-slate-900">
                  {user.address || "—"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Orders */}
        <div className="lg:col-span-8 space-y-4">
          <h2 className="font-bold text-lg text-slate-900 flex items-center gap-2">
            <Package className="w-5 h-5 text-emerald-600" />
            {t.account.orders}
          </h2>

          {loading ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              Loading...
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              {t.account.noOrders}
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <span className="font-mono font-bold text-sm text-slate-900">
                      {order.orderNumber}
                    </span>
                    <span className="text-xs text-slate-400 ml-3">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      statusColors[order.status] || "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {t.statuses[order.status] || order.status}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between text-sm"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={item.product.imageUrl}
                          alt={item.product.nameEn}
                          className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-100"
                        />
                        <div>
                          <Link
                            href={`/products/${item.product.slug}`}
                            className="font-medium text-slate-800 hover:text-emerald-600"
                          >
                            {lang === "vi"
                              ? item.product.nameVi
                              : item.product.nameEn}
                          </Link>
                          <p className="text-xs text-slate-500">
                            x{item.quantity}
                          </p>
                        </div>
                      </div>
                      <span className="font-semibold text-slate-800">
                        {formatPrice(
                          item.priceAtPurchase * item.quantity,
                          lang
                        )}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-slate-100 pt-3 flex items-center justify-between text-sm">
                  <span className="text-slate-500">{order.paymentMethod}</span>
                  <div className="font-bold text-base text-emerald-700">
                    {t.account.total}: {formatPrice(order.totalAmount, lang)}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
