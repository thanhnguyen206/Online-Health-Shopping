"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Pill,
  Activity,
  HeartPulse,
  Leaf,
  CheckCircle2,
  Truck,
  Award,
} from "lucide-react";
import { useApp } from "./Providers";
import { ProductCard, ProductCardData } from "./ProductCard";

interface CategoryItem {
  id: string;
  slug: string;
  nameVi: string;
  nameEn: string;
  icon: string;
  descriptionVi: string;
  descriptionEn: string;
  _count: { products: number };
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Pill,
  ShieldCheck,
  Sparkles,
  Activity,
  HeartPulse,
  Leaf,
};

export function HomeClient({
  categories,
  featuredProducts,
}: {
  categories: CategoryItem[];
  featuredProducts: ProductCardData[];
}) {
  const { lang, t } = useApp();

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-teal-50 border-b border-emerald-100/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/80 text-emerald-800 text-xs font-semibold">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>{t.hero.badge}</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
                {t.hero.title}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
                {t.hero.subtitle}
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700 shadow-md shadow-emerald-600/20 transition"
                >
                  {t.hero.ctaShop}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#categories"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white border border-slate-200 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition"
                >
                  {t.hero.ctaConsult}
                </a>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-emerald-100">
                <div>
                  <div className="text-xl sm:text-2xl font-bold text-emerald-700">
                    {t.hero.stat1Value}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {t.hero.stat1Label}
                  </div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-bold text-emerald-700">
                    {t.hero.stat2Value}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {t.hero.stat2Label}
                  </div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-bold text-emerald-700">
                    {t.hero.stat3Value}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {t.hero.stat3Label}
                  </div>
                </div>
              </div>
            </div>

            {/* Hero Visual Card */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl p-6 shadow-xl shadow-emerald-900/5 border border-emerald-100 space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <Link
                    href="/products/vitamin-c-1000mg-liposomal"
                    className="p-3 rounded-2xl bg-emerald-50/70 hover:bg-emerald-100/70 transition text-center"
                  >
                    <img
                      src="/images/products/vitamin-c.svg"
                      alt="Vitamin C"
                      className="w-28 h-28 mx-auto rounded-xl"
                    />
                    <p className="text-xs font-semibold text-slate-800 mt-2">
                      Vitamin C 1000mg
                    </p>
                  </Link>
                  <Link
                    href="/products/omega-3-fish-oil-1200mg"
                    className="p-3 rounded-2xl bg-sky-50/70 hover:bg-sky-100/70 transition text-center"
                  >
                    <img
                      src="/images/products/omega-3.svg"
                      alt="Omega 3"
                      className="w-28 h-28 mx-auto rounded-xl"
                    />
                    <p className="text-xs font-semibold text-slate-800 mt-2">
                      Omega-3 1200mg
                    </p>
                  </Link>
                </div>
                <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-900 text-white">
                  <div>
                    <p className="text-xs text-emerald-400 font-semibold uppercase tracking-wider">
                      {lang === "vi" ? "Ưu đãi hôm nay" : "Today's Pick"}
                    </p>
                    <p className="text-sm font-semibold mt-0.5">
                      {lang === "vi"
                        ? "Combo Tăng Đề Kháng & Tim Mạch"
                        : "Immunity & Heart Wellness"}
                    </p>
                  </div>
                  <Link
                    href="/products"
                    className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition shrink-0"
                  >
                    {lang === "vi" ? "Mua ngay" : "Shop"}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section
        id="categories"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14"
      >
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {t.home.categoriesTitle}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {t.home.categoriesSubtitle}
            </p>
          </div>
          <Link
            href="/products"
            className="text-sm font-semibold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
          >
            {t.home.viewAll}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => {
            const Icon = iconMap[cat.icon] || Pill;
            return (
              <Link
                key={cat.id}
                href={`/products?category=${cat.slug}`}
                className="group p-5 rounded-2xl bg-white border border-slate-200/80 hover:border-emerald-300 hover:shadow-md transition flex flex-col items-center text-center"
              >
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white flex items-center justify-center transition mb-3">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-sm text-slate-900">
                  {lang === "vi" ? cat.nameVi : cat.nameEn}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {cat._count.products}{" "}
                  {lang === "vi" ? "sản phẩm" : "products"}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {t.home.featuredTitle}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {t.home.featuredSubtitle}
            </p>
          </div>
          <Link
            href="/products"
            className="text-sm font-semibold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
          >
            {t.home.viewAll}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="bg-white rounded-3xl border border-slate-200/80 p-8 sm:p-10">
          <h2 className="text-2xl font-bold text-slate-900 text-center mb-8">
            {t.home.trustTitle}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">
                  {t.home.trust1Title}
                </h3>
                <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                  {t.home.trust1Desc}
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">
                  {t.home.trust2Title}
                </h3>
                <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                  {t.home.trust2Desc}
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <Truck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">
                  {t.home.trust3Title}
                </h3>
                <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                  {t.home.trust3Desc}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
