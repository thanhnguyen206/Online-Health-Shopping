"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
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

interface AppContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (typeof dictionary)["vi"] | (typeof dictionary)["en"];
  user: AuthUser | null;
  setUser: (user: AuthUser | null) => void;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function Providers({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("vi");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem("vitacare_lang");
      if (savedLang === "en" || savedLang === "vi") {
        setLangState(savedLang);
      }
      const savedCart = localStorage.getItem("vitacare_cart");
      if (savedCart) {
        setCart(JSON.parse(savedCart));
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
    refreshUser();
  }, []);

  useEffect(() => {
    if (hydrated) {
      try {
        localStorage.setItem("vitacare_cart", JSON.stringify(cart));
      } catch {
        // ignore
      }
    }
  }, [cart, hydrated]);

  const setLang = (next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem("vitacare_lang", next);
    } catch {
      // ignore
    }
  };

  const refreshUser = async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user ?? null);
      }
    } catch {
      setUser(null);
    }
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  };

  const addToCart = (item: Omit<CartItem, "quantity">, qty = 1) => {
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

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        t: dictionary[lang],
        user,
        setUser,
        refreshUser,
        logout,
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartSubtotal,
        isCartOpen,
        setIsCartOpen,
      }}
    >
      {children}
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
