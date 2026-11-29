import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() || "";
  const category = searchParams.get("category")?.trim() || "";
  const sort = searchParams.get("sort") || "newest";
  const featured = searchParams.get("featured");

  const where: Record<string, unknown> = {};

  if (featured === "true") {
    where.isFeatured = true;
  }

  if (category && category !== "all") {
    where.category = { slug: category };
  }

  if (q) {
    where.OR = [
      { nameVi: { contains: q } },
      { nameEn: { contains: q } },
      { brand: { contains: q } },
      { descriptionVi: { contains: q } },
      { descriptionEn: { contains: q } },
    ];
  }

  let orderBy: Record<string, string> = { createdAt: "desc" };
  if (sort === "price_asc") orderBy = { price: "asc" };
  else if (sort === "price_desc") orderBy = { price: "desc" };
  else if (sort === "rating") orderBy = { rating: "desc" };

  const products = await prisma.product.findMany({
    where,
    include: { category: true },
    orderBy,
  });

  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const slug =
      body.slug ||
      String(body.nameEn || body.nameVi)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") +
        "-" +
        Date.now().toString().slice(-4);

    const product = await prisma.product.create({
      data: {
        slug,
        nameVi: String(body.nameVi),
        nameEn: String(body.nameEn || body.nameVi),
        brand: String(body.brand || "VitaPure Labs"),
        price: Number(body.price),
        originalPrice: body.originalPrice ? Number(body.originalPrice) : null,
        stock: Number(body.stock ?? 50),
        imageUrl: String(body.imageUrl || "/images/products/default.svg"),
        isFeatured: Boolean(body.isFeatured),
        badge: body.badge || null,
        descriptionVi: String(body.descriptionVi || ""),
        descriptionEn: String(body.descriptionEn || body.descriptionVi || ""),
        ingredientsVi: String(body.ingredientsVi || ""),
        ingredientsEn: String(body.ingredientsEn || body.ingredientsVi || ""),
        usageVi: String(body.usageVi || ""),
        usageEn: String(body.usageEn || body.usageVi || ""),
        benefitsVi: String(body.benefitsVi || ""),
        benefitsEn: String(body.benefitsEn || body.benefitsVi || ""),
        categoryId: String(body.categoryId),
      },
      include: { category: true },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("Create product error:", error);
    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 }
    );
  }
}
