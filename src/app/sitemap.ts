import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const baseUrl = getSiteUrl();

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/products`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  try {
    const [categories, products, campaignPages, blogPosts] = await Promise.all([
      prisma.category.findMany({ select: { slug: true } }),
      prisma.product.findMany({
        select: { slug: true, createdAt: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.campaignPage
        .findMany({
          where: { isActive: true },
          select: { slug: true, updatedAt: true },
          orderBy: { updatedAt: "desc" },
        })
        .catch(() => []),
      prisma.blogPost
        .findMany({
          where: { isPublished: true },
          select: { slug: true, updatedAt: true },
          orderBy: { createdAt: "desc" },
        })
        .catch(() => []),
    ]);

    const categoryEntries: MetadataRoute.Sitemap = categories.map((cat) => ({
      url: `${baseUrl}/products?category=${encodeURIComponent(cat.slug)}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    const productEntries: MetadataRoute.Sitemap = products.map((prod) => ({
      url: `${baseUrl}/product/${encodeURIComponent(prod.slug)}`,
      lastModified: prod.createdAt,
      changeFrequency: "daily",
      priority: 0.85,
    }));

    const pageEntries: MetadataRoute.Sitemap = campaignPages.map((pg) => ({
      url: `${baseUrl}/p/${encodeURIComponent(pg.slug)}`,
      lastModified: pg.updatedAt,
      changeFrequency: "weekly",
      priority: 0.7,
    }));

    const blogEntries: MetadataRoute.Sitemap = blogPosts.map((post) => ({
      url: `${baseUrl}/blog/${encodeURIComponent(post.slug)}`,
      lastModified: post.updatedAt,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    return [
      ...staticEntries,
      ...categoryEntries,
      ...productEntries,
      ...pageEntries,
      ...blogEntries,
    ];
  } catch {
    return staticEntries;
  }
}
