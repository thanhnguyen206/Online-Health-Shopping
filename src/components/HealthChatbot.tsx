"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { Bot, Send, X, Sparkles, Loader2 } from "lucide-react";
import { useApp } from "./Providers";
import { formatPrice } from "@/lib/i18n";

interface RecommendedProduct {
  id: string;
  slug: string;
  nameVi: string;
  nameEn: string;
  price: number;
  imageUrl: string;
}

interface Message {
  role: "user" | "assistant";
  content: string;
  products?: RecommendedProduct[];
}

export function HealthChatbot() {
  const { lang } = useApp();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const listRef = useRef<HTMLDivElement>(null);

  const suggestions =
    lang === "vi"
      ? [
          "Vitamin C 1000mg có tác dụng gì?",
          "Gừng và hoa cúc có công dụng gì?",
          "Omega-3 tốt cho tim mạch thế nào?",
        ]
      : [
          "What are the benefits of Vitamin C?",
          "How do ginger and chamomile help?",
          "Tell me about Omega-3 benefits",
        ];

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextMessages: Message[] = [
      ...messages,
      { role: "user", content: trimmed },
    ];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          lang,
          history: nextMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            data.reply ||
            (lang === "vi"
              ? "Xin lỗi, mình chưa thể trả lời lúc này."
              : "Sorry, I couldn't respond right now."),
          products: data.recommendedProducts || [],
        },
      ]);
      setTimeout(() => {
        listRef.current?.scrollTo({
          top: listRef.current.scrollHeight,
          behavior: "smooth",
        });
      }, 50);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            lang === "vi"
              ? "Lỗi kết nối tới máy chủ AI."
              : "Connection error to AI service.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2.5 px-4 py-3.5 rounded-full bg-emerald-600 text-white shadow-xl shadow-emerald-600/30 hover:bg-emerald-700 transition cursor-pointer"
        >
          <Sparkles className="w-5 h-5" />
          <span className="font-semibold text-sm">
            {lang === "vi" ? "Dược sĩ AI" : "AI Pharmacist"}
          </span>
        </button>
      ) : (
        <div className="w-[360px] sm:w-[400px] h-[520px] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-emerald-700 text-white px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm">
                  {lang === "vi"
                    ? "Trợ lý Dược sĩ & Dinh dưỡng AI"
                    : "VitaCare AI Pharmacist"}
                </h3>
                <p className="text-[11px] text-emerald-100">
                  {lang === "vi"
                    ? "Hỏi về thực phẩm, thảo dược, thuốc..."
                    : "Ask about foods, herbs, supplements..."}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={listRef}
            className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50"
          >
            {messages.length === 0 && (
              <div className="space-y-3">
                <div className="bg-white border border-slate-200 rounded-2xl p-3.5 text-xs text-slate-700 leading-relaxed">
                  {lang === "vi"
                    ? "Xin chào! Mình là Dược sĩ AI của VitaCare. Bạn muốn tìm hiểu công dụng của loại thực phẩm, thảo mộc, vitamin hay thuốc nào?"
                    : "Hello! I'm VitaCare's AI Pharmacist. Ask me about the benefits or usage of any food, herb, vitamin, or supplement!"}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => sendMessage(s)}
                      className="text-left text-xs px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 transition cursor-pointer"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  m.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed ${
                    m.role === "user"
                      ? "bg-emerald-600 text-white"
                      : "bg-white border border-slate-200 text-slate-800"
                  }`}
                >
                  {m.content}
                </div>

                {m.products && m.products.length > 0 && (
                  <div className="mt-2 space-y-1.5 w-[85%]">
                    {m.products.map((p) => (
                      <Link
                        key={p.id}
                        href={`/products/${p.slug}`}
                        className="flex items-center gap-2.5 p-2 rounded-xl bg-white border border-emerald-200 hover:bg-emerald-50 transition"
                      >
                        <img
                          src={p.imageUrl}
                          alt={p.nameEn}
                          className="w-9 h-9 rounded-lg bg-slate-50 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-slate-900 truncate">
                            {lang === "vi" ? p.nameVi : p.nameEn}
                          </p>
                          <p className="text-[11px] font-bold text-emerald-700">
                            {formatPrice(p.price, lang)}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                <span>
                  {lang === "vi" ? "Đang phân tích..." : "Thinking..."}
                </span>
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                lang === "vi"
                  ? "Nhập tên thực phẩm, thảo mộc, thuốc..."
                  : "Ask about a food, herb, or medicine..."
              }
              className="flex-1 px-3.5 py-2 text-sm bg-slate-100 rounded-full focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2.5 rounded-full bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
