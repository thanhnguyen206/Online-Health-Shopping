export const dynamic = "force-dynamic";
import { prisma } from "@/lib/prisma";
import { HomeClient } from "@/components/HomeClient";

export default async function HomePage() {
  const [categories, featuredProducts] = await Promise.all([
    prisma.category.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { nameEn: "asc" },
    }),
    prisma.product.findMany({
      where: { isFeatured: true },
      include: {
        category: { select: { nameVi: true, nameEn: true, slug: true } },
      },
      take: 6,
      orderBy: { rating: "desc" },
    }),
  ]);

  return (
    <HomeClient
      categories={categories}
      featuredProducts={featuredProducts}
    />
  );
}
