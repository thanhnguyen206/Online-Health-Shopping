"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Pencil,
  Trash2,
  Package,
  ShoppingCart,
  DollarSign,
  AlertTriangle,
  X,
} from "lucide-react";
import { useApp } from "@/components/Providers";
import { formatPrice } from "@/lib/i18n";

interface AdminCategory {
  id: string;
  slug: string;
  nameVi: string;
  nameEn: string;
}

interface AdminProduct {
  id: string;
  slug: string;
  nameVi: string;
  nameEn: string;
  brand: string;
  price: number;
  originalPrice: number | null;
  stock: number;
  imageUrl: string;
  isFeatured: boolean;
  badge: string | null;
  descriptionVi: string;
  descriptionEn: string;
  categoryId: string;
  category: AdminCategory;
}

interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  paymentMethod: string;
  status: "PENDING" | "CONFIRMED" | "SHIPPING" | "DELIVERED" | "CANCELLED";
  totalAmount: number;
  createdAt: string;
  items: { id: string; quantity: number }[];
}

export default function AdminPage() {
  const { lang, t, user } = useApp();
  const [tab, setTab] = useState<"products" | "orders">("products");
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    nameVi: "",
    nameEn: "",
    brand: "VitaPure Labs",
    price: 350000,
    originalPrice: "",
    stock: 50,
    imageUrl: "/images/products/default.svg",
    badge: "",
    isFeatured: false,
    categoryId: "",
    descriptionVi: "",
    descriptionEn: "",
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [pRes, cRes, oRes] = await Promise.all([
        fetch("/api/products"),
        fetch("/api/categories"),
        fetch("/api/orders?scope=all"),
      ]);
      const pData = await pRes.json();
      const cData = await cRes.json();
      const oData = await oRes.json();
      setProducts(pData.products || []);
      setCategories(cData.categories || []);
      setOrders(oData.orders || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === "ADMIN") {
      loadData();
    } else {
      setLoading(false);
    }
  }, [user]);

  if (!user || user.role !== "ADMIN") {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-3xl border border-slate-200 p-8">
          <p className="text-slate-700 font-medium mb-4">
            {lang === "vi"
              ? "Bạn cần đăng nhập bằng tài khoản Quản trị viên (Admin)."
              : "Admin access required."}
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

  const totalRevenue = orders
    .filter((o) => o.status !== "CANCELLED")
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const lowStockCount = products.filter((p) => p.stock <= 30).length;

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      nameVi: "",
      nameEn: "",
      brand: "VitaPure Labs",
      price: 350000,
      originalPrice: "",
      stock: 50,
      imageUrl: "/images/products/default.svg",
      badge: "",
      isFeatured: false,
      categoryId: categories[0]?.id || "",
      descriptionVi: "",
      descriptionEn: "",
    });
    setModalOpen(true);
  };

  const openEditModal = (p: AdminProduct) => {
    setEditingId(p.id);
    setForm({
      nameVi: p.nameVi,
      nameEn: p.nameEn,
      brand: p.brand,
      price: p.price,
      originalPrice: p.originalPrice ? String(p.originalPrice) : "",
      stock: p.stock,
      imageUrl: p.imageUrl,
      badge: p.badge || "",
      isFeatured: p.isFeatured,
      categoryId: p.categoryId,
      descriptionVi: p.descriptionVi,
      descriptionEn: p.descriptionEn,
    });
    setModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      price: Number(form.price),
      originalPrice: form.originalPrice ? Number(form.originalPrice) : null,
      stock: Number(form.stock),
      badge: form.badge || null,
    };

    const url = editingId ? `/api/products/${editingId}` : "/api/products";
    const method = editingId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      setModalOpen(false);
      await loadData();
    }
  };

  const handleDeleteProduct = async (id: string) => {
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } else {
      const data = await res.json();
      alert(data.error || "Cannot delete");
    }
  };

  const handleOrderStatus = async (orderId: string, status: string) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? { ...o, status: status as AdminOrder["status"] }
            : o
        )
      );
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {t.admin.title}
          </h1>
          <p className="text-sm text-slate-500 mt-1">{t.admin.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {t.admin.addProduct}
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
            <span>{t.admin.statsRevenue}</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-slate-900">
            {formatPrice(totalRevenue, lang)}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
            <span>{t.admin.statsOrders}</span>
            <ShoppingCart className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-slate-900">
            {orders.length}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
            <span>{t.admin.statsProducts}</span>
            <Package className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-slate-900">
            {products.length}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
            <span>{t.admin.statsLowStock}</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-amber-600">
            {lowStockCount}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button
          type="button"
          onClick={() => setTab("products")}
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer ${
            tab === "products"
              ? "bg-slate-900 text-white"
              : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
          }`}
        >
          {t.admin.tabProducts} ({products.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("orders")}
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer ${
            tab === "orders"
              ? "bg-slate-900 text-white"
              : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
          }`}
        >
          {t.admin.tabOrders} ({orders.length})
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          Loading...
        </div>
      ) : tab === "products" ? (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Product</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Price</th>
                <th className="px-4 py-3.5">Stock</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.imageUrl}
                        alt={p.nameEn}
                        className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-100 shrink-0"
                      />
                      <div>
                        <div className="font-semibold text-slate-900">
                          {lang === "vi" ? p.nameVi : p.nameEn}
                        </div>
                        <div className="text-xs text-slate-500">{p.brand}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">
                    {lang === "vi" ? p.category.nameVi : p.category.nameEn}
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-slate-900">
                    {formatPrice(p.price, lang)}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        p.stock <= 30
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEditModal(p)}
                      className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(p.id)}
                      className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">{t.account.orderId}</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">{t.account.total}</th>
                <th className="px-4 py-3.5">{t.account.status}</th>
                <th className="px-4 py-3.5">{t.account.date}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-mono font-bold text-slate-900">
                    {o.orderNumber}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-medium text-slate-900">
                      {o.customerName}
                    </div>
                    <div className="text-xs text-slate-500">
                      {o.customerPhone} • {o.shippingAddress}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-bold text-emerald-700">
                    {formatPrice(o.totalAmount, lang)}
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      value={o.status}
                      onChange={(e) => handleOrderStatus(o.id, e.target.value)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-800"
                    >
                      {(
                        [
                          "PENDING",
                          "CONFIRMED",
                          "SHIPPING",
                          "DELIVERED",
                          "CANCELLED",
                        ] as const
                      ).map((st) => (
                        <option key={st} value={st}>
                          {t.statuses[st]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-500">
                    {new Date(o.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900">
                {editingId ? t.admin.editProduct : t.admin.addProduct}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Tên sản phẩm (VI) *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.nameVi}
                    onChange={(e) =>
                      setForm({ ...form, nameVi: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Product Name (EN) *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.nameEn}
                    onChange={(e) =>
                      setForm({ ...form, nameEn: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Brand *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.brand}
                    onChange={(e) =>
                      setForm({ ...form, brand: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Category *
                  </label>
                  <select
                    value={form.categoryId}
                    onChange={(e) =>
                      setForm({ ...form, categoryId: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {lang === "vi" ? c.nameVi : c.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Badge
                  </label>
                  <select
                    value={form.badge}
                    onChange={(e) =>
                      setForm({ ...form, badge: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option value="">None</option>
                    <option value="BESTSELLER">BESTSELLER</option>
                    <option value="NEW">NEW</option>
                    <option value="SALE">SALE</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Price (VND) *
                  </label>
                  <input
                    type="number"
                    required
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Original Price (VND)
                  </label>
                  <input
                    type="number"
                    value={form.originalPrice}
                    onChange={(e) =>
                      setForm({ ...form, originalPrice: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Stock *
                  </label>
                  <input
                    type="number"
                    required
                    value={form.stock}
                    onChange={(e) =>
                      setForm({ ...form, stock: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Image URL
                </label>
                <input
                  type="text"
                  value={form.imageUrl}
                  onChange={(e) =>
                    setForm({ ...form, imageUrl: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Mô tả (VI)
                  </label>
                  <textarea
                    rows={2}
                    value={form.descriptionVi}
                    onChange={(e) =>
                      setForm({ ...form, descriptionVi: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Description (EN)
                  </label>
                  <textarea
                    rows={2}
                    value={form.descriptionEn}
                    onChange={(e) =>
                      setForm({ ...form, descriptionEn: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) =>
                    setForm({ ...form, isFeatured: e.target.checked })
                  }
                  className="accent-emerald-600"
                />
                Featured on Home Page
              </label>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 cursor-pointer"
                >
                  {t.admin.cancel}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 cursor-pointer"
                >
                  {t.admin.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
