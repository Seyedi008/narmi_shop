import React, { Suspense } from "react";
import type { Metadata } from "next";
import HomeClient from "@/components/home/HomeClient";
import { getStoreCatalogServer } from "@/lib/store-data";
import {
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
  safeJsonLd,
} from "@/lib/seo";

export const metadata: Metadata = {
  title: "نرمی شاپ | فروشگاه لباس‌های راحتی دخترانه و زنانه",
  description:
    "خرید اینترنتی ست‌های راحتی نخی، لباس خواب، هودی و پاپوش‌های لطیف دخترانه و زنانه با ارسال سریع به سراسر کشور و ضمانت تعویض سایز.",
  alternates: {
    canonical: "/",
  },
};

function HomeSkeleton() {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="h-20 border-b border-[#FBDDE5] bg-[#FFF9F9]" />
      <main className="flex-1 mx-auto w-[94%] max-w-[1440px] py-8 space-y-8">
        <div className="h-72 rounded-[24px] bg-[#FFF9F9] border border-[#FBDDE5] animate-pulse" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-36 rounded-[20px] bg-[#FFF9F9] border border-[#FBDDE5] animate-pulse"
            />
          ))}
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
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

async function HomeData() {
  const {
    products,
    categories,
    settings,
    featuredReviews,
    slides,
    sections,
    blogPosts,
  } = await getStoreCatalogServer();

  const orgJsonLd = buildOrganizationJsonLd();
  const webSiteJsonLd = buildWebSiteJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(orgJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(webSiteJsonLd) }}
      />
      <HomeClient
        products={products}
        categories={categories}
        settings={settings}
        featuredReviews={featuredReviews}
        slides={slides}
        sections={sections}
        blogPosts={blogPosts}
      />
    </>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeData />
    </Suspense>
  );
}
