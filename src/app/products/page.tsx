import { prisma } from "@/lib/prisma";
import { CatalogClient } from "@/components/CatalogClient";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const sp = await searchParams;
  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      include: {
        category: { select: { nameVi: true, nameEn: true, slug: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({ orderBy: { nameEn: "asc" } }),
  ]);

  return (
    <CatalogClient
      initialProducts={products}
      categories={categories}
      initialQuery={sp.q || ""}
      initialCategory={sp.category || "all"}
    />
  );
}
