import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const scope = searchParams.get("scope");

  const where =
    user.role === "ADMIN" && scope === "all" ? {} : { userId: user.id };

  const orders = await prisma.order.findMany({
    where,
    include: {
      items: {
        include: {
          product: {
            select: {
              id: true,
              slug: true,
              nameVi: true,
              nameEn: true,
              imageUrl: true,
            },
          },
        },
      },
      user: {
        select: { id: true, name: true, email: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Vui lòng đăng nhập hoặc đăng ký tài khoản để đặt hàng." },
        { status: 401 }
      );
    }
    const body = await req.json();
    const {
      customerName,
      customerPhone,
      shippingAddress,
      paymentMethod,
      note,
      items,
    } = body;

    if (
      !customerName?.trim() ||
      !customerPhone?.trim() ||
      !shippingAddress?.trim() ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return NextResponse.json(
        { error: "Missing required order fields or cart is empty" },
        { status: 400 }
      );
    }

    const order = await prisma.$transaction(async (tx) => {
      let subtotal = 0;
      const orderItemsData: {
        productId: string;
        quantity: number;
        priceAtPurchase: number;
      }[] = [];

      for (const item of items) {
        const qty = Math.max(1, Number(item.quantity) || 1);
        const product = await tx.product.findUnique({
          where: { id: String(item.productId) },
        });
        if (!product) {
          throw new Error(`Product not found: ${item.productId}`);
        }
        if (product.stock < qty) {
          throw new Error(`Insufficient stock for ${product.nameEn}`);
        }

        await tx.product.update({
          where: { id: product.id },
          data: { stock: { decrement: qty } },
        });

        subtotal += product.price * qty;
        orderItemsData.push({
          productId: product.id,
          quantity: qty,
          priceAtPurchase: product.price,
        });
      }

      const shippingFee = subtotal >= 500000 ? 0 : 30000;
      const totalAmount = subtotal + shippingFee;
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
      const rand = Math.floor(1000 + Math.random() * 9000);
      const orderNumber = `VC-${dateStr}-${rand}`;

      return tx.order.create({
        data: {
          orderNumber,
          userId: user?.id ?? null,
          customerName: String(customerName).trim(),
          customerPhone: String(customerPhone).trim(),
          shippingAddress: String(shippingAddress).trim(),
          paymentMethod: String(paymentMethod || "COD"),
          status: "PENDING",
          subtotal,
          shippingFee,
          totalAmount,
          note: note ? String(note).trim() : null,
          items: { create: orderItemsData },
        },
        include: {
          items: {
            include: {
              product: {
                select: { id: true, nameVi: true, nameEn: true, imageUrl: true },
              },
            },
          },
        },
      });
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error("Create order error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to create order";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
