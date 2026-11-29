import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const BUILTIN_HERB_FOOD_KNOWLEDGE: {
  keywords: string[];
  vi: string;
  en: string;
}[] = [
  {
    keywords: ["gừng", "ginger"],
    vi: "**Gừng (Zingiber officinale)** chứa hợp chất **Gingerol** và **Shogaol**:\n- **Tác dụng chính**: Làm ấm cơ thể, giảm buồn nôn/say tàu xe, hỗ trợ tiêu hóa (giảm đầy hơi, khó tiêu), kháng viêm và giảm đau họng nhẹ.\n- **Lưu ý**: Người bị xuất huyết tiêu hóa, loét dạ dày nặng hoặc đang dùng thuốc chống đông máu nên tham khảo ý kiến bác sĩ trước khi dùng liều cao.",
    en: "**Ginger (Zingiber officinale)** is rich in **Gingerol** and **Shogaol**:\n- **Key benefits**: Soothes nausea, aids digestion and reduces bloating, offers anti-inflammatory support, and eases mild sore throats.\n- **Precaution**: Consult a doctor before high-dose use if you take blood thinners or have active stomach ulcers.",
  },
  {
    keywords: ["hoa cúc", "chamomile", "cúc la mã"],
    vi: "**Hoa cúc La Mã (Chamomile)** giàu hoạt chất **Apigenin**:\n- **Tác dụng chính**: Làm dịu hệ thần kinh, giảm căng thẳng lo âu, hỗ trợ ngủ ngon tự nhiên và giảm co thắt nhẹ ở đường tiêu hóa.\n- **Lưu ý**: Tránh dùng nếu bạn bị dị ứng với thực vật họ Cúc (Asteraceae).",
    en: "**Chamomile** contains **Apigenin**, a natural flavonoid:\n- **Key benefits**: Calms the nervous system, eases mild anxiety, supports restful sleep, and soothes digestive cramps.\n- **Precaution**: Avoid if you have allergies to the daisy/ragweed plant family.",
  },
  {
    keywords: ["nghệ", "curcumin", "turmeric"],
    vi: "**Nghệ / Curcumin**:\n- **Tác dụng chính**: Kháng viêm mạnh, chống oxy hóa, hỗ trợ bảo vệ niêm mạc dạ dày và giảm đau nhức khớp.\n- **Mẹo hấp thu**: Dùng kèm tiêu đen (Piperine) hoặc chất béo tốt giúp tăng hấp thu Curcumin lên nhiều lần.",
    en: "**Turmeric / Curcumin**:\n- **Key benefits**: Potent anti-inflammatory and antioxidant effects, supports stomach lining comfort and joint mobility.\n- **Absorption tip**: Pairing with black pepper (piperine) or healthy fats dramatically boosts bioavailability.",
  },
  {
    keywords: ["tỏi", "garlic"],
    vi: "**Tỏi (Allicin)**:\n- **Tác dụng chính**: Hỗ trợ tăng cường miễn dịch tự nhiên, kháng khuẩn nhẹ, góp phần ổn định huyết áp và mỡ máu.\n- **Lưu ý**: Có thể tương tác với thuốc chống đông máu nếu dùng dạng chiết xuất liều cao.",
    en: "**Garlic (Allicin)**:\n- **Key benefits**: Supports natural immunity, offers mild antimicrobial properties, and helps maintain healthy blood pressure and cholesterol.",
  },
];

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
    const tokens = q
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length >= 2)
      .slice(0, 6);

    // Query relevant products from SQLite for RAG context & recommendations
    const products = await prisma.product.findMany({
      include: { category: true },
      take: 30,
    });

    const matchedProducts = products
      .filter((p) => {
        const hay =
          `${p.nameVi} ${p.nameEn} ${p.brand} ${p.descriptionVi} ${p.descriptionEn} ${p.ingredientsVi} ${p.ingredientsEn} ${p.benefitsVi} ${p.benefitsEn}`.toLowerCase();
        return tokens.some((tok) => hay.includes(tok));
      })
      .slice(0, 3);

    const catalogContext = products
      .map(
        (p) =>
          `- ${p.nameVi} (${p.nameEn}) | Giá: ${p.price.toLocaleString()}đ | Công dụng: ${p.benefitsVi} | Thành phần: ${p.ingredientsVi}`
      )
      .join("\n");

    const geminiKey = process.env.GEMINI_API_KEY?.trim();

    if (geminiKey) {
      const systemPrompt =
        lang === "vi"
          ? `Bạn là Dược sĩ AI & Chuyên gia Dinh dưỡng của nhà thuốc trực tuyến VitaCare Health.
Nhiệm vụ: Giải đáp chính xác, dễ hiểu về tác dụng, thành phần, cách dùng và lưu ý an toàn của các loại thực phẩm, thảo dược/thực vật, vitamin, thực phẩm chức năng và thuốc thông dụng.
Quy tắc:
1. Trả lời bằng tiếng Việt rõ ràng, có gạch đầu dòng dễ đọc.
2. Nếu câu hỏi liên quan đến sản phẩm có trong danh mục cửa hàng dưới đây, hãy gợi ý sản phẩm phù hợp một cách tự nhiên.
3. Luôn kèm 1 câu lưu ý ngắn ở cuối: "Lưu ý: Thông tin chỉ mang tính tham khảo, không thay thế tư vấn hoặc đơn thuốc của bác sĩ/dược sĩ."

Danh mục sản phẩm hiện có tại VitaCare:
${catalogContext}`
          : `You are the AI Pharmacist & Nutrition Specialist for VitaCare Health.
Task: Provide clear, evidence-based explanations of the benefits, active compounds, usage, and safety precautions of foods, herbs/plants, vitamins, supplements, and common medicines.
Rules:
1. Reply clearly in English with concise bullet points.
2. When relevant, naturally recommend matching products from VitaCare's catalog below.
3. Always end with a brief disclaimer: "Note: For informational purposes only; consult a licensed doctor or pharmacist for medical advice."

VitaCare Catalog:
${catalogContext}`;

      const contents = [
        ...history.slice(-6).map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        })),
        { role: "user", parts: [{ text: q }] },
      ];

      const aiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
          geminiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig: {
              temperature: 0.5,
              maxOutputTokens: 700,
            },
          }),
        }
      );

      if (aiRes.ok) {
        const aiData = await aiRes.json();
        const replyText =
          aiData?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        if (replyText) {
          return NextResponse.json({
            reply: replyText,
            source: "gemini",
            recommendedProducts: matchedProducts.map((p) => ({
              id: p.id,
              slug: p.slug,
              nameVi: p.nameVi,
              nameEn: p.nameEn,
              price: p.price,
              imageUrl: p.imageUrl,
            })),
          });
        }
      }
    }

    // Fallback when GEMINI_API_KEY is not configured yet
    const lowerQ = q.toLowerCase();
    const herbMatch = BUILTIN_HERB_FOOD_KNOWLEDGE.find((item) =>
      item.keywords.some((k) => lowerQ.includes(k))
    );

    let reply = "";
    if (herbMatch) {
      reply = lang === "vi" ? herbMatch.vi : herbMatch.en;
    } else if (matchedProducts.length > 0) {
      const top = matchedProducts[0];
      reply =
        lang === "vi"
          ? `**${top.nameVi}** (${top.brand}):\n- **Mô tả**: ${top.descriptionVi}\n- **Thành phần**: ${top.ingredientsVi}\n- **Công dụng nổi bật**: ${top.benefitsVi.split("|").join(", ")}\n- **Cách dùng**: ${top.usageVi}`
          : `**${top.nameEn}** (${top.brand}):\n- **Overview**: ${top.descriptionEn}\n- **Ingredients**: ${top.ingredientsEn}\n- **Key Benefits**: ${top.benefitsEn.split("|").join(", ")}\n- **Suggested Use**: ${top.usageEn}`;
    } else {
      reply =
        lang === "vi"
          ? `Hiện tại trợ lý AI đang chạy ở chế độ tra cứu nội bộ (chưa gắn \`GEMINI_API_KEY\` trong \`.env\`). Bạn có thể hỏi về các sản phẩm trong cửa hàng như **Vitamin C**, **Omega-3**, **Collagen**, **Men vi sinh**, **Magie**, **Kẽm**, hoặc thảo mộc như **Gừng, Hoa cúc, Nghệ, Tỏi**.\n\nĐể AI trả lời mọi câu hỏi y khoa/dinh dưỡng chuyên sâu, hãy thêm \`GEMINI_API_KEY\` vào file \`.env\`.`
          : `The AI assistant is currently running in local catalog mode (no \`GEMINI_API_KEY\` set in \`.env\`). Try asking about **Vitamin C**, **Omega-3**, **Collagen**, **Probiotics**, **Magnesium**, **Zinc**, or herbs like **Ginger, Chamomile, Turmeric, Garlic**.\n\nAdd \`GEMINI_API_KEY\` to \`.env\` to enable full generative AI responses.`;
    }

    const disclaimer =
      lang === "vi"
        ? "\n\n*Lưu ý: Thông tin chỉ mang tính tham khảo, không thay thế tư vấn của bác sĩ/dược sĩ.*"
        : "\n\n*Note: For informational purposes only; not a substitute for professional medical advice.*";

    return NextResponse.json({
      reply: reply + disclaimer,
      source: "local-fallback",
      recommendedProducts: matchedProducts.map((p) => ({
        id: p.id,
        slug: p.slug,
        nameVi: p.nameVi,
        nameEn: p.nameEn,
        price: p.price,
        imageUrl: p.imageUrl,
      })),
    });
  } catch (error) {
    console.error("AI chat error:", error);
    return NextResponse.json(
      { error: "Failed to process chat request" },
      { status: 500 }
    );
  }
}
