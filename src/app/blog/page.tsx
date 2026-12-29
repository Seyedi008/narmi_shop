import React, { Suspense } from "react";
import type { Metadata } from "next";
import BlogListClient from "@/components/blog/BlogListClient";
import { getBlogPostsServer } from "@/lib/store-data";
import { buildBreadcrumbJsonLd, safeJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "مجله نرمی‌شاپ | راهنمای خرید، پارچه‌شناسی و سایزبندی",
  description:
    "مقالات تخصصی درباره انواع پارچه‌های لباس راحتی و خواب (نخ‌پنبه، اسپان، کتان و بوگاتی)، راهنمای انتخاب سایز و نکات شستشو.",
  alternates: {
    canonical: "/blog",
  },
};

function BlogListSkeleton() {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="h-20 border-b border-[#FBDDE5] bg-[#FFF9F9]" />
      <main className="flex-1 mx-auto w-[94%] max-w-[1440px] py-8 space-y-6">
        <div className="h-44 rounded-[24px] bg-[#FFF9F9] border border-[#FBDDE5] animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-72 rounded-[22px] bg-[#FFF9F9] border border-[#FBDDE5] animate-pulse"
            />
          ))}
        </div>
      </main>
    </div>
  );
}

async function BlogListData() {
  const posts = await getBlogPostsServer();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "خانه", url: "/" },
    { name: "مجله نرمی‌شاپ", url: "/blog" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />
      <BlogListClient initialPosts={posts} />
    </>
  );
}

export default function BlogPage() {
  return (
    <Suspense fallback={<BlogListSkeleton />}>
      <BlogListData />
    </Suspense>
  );
}
