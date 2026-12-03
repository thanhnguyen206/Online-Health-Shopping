"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Bot,
  Send,
  Minus,
  Maximize2,
  Minimize2,
  Sparkles,
  Loader2,
  ShoppingCart,
  Check,
  RotateCcw,
  ExternalLink,
  Stethoscope,
} from "lucide-react";
import { useApp } from "./Providers";
import { formatPrice } from "@/lib/i18n";

interface RecommendedProduct {
  id: string;
  slug: string;
  nameVi: string;
  nameEn: string;
  brand: string;
  price: number;
  originalPrice?: number | null;
  stock: number;
  imageUrl: string;
}

interface Message {
  role: "user" | "assistant";
  content: string;
  products?: RecommendedProduct[];
  followUpQuestions?: string[];
}

const CHAT_STORAGE_KEY = "vitacare_ai_chat_v1";

function renderInlineMarkdown(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return tokens.map((token, i) => {
    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return (
        <strong key={i} className="font-semibold text-slate-900">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
      return (
        <em key={i} className="italic text-slate-600">
          {token.slice(1, -1)}
        </em>
      );
    }
    if (token.startsWith("`") && token.endsWith("`") && token.length > 2) {
      return (
        <code
          key={i}
          className="px-1 py-0.5 rounded bg-slate-100 text-emerald-700 text-[0.9em] font-mono"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{token}</React.Fragment>;
  });
}

function FormattedMessage({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const blocks: React.ReactNode[] = [];
  let listItems: { ordered: boolean; items: string[] } | null = null;

  const flushList = (keyPrefix: number) => {
    if (!listItems) return;
    if (listItems.ordered) {
      blocks.push(
        <ol key={`ol-${keyPrefix}`} className="list-decimal pl-4 space-y-1 my-1.5">
          {listItems.items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInlineMarkdown(item)}
            </li>
          ))}
        </ol>
      );
    } else {
      blocks.push(
        <ul key={`ul-${keyPrefix}`} className="list-disc pl-4 space-y-1 my-1.5">
          {listItems.items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInlineMarkdown(item)}
            </li>
          ))}
        </ul>
      );
    }
    listItems = null;
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();

    if (!line) {
      flushList(idx);
      return;
    }

    const headingMatch = line.match(/^#{1,3}\s+(.+)$/);
    if (headingMatch) {
      flushList(idx);
      blocks.push(
        <h4
          key={`h-${idx}`}
          className="font-bold text-emerald-800 text-[13px] mt-2 first:mt-0 mb-1"
        >
          {renderInlineMarkdown(headingMatch[1])}
        </h4>
      );
      return;
    }

    const bulletMatch = line.match(/^[-•*]\s+(.+)$/);
    if (bulletMatch) {
      if (listItems && listItems.ordered) flushList(idx);
      if (!listItems) listItems = { ordered: false, items: [] };
      listItems.items.push(bulletMatch[1]);
      return;
    }

    const orderedMatch = line.match(/^\d+[.)]\s+(.+)$/);
    if (orderedMatch) {
      if (listItems && !listItems.ordered) flushList(idx);
      if (!listItems) listItems = { ordered: true, items: [] };
      listItems.items.push(orderedMatch[1]);
      return;
    }

    flushList(idx);

    const isDisclaimer =
      line.toLowerCase().includes("lưu ý:") ||
      line.toLowerCase().includes("note:");
    blocks.push(
      <p
        key={`p-${idx}`}
        className={
          isDisclaimer
            ? "mt-2 pt-2 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed"
            : "leading-relaxed my-1 first:mt-0 last:mb-0"
        }
      >
        {renderInlineMarkdown(line)}
      </p>
    );
  });

  flushList(lines.length);

  return <div className="space-y-0.5">{blocks}</div>;
}

