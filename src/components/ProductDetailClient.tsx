"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Star,
  ShoppingCart,
  CheckCircle2,
  ShieldCheck,
  Truck,
  Plus,
  Minus,
  ChevronRight,
} from "lucide-react";
import { useApp } from "./Providers";
import { formatPrice } from "@/lib/i18n";
import { ProductCard, ProductCardData } from "./ProductCard";

interface ReviewItem {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  user: { id: string; name: string };
}

interface ProductDetailData extends ProductCardData {
  descriptionVi: string;
  descriptionEn: string;
  ingredientsVi: string;
  ingredientsEn: string;
  usageVi: string;
  usageEn: string;
  benefitsVi: string;
  benefitsEn: string;
  reviews: ReviewItem[];
}

export function ProductDetailClient({
  product,
  relatedProducts,
}: {
  product: ProductDetailData;
  relatedProducts: ProductCardData[];
}) {
  const { lang, t, user, addToCart } = useApp();
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState<
    "description" | "ingredients" | "usage" | "reviews"
  >("description");
  const [reviews, setReviews] = useState<ReviewItem[]>(product.reviews);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState("");

  const name = lang === "vi" ? product.nameVi : product.nameEn;
  const description =
    lang === "vi" ? product.descriptionVi : product.descriptionEn;
  const ingredients =
    lang === "vi" ? product.ingredientsVi : product.ingredientsEn;
  const usage = lang === "vi" ? product.usageVi : product.usageEn;
  const benefits = (
    lang === "vi" ? product.benefitsVi : product.benefitsEn
  )
    .split("|")
    .filter(Boolean);

  const handleAdd = () => {
    if (product.stock <= 0) return;
    addToCart(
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
      qty
    );
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    setReviewError("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          rating,
          comment: comment.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReviewError(data.error || "Failed to submit review");
      } else {
        setReviews((prev) => [
          {
            ...data.review,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
        setComment("");
      }
    } catch {
      setReviewError("Network error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-slate-500 mb-6">
        <Link href="/" className="hover:text-emerald-600">
          {t.nav.home}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/products" className="hover:text-emerald-600">
          {t.nav.products}
        </Link>
        {product.category && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link
              href={`/products?category=${product.category.slug}`}
              className="hover:text-emerald-600"
            >
              {lang === "vi"
                ? product.category.nameVi
                : product.category.nameEn}
            </Link>
          </>
        )}
      </nav>

      {/* Main Product Section */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Image */}
        <div className="lg:col-span-5">
          <div className="aspect-square rounded-2xl bg-slate-50 border border-slate-100 overflow-hidden">
            <img
              src={product.imageUrl}
              alt={name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Info */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
              {product.brand}
            </span>
            {product.badge && (
              <span className="px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-bold">
                {product.badge}
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-snug">
            {name}
          </h1>

          <div className="flex items-center gap-4 mt-3 text-sm">
            <div className="flex items-center gap-1 text-amber-500 font-semibold">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span>{product.rating.toFixed(1)}</span>
              <span className="text-slate-400 font-normal">
                ({reviews.length} {lang === "vi" ? "đánh giá" : "reviews"})
              </span>
            </div>
            <span className="text-slate-300">|</span>
            <span
              className={`font-medium ${
                product.stock > 0 ? "text-emerald-600" : "text-rose-600"
              }`}
            >
              {product.stock > 0
                ? t.product.stockCount.replace(
                    "{count}",
                    String(product.stock)
                  )
                : t.product.outOfStock}
            </span>
          </div>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-emerald-700">
              {formatPrice(product.price, lang)}
            </span>
            {product.originalPrice && (
              <span className="text-lg text-slate-400 line-through">
                {formatPrice(product.originalPrice, lang)}
              </span>
            )}
          </div>

          <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
            {description}
          </p>

          {/* Benefits quick list */}
          {benefits.length > 0 && (
            <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {benefits.map((b, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-sm text-slate-700"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          )}

          {/* Quantity & Add to Cart */}
          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-4">
            <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="p-3 text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center font-semibold text-sm">
                {qty}
              </span>
              <button
                type="button"
                onClick={() =>
                  setQty((q) => Math.min(product.stock, q + 1))
                }
                className="p-3 text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={handleAdd}
              className="flex-1 min-w-[200px] py-3.5 px-6 rounded-xl bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 transition inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              {product.stock <= 0
                ? t.product.outOfStock
                : t.product.addToCart}
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 text-xs text-slate-600">
            <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {lang === "vi"
                  ? "100% Chính hãng chuẩn GMP"
                  : "100% Authentic GMP Certified"}
              </span>
            </div>
            <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50">
              <Truck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {lang === "vi"
                  ? "Miễn phí ship đơn từ 500.000₫"
                  : "Free shipping over 500,000 ₫"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Section */}
      <div className="mt-8 bg-white rounded-3xl border border-slate-200/80 overflow-hidden">
        <div className="flex overflow-x-auto border-b border-slate-200 px-6 gap-6">
          {(
            [
              ["description", t.product.description],
              ["ingredients", t.product.ingredients],
              ["usage", t.product.usage],
              ["reviews", `${t.product.reviews} (${reviews.length})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`py-4 text-sm font-semibold border-b-2 whitespace-nowrap transition cursor-pointer ${
                activeTab === key
                  ? "border-emerald-600 text-emerald-700"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="p-6 sm:p-8">
          {activeTab === "description" && (
            <div className="space-y-4 text-slate-700 text-sm sm:text-base leading-relaxed">
              <p>{description}</p>
              <ul className="space-y-2 pt-2">
                {benefits.map((b, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {activeTab === "ingredients" && (
            <div className="text-slate-700 text-sm sm:text-base leading-relaxed">
              <p className="font-medium text-slate-900 mb-2">
                {t.product.ingredients}:
              </p>
              <p>{ingredients}</p>
            </div>
          )}

          {activeTab === "usage" && (
            <div className="text-slate-700 text-sm sm:text-base leading-relaxed">
              <p className="font-medium text-slate-900 mb-2">
                {t.product.usage}:
              </p>
              <p>{usage}</p>
            </div>
          )}

          {activeTab === "reviews" && (
            <div className="space-y-8">
              {/* Write Review */}
              {user ? (
                <form
                  onSubmit={handleReviewSubmit}
                  className="bg-slate-50 rounded-2xl p-5 border border-slate-200/80 space-y-4"
                >
                  <h3 className="font-semibold text-slate-900 text-sm">
                    {t.product.writeReview}
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-600">
                      {t.product.ratingLabel}:
                    </span>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={3}
                    required
                    placeholder={t.product.commentPlaceholder}
                    className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm focus:outline-none focus:border-emerald-500"
                  />
                  {reviewError && (
                    <p className="text-xs text-rose-600">{reviewError}</p>
                  )}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
                  >
                    {t.product.submitReview}
                  </button>
                </form>
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-600 flex items-center justify-between">
                  <span>{t.product.loginToReview}</span>
                  <Link
                    href="/login"
                    className="px-4 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold"
                  >
                    {t.nav.login}
                  </Link>
                </div>
              )}

              {/* Review List */}
              {reviews.length === 0 ? (
                <p className="text-sm text-slate-500">{t.product.noReviews}</p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="border-b border-slate-100 pb-4 last:border-none"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-sm text-slate-900">
                          {rev.user.name}
                        </span>
                        <span className="text-xs text-slate-400">
                          {new Date(rev.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-0.5 mb-2">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < rev.rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-slate-200"
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-sm text-slate-700">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="mt-12">
          <h2 className="text-xl font-bold text-slate-900 mb-6">
            {t.product.relatedTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
