"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Lock, LogIn, UserPlus, X } from "lucide-react";
import { dictionary, Lang } from "@/lib/i18n";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
  phone?: string | null;
  address?: string | null;
}

export interface CartItem {
  id: string;
  slug: string;
  nameVi: string;
  nameEn: string;
  price: number;
  imageUrl: string;
  brand: string;
  quantity: number;
  stock: number;
}

type AuthPromptReason = "cart" | "checkout" | null;

interface AppContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (typeof dictionary)["vi"] | (typeof dictionary)["en"];
  user: AuthUser | null;
  authChecked: boolean;
  setUser: (user: AuthUser | null) => void;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, "quantity">, qty?: number) => boolean;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  openAuthPrompt: (reason?: "cart" | "checkout") => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function getUserCartKey(userId: string) {
  return `vitacare_cart_${userId}`;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("vi");
  const [user, setUserState] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [authPromptReason, setAuthPromptReason] = useState<AuthPromptReason>(null);
  const cartLoadedForUserRef = useRef<string | null>(null);

  const loadCartForUser = (nextUser: AuthUser | null) => {
    try {
      // Remove legacy shared guest cart key so guests always start with 0 items
      localStorage.removeItem("vitacare_cart");
      if (!nextUser) {
        cartLoadedForUserRef.current = null;
        setCart([]);
        return;
      }
      const saved = localStorage.getItem(getUserCartKey(nextUser.id));
      cartLoadedForUserRef.current = nextUser.id;
      if (saved) {
        const parsed = JSON.parse(saved);
        setCart(Array.isArray(parsed) ? parsed : []);
      } else {
        setCart([]);
      }
    } catch {
      setCart([]);
    }
  };

  const setUser = (nextUser: AuthUser | null) => {
    setUserState(nextUser);
    loadCartForUser(nextUser);
  };

  const refreshUser = async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const nextUser: AuthUser | null = data.user ?? null;
        setUserState(nextUser);
        loadCartForUser(nextUser);
      } else {
        setUserState(null);
        loadCartForUser(null);
      }
    } catch {
      setUserState(null);
      loadCartForUser(null);
    } finally {
      setAuthChecked(true);
    }
  };

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const savedLang = localStorage.getItem("vitacare_lang");
        if (savedLang === "en" || savedLang === "vi") {
          setLangState(savedLang);
        }
      localStorage.removeItem("vitacare_cart");
      } catch {
        // ignore storage errors
      }
      void refreshUser();
    }, 0);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!user || cartLoadedForUserRef.current !== user.id) return;
    try {
      localStorage.setItem(getUserCartKey(user.id), JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart, user]);

  const setLang = (next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem("vitacare_lang", next);
    } catch {
      // ignore
    }
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUserState(null);
    cartLoadedForUserRef.current = null;
    setCart([]);
    setIsCartOpen(false);
  };

  const openAuthPrompt = (reason: "cart" | "checkout" = "cart") => {
    setIsCartOpen(false);
    setAuthPromptReason(reason);
  };

  const addToCart = (item: Omit<CartItem, "quantity">, qty = 1): boolean => {
    if (!user) {
      openAuthPrompt("cart");
      return false;
    }

    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id
            ? { ...i, quantity: Math.min(i.stock, i.quantity + qty) }
            : i
        );
      }
      return [...prev, { ...item, quantity: Math.min(item.stock, qty) }];
    });
    setIsCartOpen(true);
    return true;
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, quantity: Math.min(i.stock, quantity) } : i
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartCount = user ? cart.reduce((sum, item) => sum + item.quantity, 0) : 0;
  const cartSubtotal = user
    ? cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
    : 0;

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        t: dictionary[lang],
        user,
        authChecked,
        setUser,
        refreshUser,
        logout,
        cart: user ? cart : [],
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartSubtotal,
        isCartOpen,
        setIsCartOpen,
        openAuthPrompt,
      }}
    >
      {children}

      {authPromptReason && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
          onClick={() => setAuthPromptReason(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 sm:p-7 relative"
          >
            <button
              type="button"
              onClick={() => setAuthPromptReason(null)}
              aria-label={lang === "vi" ? "Đóng" : "Close"}
              className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
              <Lock className="w-6 h-6" />
            </div>

            <h3 className="text-lg font-bold text-slate-900 text-center">
              {lang === "vi"
                ? "Vui lòng đăng nhập để mua hàng"
                : "Sign in required to shop"}
            </h3>

            <p className="text-sm text-slate-600 text-center mt-2 leading-relaxed">
              {authPromptReason === "checkout"
                ? lang === "vi"
                  ? "Bạn chưa có tài khoản hoặc chưa đăng nhập. Vui lòng đăng nhập hoặc đăng ký tài khoản để tiến hành thanh toán đơn hàng."
                  : "You are not signed in yet. Please sign in or create an account to proceed with checkout."
                : lang === "vi"
                  ? "Bạn chưa có tài khoản hoặc chưa đăng nhập. Vui lòng đăng nhập hoặc đăng ký tài khoản để thêm sản phẩm vào giỏ hàng và mua sắm."
                  : "You are not signed in yet. Please sign in or create an account to add products to your cart and place an order."}
            </p>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                href="/login"
                onClick={() => setAuthPromptReason(null)}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition"
              >
                <LogIn className="w-4 h-4" />
                {lang === "vi" ? "Đăng nhập" : "Sign In"}
              </Link>
              <Link
                href="/register"
                onClick={() => setAuthPromptReason(null)}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 text-sm font-semibold hover:bg-emerald-100 transition"
              >
                <UserPlus className="w-4 h-4" />
                {lang === "vi" ? "Đăng ký ngay" : "Register"}
              </Link>
            </div>
          </div>
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside Providers");
  }
  return ctx;
}
