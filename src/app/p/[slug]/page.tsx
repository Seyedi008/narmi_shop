import React, { Suspense } from "react";
import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import CampaignPageClient from "@/components/pages/CampaignPageClient";
import {
  buildBreadcrumbJsonLd,
  safeJsonLd,
  stripTrailingBrandTitle,
  toAbsoluteUrl,
} from "@/lib/seo";
import { CampaignPageItem } from "@/lib/home-types";

async function getCampaignMeta(slug: string) {
  "use cache";
  cacheLife("minutes");
  try {
    const decoded = decodeURIComponent(slug);
    return await prisma.campaignPage.findFirst({
      where: { slug: decoded, isActive: true },
      select: {
        title: true,
        slug: true,
        content: true,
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
  const page = await getCampaignMeta(slug);
  if (!page) {
    return {
      title: "صفحه یافت نشد",
      robots: { index: false, follow: true },
    };
  }

  const title =
    stripTrailingBrandTitle(page.metaTitle || page.title) || page.title;
  const description =
    page.metaDescription || page.content.replace(/\s+/g, " ").slice(0, 155);
  const canonicalPath = `/p/${encodeURIComponent(page.slug)}`;
  const ogImage = page.coverImage ? toAbsoluteUrl(page.coverImage) : undefined;

  return {
    title,
    description,
    alternates: { canonical: canonicalPath },
    openGraph: {
      type: "article",
      title,
      description,
      url: canonicalPath,
      images: ogImage ? [{ url: ogImage, alt: title }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

async function CampaignPageData({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  await connection();
  const decoded = decodeURIComponent(slug);
  const found = await prisma.campaignPage
    .findFirst({
      where: { slug: decoded, isActive: true },
    })
    .catch(() => null);

  if (!found) {
    return <CampaignPageClient page={null} />;
  }

  const serialized: CampaignPageItem = {
    id: found.id,
    slug: found.slug,
    title: found.title,
    badge: found.badge,
    coverImage: found.coverImage,
    content: found.content,
    highlights: found.highlights,
    buttons: found.buttons,
    pollQuestion: found.pollQuestion,
    pollOptions: found.pollOptions,
    isActive: found.isActive,
    metaTitle: found.metaTitle,
    metaDescription: found.metaDescription,
    createdAt: found.createdAt.toISOString(),
    updatedAt: found.updatedAt.toISOString(),
  };

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "صفحه اصلی", url: "/" },
    { name: found.title, url: `/p/${encodeURIComponent(found.slug)}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd(breadcrumbJsonLd),
        }}
      />
      <CampaignPageClient page={serialized} />
    </>
  );
}

export default function CampaignPageRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-[#7A3550]">
          در حال بارگذاری...
        </div>
      }
    >
      <CampaignPageData params={params} />
    </Suspense>
  );
}
