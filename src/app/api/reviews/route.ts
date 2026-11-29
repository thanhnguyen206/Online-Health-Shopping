import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  try {
    const { productId, rating, comment } = await req.json();
    const numericRating = Math.min(5, Math.max(1, Number(rating) || 5));

    if (!productId || !comment?.trim()) {
      return NextResponse.json(
        { error: "Product and comment are required" },
        { status: 400 }
      );
    }

    const review = await prisma.review.create({
      data: {
        productId: String(productId),
        userId: user.id,
        rating: numericRating,
        comment: String(comment).trim(),
      },
      include: {
        user: { select: { id: true, name: true } },
      },
    });

    // Recompute average rating & count
    const agg = await prisma.review.aggregate({
      where: { productId: String(productId) },
      _avg: { rating: true },
      _count: { id: true },
    });

    await prisma.product.update({
      where: { id: String(productId) },
      data: {
        rating: Number((agg._avg.rating ?? 5).toFixed(1)),
        reviewCount: agg._count.id,
      },
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    console.error("Review error:", error);
    return NextResponse.json(
      { error: "Failed to submit review" },
      { status: 500 }
    );
  }
}
