import React, { Suspense } from "react";
import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { prisma } from "@/lib/prisma";
import BlogDetailClient from "@/components/blog/BlogDetailClient";
import { getBlogPostDetailServer } from "@/lib/store-data";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  safeJsonLd,
  stripTrailingBrandTitle,
  toAbsoluteUrl,
} from "@/lib/seo";

async function getBlogPostMeta(slug: string) {
  "use cache";
  cacheLife("minutes");
  try {
    const decoded = decodeURIComponent(slug);
    return await prisma.blogPost.findFirst({
      where: { slug: decoded, isPublished: true },
      select: {
        title: true,
        slug: true,
        excerpt: true,
        coverImage: true,
        metaTitle: true,
        metaDescription: true,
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
  const post = await getBlogPostMeta(slug);
  if (!post) {
    return {
      title: "مقاله یافت نشد",
      robots: { index: false, follow: true },
    };
  }

  const title =
    stripTrailingBrandTitle(post.metaTitle || post.title) || post.title;
  const description = post.metaDescription || post.excerpt;
  const canonicalPath = `/blog/${encodeURIComponent(post.slug)}`;
  const ogImage = post.coverImage ? toAbsoluteUrl(post.coverImage) : undefined;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "article",
      title,
      description,
      url: canonicalPath,
      ...(ogImage ? { images: [{ url: ogImage, alt: title }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
}

function BlogDetailSkeleton() {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="h-20 border-b border-[#FBDDE5] bg-[#FFF9F9]" />
      <main className="flex-1 mx-auto w-[94%] max-w-[1200px] py-8">
        <div className="h-96 rounded-[24px] bg-[#FFF9F9] border border-[#FBDDE5] animate-pulse" />
      </main>
    </div>
  );
}

async function BlogDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { post, relatedProducts, morePosts } =
    await getBlogPostDetailServer(slug);

  if (!post) {
    return (
      <BlogDetailClient
        post={null}
        relatedProducts={[]}
        morePosts={[]}
      />
    );
  }

  const articleJsonLd = buildArticleJsonLd(post);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "خانه", url: "/" },
    { name: "مجله نرمی‌شاپ", url: "/blog" },
    {
      name: post.title,
      url: `/blog/${encodeURIComponent(post.slug)}`,
    },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />
      <BlogDetailClient
        post={post}
        relatedProducts={relatedProducts}
        morePosts={morePosts}
      />
    </>
  );
}

export default function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<BlogDetailSkeleton />}>
      <BlogDetailLoader params={params} />
    </Suspense>
  );
}
