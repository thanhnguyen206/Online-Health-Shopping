import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface CatalogProduct {
  id: string;
  slug: string;
  nameVi: string;
  nameEn: string;
  brand: string;
  price: number;
  originalPrice: number | null;
  stock: number;
  imageUrl: string;
  descriptionVi: string;
  descriptionEn: string;
  ingredientsVi: string;
  ingredientsEn: string;
  benefitsVi: string;
  benefitsEn: string;
  usageVi: string;
  usageEn: string;
  category: {
    slug: string;
    nameVi: string;
    nameEn: string;
  };
}

const STOP_WORDS = new Set([
  // Vietnamese common words
  "tôi", "mình", "bạn", "cho", "hỏi", "về", "các", "loại", "này", "kia",
  "đó", "của", "và", "hay", "hoặc", "là", "gì", "như", "thế", "nào",
  "có", "tác", "dụng", "công", "hiệu", "quả", "uống", "ăn", "dùng",
  "được", "không", "nên", "cần", "muốn", "tìm", "mua", "giá", "bao",
  "nhiêu", "với", "khi", "đang", "bị", "bệnh", "người", "sức", "khỏe",
  "thuốc", "thực", "phẩm", "chức", "năng", "thảo", "dược", "cây", "trà",
  "viên", "hỗ", "trợ", "tốt", "nhất", "trong", "shop", "cửa", "hàng",
  // English common words
  "what", "how", "the", "and", "for", "with", "that", "this", "are",
  "can", "you", "tell", "about", "benefits", "effect", "effects", "good",
  "best", "help", "support", "food", "foods", "herb", "herbs", "medicine",
  "supplement", "supplements", "take", "using", "have", "from", "your",
]);

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}

function findMatchingProducts(query: string, products: CatalogProduct[]): CatalogProduct[] {
  const normQuery = normalizeText(query);
  const rawTokens = query
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));

  const normTokens = rawTokens.map(normalizeText).filter((t) => t.length >= 3);
  if (normTokens.length === 0) return [];

  const scored = products
    .map((p) => {
      const nameHay = normalizeText(`${p.nameVi} ${p.nameEn} ${p.brand}`);
      const detailHay = normalizeText(
        `${p.category.nameVi} ${p.category.nameEn} ${p.ingredientsVi} ${p.ingredientsEn} ${p.benefitsVi} ${p.benefitsEn} ${p.descriptionVi} ${p.descriptionEn}`
      );
      let score = 0;

      // Full phrase boost if user typed product name
      if (normQuery.length >= 4 && (nameHay.includes(normQuery) || detailHay.includes(normQuery))) {
        score += 6;
      }

      for (const tok of normTokens) {
        if (nameHay.includes(tok)) score += 3;
        else if (detailHay.includes(tok)) score += 1.5;
      }

      // Slightly prefer in-stock items
      if (score > 0 && p.stock > 0) score += 0.25;

      return { product: p, score };
    })
    .filter((entry) => entry.score >= 2.5)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 3).map((entry) => entry.product);
}

function serializeRecommendedProduct(p: CatalogProduct) {
  return {
    id: p.id,
    slug: p.slug,
    nameVi: p.nameVi,
    nameEn: p.nameEn,
    brand: p.brand,
    price: p.price,
    originalPrice: p.originalPrice,
    stock: p.stock,
    imageUrl: p.imageUrl,
  };
}

interface StructuredAIResponse {
  reply: string;
  recommendedSlugs: string[];
  followUpQuestions: string[];
}

function extractGeminiText(aiData: Record<string, unknown>): string {
  const candidates = aiData?.candidates as
    | Array<{ content?: { parts?: Array<{ text?: string; thought?: boolean }> } }>
    | undefined;
  const parts = candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return "";
  return parts
    .filter((part) => !part.thought && typeof part.text === "string")
    .map((part) => part.text as string)
    .join("")
    .trim();
}

function parseStructuredOutput(rawText: string): StructuredAIResponse | null {
  if (!rawText) return null;
  const cleaned = rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  try {
    const parsed = JSON.parse(cleaned) as Partial<StructuredAIResponse>;
    if (typeof parsed.reply === "string" && parsed.reply.trim()) {
      return {
        reply: parsed.reply.trim(),
        recommendedSlugs: Array.isArray(parsed.recommendedSlugs)
          ? parsed.recommendedSlugs.filter((s): s is string => typeof s === "string")
          : [],
        followUpQuestions: Array.isArray(parsed.followUpQuestions)
          ? parsed.followUpQuestions
              .filter((s): s is string => typeof s === "string" && s.trim().length > 0)
              .slice(0, 3)
          : [],
      };
    }
  } catch {
    // If model returned plain markdown text instead of JSON, still use it cleanly
  }
  return {
    reply: rawText,
    recommendedSlugs: [],
    followUpQuestions: [],
  };
}

