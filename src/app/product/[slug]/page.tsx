import React, { Suspense } from "react";
import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import ProductDetailClient from "@/components/product/ProductDetailClient";
import { prisma } from "@/lib/prisma";
import { getProductDetailServer } from "@/lib/store-data";

async function getProductMeta(slug: string) {
  "use cache";
  cacheLife("minutes");
  try {
    const decoded = decodeURIComponent(slug);
    return await prisma.product.findFirst({
      where: { OR: [{ slug: decoded }, { id: decoded }] },
      select: { title: true, shortDesc: true },
    });
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const prod = await getProductMeta(slug);
  if (!prod) {
    return {
      title: "محصول | نرمی‌شاپ",
    };
  }
  return {
    title: `${prod.title} | نرمی‌شاپ`,
    description: prod.shortDesc,
  };
}

function ProductDetailSkeleton() {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="h-20 border-b border-[#FBDDE5] bg-[#FFF9F9]" />
      <main className="flex-1 mx-auto w-[94%] max-w-[1440px] py-8 space-y-6">
        <div className="h-[480px] rounded-[24px] bg-[#FFF9F9] border border-[#FBDDE5] animate-pulse" />
      </main>
    </div>
  );
}

async function ProductDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const detail = await getProductDetailServer(slug);

  return (
    <ProductDetailClient
      product={detail?.product ?? null}
      initialReviews={detail?.reviews ?? []}
      initialQuestions={detail?.questions ?? []}
    />
  );
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductDetailLoader params={params} />
    </Suspense>
  );
}