export function HealthChatbot() {
  const { lang, addToCart, isCartOpen } = useApp();
  const [open, setOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [pinnedLarge, setPinnedLarge] = useState(false);
  const [suppressHoverExpand, setSuppressHoverExpand] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [addedProductId, setAddedProductId] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const hasHydratedRef = useRef(false);

  const isExpanded =
    pinnedLarge || isInputFocused || (isHovered && !suppressHoverExpand);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const saved = sessionStorage.getItem(CHAT_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) setMessages(parsed);
        }
      } catch {
        // ignore storage errors
      } finally {
        hasHydratedRef.current = true;
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!hasHydratedRef.current) return;
    try {
      sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // ignore storage errors
    }
  }, [messages]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      listRef.current?.scrollTo({
        top: listRef.current.scrollHeight,
        behavior: "smooth",
      });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [messages, loading, open, isExpanded]);

  const suggestions =
    lang === "vi"
      ? [
          "Vitamin C 1000mg có tác dụng gì?",
          "Gừng, nghệ và hoa cúc hỗ trợ sức khỏe thế nào?",
          "Hay mệt mỏi, khó ngủ nên ăn uống và bổ sung gì?",
          "Omega-3 tốt cho tim mạch và mắt ra sao?",
        ]
      : [
          "What are the benefits of Liposomal Vitamin C?",
          "How do ginger, turmeric, and chamomile help?",
          "What foods or supplements support better sleep?",
          "How does Omega-3 support heart and brain health?",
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
              ? "Xin lỗi, mình chưa thể xử lý câu hỏi này lúc này. Bạn thử diễn đạt lại nhé!"
              : "Sorry, I couldn't process that right now. Please try rephrasing!"),
          products: Array.isArray(data.recommendedProducts)
            ? data.recommendedProducts
            : [],
          followUpQuestions: Array.isArray(data.followUpQuestions)
            ? data.followUpQuestions
            : [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            lang === "vi"
              ? "Kết nối tạm thời bị gián đoạn. Vui lòng kiểm tra mạng và thử gửi lại nhé."
              : "Connection interrupted. Please check your internet connection and try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAdd = (p: RecommendedProduct) => {
    if (p.stock <= 0) return;
    const added = addToCart(
      {
        id: p.id,
        slug: p.slug,
        nameVi: p.nameVi,
        nameEn: p.nameEn,
        price: p.price,
        imageUrl: p.imageUrl,
        brand: p.brand,
        stock: p.stock,
      },
      1
    );
    if (added) {
      setAddedProductId(p.id);
      window.setTimeout(() => setAddedProductId(null), 1300);
    }
  };

  const handleMinimize = () => {
    setOpen(false);
    setIsHovered(false);
    setIsInputFocused(false);
    setSuppressHoverExpand(false);
  };

  const handleTogglePinSize = () => {
    if (isExpanded) {
      setPinnedLarge(false);
      setIsInputFocused(false);
      setSuppressHoverExpand(true);
    } else {
      setPinnedLarge(true);
      setSuppressHoverExpand(false);
    }
  };

  if (isCartOpen) return null;

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40">
      {!open ? (
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            setIsHovered(true);
            setSuppressHoverExpand(false);
          }}
          aria-label={
            lang === "vi" ? "Mở Dược sĩ AI tư vấn" : "Open AI Pharmacist"
          }
          className="group relative inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-xl shadow-emerald-700/30 hover:shadow-2xl hover:shadow-emerald-700/40 hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
        >
          <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-white/15 shrink-0">
            <Stethoscope className="w-4 h-4" />
            <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lime-300 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-lime-400 border border-emerald-700" />
            </span>
          </span>

          <div className="text-left pr-1">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-sm leading-none">
                {lang === "vi" ? "Dược sĩ AI" : "AI Pharmacist"}
              </span>
              {messages.length > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-white text-emerald-700 leading-none">
                  {messages.length}
                </span>
              )}
            </div>
            <span className="block max-w-0 overflow-hidden whitespace-nowrap text-[11px] text-emerald-100 opacity-0 group-hover:max-w-[220px] group-hover:opacity-100 group-hover:mt-0.5 transition-all duration-300">
              {lang === "vi"
                ? "Tư vấn thuốc, thảo dược & dinh dưỡng"
                : "Herbs, foods, supplements & care"}
            </span>
          </div>
        </button>
      ) : (
        <div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => {
            setIsHovered(false);
            setSuppressHoverExpand(false);
          }}
          className={`bg-white rounded-3xl border border-slate-200/90 flex flex-col overflow-hidden transition-all duration-300 ease-out origin-bottom-right ${
            isExpanded
              ? "w-[calc(100vw-2rem)] sm:w-[480px] md:w-[540px] h-[76vh] sm:h-[600px] sm:max-h-[84vh] shadow-2xl shadow-emerald-950/20 ring-1 ring-emerald-500/20"
              : "w-[calc(100vw-2rem)] sm:w-[335px] h-[70vh] sm:h-[395px] shadow-xl shadow-slate-900/15"
          }`}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 text-white px-4 py-3.5 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5" />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-lime-400 border-2 border-emerald-700" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-sm truncate">
                    {lang === "vi"
                      ? "Dược sĩ & Dinh dưỡng AI"
                      : "VitaCare AI Pharmacist"}
                  </h3>
                  <Sparkles className="w-3.5 h-3.5 text-amber-200 shrink-0" />
                </div>
                <p className="text-[11px] text-emerald-100 truncate">
                  {isExpanded
                    ? lang === "vi"
                      ? "Trực tuyến 24/7 • Tư vấn chuyên sâu"
                      : "Online 24/7 • Clinical & product advisor"
                    : lang === "vi"
                      ? "Di chuột để phóng to • Trực tuyến"
                      : "Hover to expand • Online"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMessages([])}
                  title={lang === "vi" ? "Cuộc trò chuyện mới" : "New chat"}
                  aria-label={lang === "vi" ? "Cuộc trò chuyện mới" : "New chat"}
                  className="p-1.5 rounded-lg hover:bg-white/15 text-emerald-50 transition cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={handleTogglePinSize}
                title={
                  isExpanded
                    ? lang === "vi"
                      ? "Thu gọn khung chat"
                      : "Shrink chat window"
                    : lang === "vi"
                      ? "Giữ khung chat lớn"
                      : "Keep chat expanded"
                }
                aria-label={
                  isExpanded
                    ? lang === "vi"
                      ? "Thu gọn khung chat"
                      : "Shrink chat window"
                    : lang === "vi"
                      ? "Phóng to khung chat"
                      : "Expand chat window"
                }
                className="hidden sm:inline-flex p-1.5 rounded-lg hover:bg-white/15 text-emerald-50 transition cursor-pointer"
              >
                {isExpanded ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                onClick={handleMinimize}
                title={lang === "vi" ? "Thu nhỏ xuống góc" : "Minimize chat"}
                aria-label={
                  lang === "vi" ? "Thu nhỏ xuống góc" : "Minimize chat"
                }
                className="p-1.5 rounded-lg hover:bg-white/15 text-emerald-50 transition cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={listRef}
            className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-3.5 bg-slate-50/80"
          >
            {messages.length === 0 && (
              <div className="space-y-3">
                <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 text-xs sm:text-[13px] text-slate-700 leading-relaxed shadow-xs">
                  {lang === "vi"
                    ? "Xin chào! Mình là Dược sĩ AI của VitaCare Health. Bạn có thể hỏi bất kỳ câu hỏi nào về công dụng thực phẩm, thảo mộc, vitamin, thuốc, hoặc nhờ tư vấn sản phẩm phù hợp với tình trạng sức khỏe."
                    : "Hello! I'm VitaCare Health's AI Pharmacist. Ask me anything about foods, herbs, vitamins, medications, or personalized supplement recommendations from our catalog."}
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2 px-1">
                    {lang === "vi" ? "Gợi ý câu hỏi" : "Suggested questions"}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {suggestions.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => sendMessage(s)}
                        className="text-left text-xs px-3 py-1.5 rounded-xl bg-white border border-emerald-200 text-emerald-800 hover:bg-emerald-50 hover:border-emerald-300 transition cursor-pointer shadow-2xs"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {messages.map((m, idx) => {
              const isLatestAssistant =
                m.role === "assistant" && idx === messages.length - 1;
              return (
                <div
                  key={idx}
                  className={`flex flex-col ${
                    m.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] shadow-2xs ${
                      m.role === "user"
                        ? "max-w-[85%] bg-emerald-600 text-white whitespace-pre-wrap leading-relaxed"
                        : "max-w-[92%] bg-white border border-slate-200/90 text-slate-800"
                    }`}
                  >
                    {m.role === "user" ? (
                      m.content
                    ) : (
                      <FormattedMessage content={m.content} />
                    )}
                  </div>

                  {m.products && m.products.length > 0 && (
                    <div className="mt-2 space-y-1.5 w-[92%]">
                      <p className="text-[11px] font-semibold text-slate-500 px-1">
                        {lang === "vi"
                          ? "Sản phẩm gợi ý tại VitaCare:"
                          : "Recommended from VitaCare:"}
                      </p>
                      {m.products.map((p) => {
                        const justAdded = addedProductId === p.id;
                        return (
                          <div
                            key={p.id}
                            className="flex items-center gap-2.5 p-2 rounded-xl bg-white border border-emerald-200/90 hover:border-emerald-300 shadow-2xs transition"
                          >
                            <Link
                              href={`/products/${p.slug}`}
                              className="flex items-center gap-2.5 min-w-0 flex-1 group"
                            >
                              <Image
                                src={p.imageUrl}
                                alt={lang === "vi" ? p.nameVi : p.nameEn}
                                width={44}
                                height={44}
                                className="w-11 h-11 rounded-lg object-cover bg-slate-50 shrink-0 border border-slate-100"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold text-slate-900 truncate group-hover:text-emerald-700 transition flex items-center gap-1">
                                  <span className="truncate">
                                    {lang === "vi" ? p.nameVi : p.nameEn}
                                  </span>
                                  <ExternalLink className="w-3 h-3 shrink-0 opacity-50" />
                                </p>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  <span className="text-[11px] font-bold text-emerald-700">
                                    {formatPrice(p.price, lang)}
                                  </span>
                                  {p.originalPrice && p.originalPrice > p.price && (
                                    <span className="text-[10px] text-slate-400 line-through">
                                      {formatPrice(p.originalPrice, lang)}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </Link>

                            <button
                              type="button"
                              disabled={p.stock <= 0}
                              onClick={() => handleQuickAdd(p)}
                              title={
                                lang === "vi"
                                  ? "Thêm vào giỏ hàng"
                                  : "Add to cart"
                              }
                              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 transition cursor-pointer ${
                                p.stock <= 0
                                  ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                                  : justAdded
                                    ? "bg-emerald-700 text-white"
                                    : "bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white"
                              }`}
                            >
                              {justAdded ? (
                                <Check className="w-3.5 h-3.5" />
                              ) : (
                                <ShoppingCart className="w-3.5 h-3.5" />
                              )}
                              <span>
                                {justAdded
                                  ? lang === "vi"
                                    ? "Đã thêm"
                                    : "Added"
                                  : lang === "vi"
                                    ? "Thêm"
                                    : "Add"}
                              </span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {isLatestAssistant &&
                    !loading &&
                    m.followUpQuestions &&
                    m.followUpQuestions.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5 w-[92%]">
                        {m.followUpQuestions.map((fq) => (
                          <button
                            key={fq}
                            type="button"
                            onClick={() => sendMessage(fq)}
                            className="text-left text-[11px] px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 transition cursor-pointer"
                          >
                            {fq}
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              );
            })}

            {loading && (
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-2xl bg-white border border-slate-200 text-xs text-slate-500 shadow-2xs">
                <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                <span>
                  {lang === "vi"
                    ? "Dược sĩ AI đang phân tích..."
                    : "AI Pharmacist is analyzing..."}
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
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onFocus={() => setIsInputFocused(true)}
              onBlur={() => setIsInputFocused(false)}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                lang === "vi"
                  ? "Hỏi về thực phẩm, thảo mộc, thuốc, triệu chứng..."
                  : "Ask about foods, herbs, medicines, symptoms..."
              }
              className="flex-1 px-3.5 py-2 text-sm bg-slate-100 rounded-full focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label={lang === "vi" ? "Gửi tin nhắn" : "Send message"}
              className="p-2.5 rounded-full bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-45 transition cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