async function callGeminiWithFallback(
  geminiKey: string,
  systemPrompt: string,
  contents: Array<{ role: string; parts: Array<{ text: string }> }>
): Promise<{ result: StructuredAIResponse; model: string } | null> {
  const preferred = process.env.GEMINI_MODEL?.trim();
  const models = Array.from(
    new Set(
      [
        preferred,
        "gemini-3.5-flash-lite",
        "gemini-flash-lite-latest",
      ].filter((m): m is string => Boolean(m))
    )
  );

  for (const model of models) {
    try {
      const aiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          model
        )}:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(22000),
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig: {
              temperature: 0.45,
              maxOutputTokens: 950,
              responseMimeType: "application/json",
              responseSchema: {
                type: "OBJECT",
                properties: {
                  reply: { type: "STRING" },
                  recommendedSlugs: {
                    type: "ARRAY",
                    items: { type: "STRING" },
                  },
                  followUpQuestions: {
                    type: "ARRAY",
                    items: { type: "STRING" },
                  },
                },
                required: ["reply", "recommendedSlugs", "followUpQuestions"],
              },
            },
          }),
        }
      );

      if (!aiRes.ok) {
        const errBody = await aiRes.text().catch(() => "");
        console.warn(
          `[AI Chat] Model ${model} returned ${aiRes.status}: ${errBody.slice(0, 220)}`
        );
        continue;
      }

      const aiData = (await aiRes.json()) as Record<string, unknown>;
      const rawText = extractGeminiText(aiData);
      const parsed = parseStructuredOutput(rawText);
      if (parsed) {
        return { result: parsed, model };
      }
    } catch (err) {
      console.warn(`[AI Chat] Model ${model} request error:`, err);
    }
  }

  return null;
}

