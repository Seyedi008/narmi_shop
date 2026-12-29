import React, { Suspense } from "react";
import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import ProductsClient from "@/components/product/ProductsClient";
import { prisma } from "@/lib/prisma";
import { getStoreCatalogServer } from "@/lib/store-data";
import {
  buildBreadcrumbJsonLd,
  safeJsonLd,
  stripTrailingBrandTitle,
} from "@/lib/seo";

async function getCategoryMeta(slug: string) {
  "use cache";
  cacheLife("minutes");
  try {
    return await prisma.category.findUnique({
      where: { slug },
      select: {
        name: true,
        slug: true,
        description: true,
        image: true,
        metaTitle: true,
        metaDescription: true,
      },
    });
  } catch {
    return null;
  }
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}): Promise<Metadata> {
  const { category, q } = await searchParams;

  if (q && q.trim()) {
    return {
      title: `نتایج جستجو برای «${q.trim()}»`,
      description: `مشاهده نتایج جستجو برای ${q.trim()} در فروشگاه نرمی‌شاپ.`,
      robots: { index: false, follow: true },
    };
  }

  if (category && category !== "all") {
    const cat = await getCategoryMeta(category);
    if (cat) {
      const title =
        stripTrailingBrandTitle(cat.metaTitle || `${cat.name} | خرید آنلاین`) ||
        cat.name;
      const description =
        cat.metaDescription ||
        cat.description ||
        `جدیدترین مدل‌های ${cat.name} در فروشگاه لباس راحتی نرمی‌شاپ.`;
      const canonicalPath = `/products?category=${encodeURIComponent(cat.slug)}`;

      return {
        title,
        description,
        alternates: { canonical: canonicalPath },
        openGraph: {
          title,
          description,
          url: canonicalPath,
          images: cat.image ? [{ url: cat.image, alt: cat.name }] : undefined,
        },
      };
    }
  }

  return {
    title: "کلکسیون محصولات و لباس‌های راحتی",
    description:
      "مشاهده و خرید آنلاین انواع ست راحتی نخی، لباس خواب، هودی و دورس، کراپ و پاپوش در فروشگاه نرمی‌شاپ.",
    alternates: { canonical: "/products" },
  };
}

function ProductsSkeleton() {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="h-20 border-b border-[#FBDDE5] bg-[#FFF9F9]" />
      <main className="flex-1 mx-auto w-[94%] max-w-[1440px] py-8 space-y-6">
        <div className="h-28 rounded-[20px] bg-[#FFF9F9] border border-[#FBDDE5] animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-80 rounded-[22px] bg-[#FFF9F9] border border-[#FBDDE5] animate-pulse"
            />
          ))}
        </div>
      </main>
    </div>
  );
}

async function ProductsData() {
  const { products, categories } = await getStoreCatalogServer();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "خانه", url: "/" },
    { name: "محصولات", url: "/products" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />
      <ProductsClient
        initialProducts={products}
        initialCategories={categories}
      />
    </>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<ProductsSkeleton />}>
      <ProductsData />
    </Suspense>
  );
}
