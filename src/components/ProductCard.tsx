"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Star, ShoppingCart, Check } from "lucide-react";
import { useApp } from "./Providers";
import { formatPrice } from "@/lib/i18n";

export interface ProductCardData {
  id: string;
  slug: string;
  nameVi: string;
  nameEn: string;
  brand: string;
  price: number;
  originalPrice: number | null;
  stock: number;
  imageUrl: string;
  badge: string | null;
  rating: number;
  reviewCount: number;
  category?: {
    nameVi: string;
    nameEn: string;
    slug: string;
  };
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const { lang, t, addToCart } = useApp();
  const [justAdded, setJustAdded] = useState(false);

  const name = lang === "vi" ? product.nameVi : product.nameEn;
  const discount =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) *
            100
        )
      : 0;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (product.stock <= 0) return;
    const added = addToCart(
      {
        id: product.id,
        slug: product.slug,
        nameVi: product.nameVi,
        nameEn: product.nameEn,
        price: product.price,
        imageUrl: product.imageUrl,
        brand: product.brand,
        stock: product.stock,
      },
      1
    );
    if (added) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1200);
    }
  };

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden hover:shadow-lg hover:border-emerald-200 transition-all duration-200 flex flex-col">
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-square bg-slate-50 overflow-hidden block"
      >
        <img
          src={product.imageUrl}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.badge && (
            <span
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase ${
                product.badge === "BESTSELLER"
                  ? "bg-emerald-600 text-white"
                  : product.badge === "NEW"
                  ? "bg-sky-600 text-white"
                  : "bg-rose-600 text-white"
              }`}
            >
              {product.badge}
            </span>
          )}
          {discount > 0 && (
            <span className="px-2 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
              -{discount}%
            </span>
          )}
        </div>
      </Link>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
          <span className="font-medium text-emerald-700">{product.brand}</span>
          <span className="inline-flex items-center gap-1 text-amber-500 font-semibold">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="font-semibold text-slate-900 text-sm sm:text-base line-clamp-2 hover:text-emerald-600 transition mb-3"
        >
          {name}
        </Link>

        <div className="mt-auto pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            <div className="font-bold text-base text-slate-900">
              {formatPrice(product.price, lang)}
            </div>
            {product.originalPrice && (
              <div className="text-xs text-slate-400 line-through">
                {formatPrice(product.originalPrice, lang)}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={handleAdd}
            className={`px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer ${
              product.stock <= 0
                ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                : justAdded
                ? "bg-emerald-700 text-white"
                : "bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white"
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                {t.product.added}
              </>
            ) : (
              <>
                <ShoppingCart className="w-3.5 h-3.5" />
                {product.stock <= 0 ? t.product.outOfStock : t.product.addToCart}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