export async function POST(req: NextRequest) {
  try {
    const { message, history = [], lang = "vi" } = (await req.json()) as {
      message: string;
      history?: ChatMessage[];
      lang?: "vi" | "en";
    };

    if (!message?.trim()) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    const q = message.trim();

    // Load live catalog from PostgreSQL for grounded recommendations
    let products: CatalogProduct[] = [];
    try {
      products = await prisma.product.findMany({
        include: {
          category: {
            select: { slug: true, nameVi: true, nameEn: true },
          },
        },
        orderBy: [{ isFeatured: "desc" }, { rating: "desc" }],
        take: 100,
      });
    } catch (dbErr) {
      console.error("[AI Chat] Failed to load product catalog:", dbErr);
    }

    const catalogContext =
      products.length > 0
        ? products
            .map((p) =>
              lang === "vi"
                ? `- [slug: ${p.slug}] ${p.nameVi} (${p.brand}) | Danh mục: ${p.category.nameVi} | Giá: ${p.price.toLocaleString("vi-VN")}₫ | Tồn kho: ${p.stock > 0 ? p.stock : "Hết hàng"} | Thành phần: ${p.ingredientsVi} | Công dụng: ${p.benefitsVi} | Cách dùng: ${p.usageVi}`
                : `- [slug: ${p.slug}] ${p.nameEn} (${p.brand}) | Category: ${p.category.nameEn} | Price: ${p.price.toLocaleString("en-US")}₫ | Stock: ${p.stock > 0 ? p.stock : "Out of stock"} | Ingredients: ${p.ingredientsEn} | Benefits: ${p.benefitsEn} | Usage: ${p.usageEn}`
            )
            .join("\n")
        : lang === "vi"
          ? "(Hiện chưa có dữ liệu sản phẩm trực tiếp trong kho.)"
          : "(Live store catalog is temporarily unavailable.)";

    const geminiKey = process.env.GEMINI_API_KEY?.trim();

    if (geminiKey) {
      const systemPrompt =
        lang === "vi"
          ? `Bạn là Dược sĩ AI & Chuyên gia Dinh dưỡng cao cấp của nhà thuốc trực tuyến VitaCare Health.
Nhiệm vụ: Tư vấn chuyên sâu, khoa học, thân thiện và dễ hiểu về mọi loại thực phẩm, rau củ quả, thảo dược/thực vật, vitamin, thực phẩm bảo vệ sức khỏe, thuốc thông dụng và tình trạng sức khỏe thường gặp.

Cách trả lời chuẩn trang web nhà thuốc thực thụ:
1. Trả lời bằng tiếng Việt tự nhiên, chuyên nghiệp, dùng Markdown rõ ràng (tiêu đề ngắn \`###\`, chữ **in đậm**, gạch đầu dòng \`-\`).
2. Nếu người dùng hỏi về thực phẩm, thảo mộc, hoạt chất hay triệu chứng: giải thích rõ hoạt chất chính, công dụng đối với sức khỏe, cách dùng hợp lý và lưu ý/tương tác thuốc an toàn (chống chỉ định nếu có).
3. Nếu trong danh mục sản phẩm VitaCare bên dưới có sản phẩm thực sự phù hợp và còn hàng, hãy nhắc tên tự nhiên trong câu trả lời và đưa đúng \`slug\` của sản phẩm đó vào mảng \`recommendedSlugs\` (tối đa 3 slug, chỉ chọn slug có thật trong danh sách). Nếu không có sản phẩm phù hợp trực tiếp, để \`recommendedSlugs: []\`.
4. Tạo 2-3 câu hỏi gợi ý tiếp theo ngắn gọn trong \`followUpQuestions\` để khách hàng bấm hỏi tiếp nếu cần.
5. Luôn kết thúc phần \`reply\` bằng 1 dòng lưu ý y khoa ngắn gọn: "*Lưu ý: Thông tin chỉ mang tính tham khảo, không thay thế chẩn đoán hoặc đơn thuốc của bác sĩ.*"

Dữ liệu sản phẩm hiện có tại VitaCare Health:
${catalogContext}`
          : `You are the senior AI Pharmacist & Clinical Nutrition Advisor for VitaCare Health.
Mission: Provide accurate, evidence-based, warm, and easy-to-read guidance on foods, botanicals/herbs, vitamins, supplements, common OTC/prescription medications (general info), and everyday wellness topics.

Formatting & Behavior:
1. Reply in clear, professional English using clean Markdown (\`###\` short headers, **bold**, \`-\` bullet points).
2. Explain active compounds, key health benefits, practical usage, and important safety precautions or drug interactions.
3. Only when genuinely relevant to the user's question, naturally mention suitable in-stock products from VitaCare's live catalog below and include their exact \`slug\` values in \`recommendedSlugs\` (max 3 slugs, strictly from the catalog below). Otherwise return \`recommendedSlugs: []\`.
4. Include 2-3 concise, helpful next questions in \`followUpQuestions\`.
5. End \`reply\` with a brief medical note: "*Note: Information is for educational purposes only and does not replace advice from a licensed doctor or pharmacist.*"

Live VitaCare Health Catalog:
${catalogContext}`;

      const contents = [
        ...history.slice(-8).map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        })),
        { role: "user", parts: [{ text: q }] },
      ];

      const aiOutcome = await callGeminiWithFallback(geminiKey, systemPrompt, contents);

      if (aiOutcome) {
        const productBySlug = new Map(products.map((p) => [p.slug, p]));
        let recommended = aiOutcome.result.recommendedSlugs
          .map((slug) => productBySlug.get(slug))
          .filter((p): p is CatalogProduct => Boolean(p))
          .slice(0, 3);

        // If the AI didn't pick slugs explicitly, check if the query strongly targets a store product
        if (recommended.length === 0 && products.length > 0) {
          recommended = findMatchingProducts(q, products);
        }

        return NextResponse.json({
          reply: aiOutcome.result.reply,
          followUpQuestions: aiOutcome.result.followUpQuestions,
          source: "gemini",
          model: aiOutcome.model,
          recommendedProducts: recommended.map(serializeRecommendedProduct),
        });
      }
    } else {
      console.error("[AI Chat] GEMINI_API_KEY is not configured in environment.");
    }

    // Graceful production fallback if AI service is temporarily unreachable
    const matchedProducts = findMatchingProducts(q, products);
    const productSummary =
      matchedProducts.length > 0
        ? matchedProducts
            .map((p) =>
              lang === "vi"
                ? `- **${p.nameVi}** (${p.brand}) — **${p.price.toLocaleString("vi-VN")}₫**: ${p.benefitsVi.split("|").join(", ")}. *Cách dùng:* ${p.usageVi}`
                : `- **${p.nameEn}** (${p.brand}) — **${p.price.toLocaleString("en-US")}₫**: ${p.benefitsEn.split("|").join(", ")}. *Usage:* ${p.usageEn}`
            )
            .join("\n")
        : "";

    const fallbackReply =
      matchedProducts.length > 0
        ? lang === "vi"
          ? `### Sản phẩm phù hợp tại VitaCare\nHệ thống tư vấn AI chuyên sâu đang quá tải tạm thời, tuy nhiên mình đã tìm thấy các sản phẩm phù hợp với câu hỏi của bạn:\n${productSummary}\n\n*Lưu ý: Thông tin chỉ mang tính tham khảo, vui lòng đọc kỹ hướng dẫn trước khi sử dụng.*`
          : `### Matching VitaCare Products\nOur AI advisor is experiencing high traffic right now, but here are relevant products from our catalog:\n${productSummary}\n\n*Note: For informational purposes only; please follow label directions.*`
        : lang === "vi"
          ? "Xin lỗi bạn, trợ lý Dược sĩ AI hiện đang bận xử lý quá nhiều yêu cầu. Bạn vui lòng gửi lại câu hỏi sau ít giây, hoặc gõ tên sản phẩm / thành phần bạn quan tâm để mình tra cứu nhanh giúp bạn nhé!"
          : "Sorry, our AI Pharmacist is currently handling high traffic. Please resend your question in a moment, or enter a product or ingredient name for a quick catalog lookup.";

    return NextResponse.json({
      reply: fallbackReply,
      followUpQuestions:
        lang === "vi"
          ? ["Vitamin C 1000mg", "Dầu cá Omega-3", "Men vi sinh đường ruột"]
          : ["Vitamin C 1000mg", "Omega-3 Fish Oil", "Probiotics"],
      source: "fallback",
      recommendedProducts: matchedProducts.map(serializeRecommendedProduct),
    });
  } catch (error) {
    console.error("AI chat error:", error);
    return NextResponse.json(
      { error: "Failed to process chat request" },
      { status: 500 }
    );
  }
}
