import { ProductItem, STORE_CONFIG } from "@/data/mockData";
import { ProductReviewPublic } from "@/lib/store-data";

export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) {
    return explicit.replace(/\/+$/, "");
  }
  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    return `https://${vercelProd.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }
  return "https://narmi-shop.vercel.app";
}

export function toAbsoluteUrl(pathOrUrl: string): string {
  const base = getSiteUrl();
  if (!pathOrUrl) return `${base}/images/logo.png`;
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) {
    return pathOrUrl;
  }
  const normalized = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${base}${normalized}`;
}

export function slugifyText(input: string, fallbackPrefix = "narmi"): string {
  const cleaned = input
    .trim()
    .toLowerCase()
    .replace(/[\u200c\u200f]/g, "-")
    .replace(/[^a-z0-9\u0600-\u06ff\s_-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  if (cleaned.length >= 2) {
    return cleaned.slice(0, 80);
  }
  return `${fallbackPrefix}-${Date.now()}`;
}

export function buildOrganizationJsonLd() {
  const base = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "نرمی شاپ | Narmi Shop",
    url: base,
    logo: `${base}/images/logo.png`,
    sameAs: [
      `https://instagram.com/${STORE_CONFIG.instagramHandle}`,
      `https://t.me/${STORE_CONFIG.telegramHandle}`,
      `https://ble.ir/${STORE_CONFIG.baleChannelHandle}`,
    ],
    contactPoint: {
      "@type": "ContactPoint",
      telephone: STORE_CONFIG.supportPhoneTel,
      contactType: "customer service",
      areaServed: "IR",
      availableLanguage: "Persian",
    },
  };
}

export function buildWebSiteJsonLd() {
  const base = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "نرمی شاپ | Narmi Shop",
    url: base,
    potentialAction: {
      "@type": "SearchAction",
      target: `${base}/products?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; url: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : toAbsoluteUrl(item.url),
    })),
  };
}

export function buildProductJsonLd(
  product: ProductItem,
  reviews: ProductReviewPublic[]
) {
  const base = getSiteUrl();
  const productUrl = `${base}/product/${encodeURIComponent(product.slug)}`;
  const prices = product.variants.map((v) => v.price).filter((p) => p > 0);
  const lowPriceToman = prices.length > 0 ? Math.min(...prices) : 0;
  const highPriceToman = prices.length > 0 ? Math.max(...prices) : 0;
  const hasStock = product.variants.some((v) => v.stock > 0);

  const reviewCount = reviews.length || product.reviewCount;
  const avgRating =
    reviews.length > 0
      ? Number(
          (
            reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
          ).toFixed(1)
        )
      : product.rating;

  const images =
    product.images.length > 0
      ? product.images.map(toAbsoluteUrl)
      : [`${base}/images/logo.png`];

  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.metaDescription || product.shortDesc || product.description,
    image: images,
    sku: product.id,
    brand: {
      "@type": "Brand",
      name: "نرمی‌شاپ",
    },
    category: product.categoryName,
    url: productUrl,
    offers:
      lowPriceToman === highPriceToman
        ? {
            "@type": "Offer",
            url: productUrl,
            priceCurrency: "IRR",
            price: lowPriceToman * 10,
            availability: hasStock
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
            itemCondition: "https://schema.org/NewCondition",
          }
        : {
            "@type": "AggregateOffer",
            url: productUrl,
            priceCurrency: "IRR",
            lowPrice: lowPriceToman * 10,
            highPrice: highPriceToman * 10,
            offerCount: product.variants.length,
            availability: hasStock
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          },
  };

  if (reviewCount > 0) {
    jsonLd.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: avgRating,
      reviewCount,
      bestRating: 5,
      worstRating: 1,
    };
  }

  return jsonLd;
}

export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function stripTrailingBrandTitle(title: string): string {
  return title
    .replace(
      /\s*[|\-–—]\s*(?:فروشگاه\s+)?(?:نرمی[\s\u200c]*شاپ|narmi\s*shop)\s*$/i,
      ""
    )
    .trim();
}

export function buildFaqJsonLd(
  faqs: Array<{ question: string; answer: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };
}

export function buildArticleJsonLd(post: {
  title: string;
  excerpt: string;
  slug: string;
  coverImage?: string | null;
  authorName?: string;
  createdAt?: string;
  updatedAt?: string;
}) {
  const base = getSiteUrl();
  const url = `${base}/blog/${encodeURIComponent(post.slug)}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    url,
    mainEntityOfPage: url,
    image: post.coverImage
      ? [toAbsoluteUrl(post.coverImage)]
      : [`${base}/images/logo.png`],
    author: {
      "@type": "Organization",
      name: post.authorName || "تحریریه نرمی‌شاپ",
    },
    publisher: {
      "@type": "Organization",
      name: "نرمی شاپ | Narmi Shop",
      logo: {
        "@type": "ImageObject",
        url: `${base}/images/logo.png`,
      },
    },
    ...(post.createdAt ? { datePublished: post.createdAt } : {}),
    ...(post.updatedAt ? { dateModified: post.updatedAt } : {}),
  };
}
