import React, { Suspense } from "react";
import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import ProductDetailClient from "@/components/product/ProductDetailClient";
import { prisma } from "@/lib/prisma";
import { getProductDetailServer } from "@/lib/store-data";
import {
  buildBreadcrumbJsonLd,
  buildProductJsonLd,
  safeJsonLd,
  stripTrailingBrandTitle,
  toAbsoluteUrl,
} from "@/lib/seo";

async function getProductMeta(slug: string) {
  "use cache";
  cacheLife("minutes");
  try {
    const decoded = decodeURIComponent(slug);
    return await prisma.product.findFirst({
      where: { OR: [{ slug: decoded }, { id: decoded }] },
      select: {
        title: true,
        slug: true,
        shortDesc: true,
        metaTitle: true,
        metaDescription: true,
        images: { orderBy: { order: "asc" }, take: 1, select: { url: true } },
      },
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
      title: "محصول یافت نشد",
      robots: { index: false, follow: true },
    };
  }

  const rawTitle = prod.metaTitle || prod.title;
  const title = stripTrailingBrandTitle(rawTitle) || prod.title;
  const description = prod.metaDescription || prod.shortDesc;
  const canonicalPath = `/product/${encodeURIComponent(prod.slug)}`;
  const ogImage = prod.images[0]?.url
    ? toAbsoluteUrl(prod.images[0].url)
    : undefined;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "website",
      title,
      description,
      url: canonicalPath,
      ...(ogImage
        ? { images: [{ url: ogImage, alt: prod.title }] }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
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

  if (!detail?.product) {
    return (
      <ProductDetailClient
        product={null}
        initialReviews={[]}
        initialQuestions={[]}
      />
    );
  }

  const productJsonLd = buildProductJsonLd(detail.product, detail.reviews);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "خانه", url: "/" },
    {
      name: detail.product.categoryName,
      url: `/products?category=${encodeURIComponent(detail.product.categorySlug)}`,
    },
    {
      name: detail.product.title,
      url: `/product/${encodeURIComponent(detail.product.slug)}`,
    },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />
      <ProductDetailClient
        product={detail.product}
        initialReviews={detail.reviews}
        initialQuestions={detail.questions}
      />
    </>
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
