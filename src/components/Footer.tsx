"use client";

import React from "react";
import Link from "next/link";
import { HeartPulse, ShieldCheck, PhoneCall, Mail, MapPin } from "lucide-react";
import { useApp } from "./Providers";

export function Footer() {
  const { lang, t } = useApp();

  return (
    <footer className="bg-slate-900 text-slate-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-white">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center">
                <HeartPulse className="w-5 h-5" />
              </div>
              <span className="font-bold text-lg">VitaCare Health</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              {t.footer.desc}
            </p>
            <div className="inline-flex items-center gap-2 text-xs text-emerald-400 font-medium pt-1">
              <ShieldCheck className="w-4 h-4" />
              <span>GMP & ISO 13485 Certified</span>
            </div>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-3 text-sm">
              {t.footer.links}
            </h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link href="/products" className="hover:text-emerald-400">
                  {t.nav.products}
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=vitamins-supplements"
                  className="hover:text-emerald-400"
                >
                  {lang === "vi" ? "Vitamin & Khoáng chất" : "Vitamins & Minerals"}
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=medical-devices"
                  className="hover:text-emerald-400"
                >
                  {lang === "vi" ? "Thiết bị y tế" : "Medical Devices"}
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-emerald-400">
                  {t.nav.account}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-3 text-sm">
              {t.footer.support}
            </h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                {lang === "vi"
                  ? "Chính sách đổi trả 30 ngày"
                  : "30-Day Return Policy"}
              </li>
              <li>
                {lang === "vi"
                  ? "Giao hàng toàn quốc 24-48h"
                  : "Nationwide Delivery 24-48h"}
              </li>
              <li>
                {lang === "vi"
                  ? "Tư vấn dược sĩ trực tuyến"
                  : "Online Pharmacist Consultation"}
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-3 text-sm">
              {t.footer.contact}
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>1900 6868 (8:00 - 22:00)</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>care@vitacare.vn</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>123 Nguyễn Văn Cừ, Q.5, TP.HCM</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-10 pt-6 text-center text-xs text-slate-500">
          {t.footer.copyright}
        </div>
      </div>
    </footer>
  );
}
