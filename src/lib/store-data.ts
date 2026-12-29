import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { CategoryItem, ProductItem, STORE_CONFIG } from "@/data/mockData";
import {
  DEFAULT_HOME_SECTIONS_SEED,
  HeroSlideItem,
  HomeSectionItem,
} from "@/lib/home-types";

export interface StoreSettingsData {
  id: number;
  freeShippingThreshold: number;
  shippingCost: number;
  firstOrderDiscountPct: number;
  returnWindowHours: number;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  heroAutoplayMs: number;
  showHero: boolean;
}

export interface ProductReviewPublic {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  imageUrl: string | null;
  isVerifiedBuyer: boolean;
  helpfulCount: number;
  adminReply: string | null;
  createdAt: string;
}

export interface ProductQuestionPublic {
  id: string;
  authorName: string;
  question: string;
  answer: string | null;
  createdAt: string;
}

export function getDefaultStoreSettings(): StoreSettingsData {
  return {
    id: 1,
    freeShippingThreshold: STORE_CONFIG.freeShippingThreshold,
    shippingCost: STORE_CONFIG.shippingCost,
    firstOrderDiscountPct: STORE_CONFIG.firstOrderDiscountPct,
    returnWindowHours: STORE_CONFIG.returnWindowHours,
    heroBadge: "کلکسیون جدید نرمی‌شاپ",
    heroTitle: "نرمی و راحتی واقعی در خانه",
    heroSubtitle:
      "لباس‌های راحتی و خواب دخترانه و زنانه با پارچه‌های پنبه‌ای لطیف، طراحی آزاد و رنگ‌های آرامش‌بخش برای روزهای زیبای شما در خانه.",
    heroImage: "/images/hero.jpg",
    heroAutoplayMs: 5000,
    showHero: true,
  };
}

export async function getStoreSettingsServer(): Promise<StoreSettingsData> {
  await connection();
  try {
    const s = await prisma.storeSettings.findUnique({ where: { id: 1 } });
    if (!s) return getDefaultStoreSettings();
    return s;
  } catch {
    return getDefaultStoreSettings();
  }
}

export async function getStoreCatalogServer(): Promise<{
  products: ProductItem[];
  categories: CategoryItem[];
  settings: StoreSettingsData;
  featuredReviews: Array<
    ProductReviewPublic & { productTitle: string; productSlug: string }
  >;
  slides: HeroSlideItem[];
  sections: HomeSectionItem[];
}> {
  await connection();

  const [
    dbProducts,
    dbCategories,
    dbSettings,
    dbReviews,
    dbSlides,
    dbSections,
  ] = await Promise.all([
    prisma.product.findMany({
      include: {
        category: true,
        images: { orderBy: { order: "asc" } },
        variants: {
          where: { NOT: { colorHex: "__archived__" } },
          orderBy: [{ colorHex: "asc" }, { id: "asc" }],
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({
      orderBy: { id: "asc" },
    }),
    prisma.storeSettings.findUnique({ where: { id: 1 } }),
    prisma.productReview.findMany({
      where: { isApproved: true },
      include: { product: { select: { title: true, slug: true } } },
      orderBy: [{ helpfulCount: "desc" }, { createdAt: "desc" }],
      take: 8,
    }),
    prisma.heroSlide
      .findMany({
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      })
      .catch(() => []),
    prisma.homeSection
      .findMany({
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      })
      .catch(() => []),
  ]);

  const products: ProductItem[] = dbProducts.map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    categorySlug: p.category.slug,
    categoryName: p.category.name,
    shortDesc: p.shortDesc,
    description: p.description,
    material: p.material,
    washCare: p.washCare,
    badge: p.badge ?? undefined,
    metaTitle: p.metaTitle ?? undefined,
    metaDescription: p.metaDescription ?? undefined,
    rating: p.rating,
    reviewCount: p.reviewCount,
    images: p.images.map((img) => img.url),
    variants: [...p.variants]
      .sort((a, b) => {
        const na = Number(a.colorHex);
        const nb = Number(b.colorHex);
        if (Number.isFinite(na) && Number.isFinite(nb) && na !== nb) {
          return na - nb;
        }
        return 0;
      })
      .map((v) => ({
        id: v.id,
        colorName: v.colorName,
        colorHex: v.colorHex,
        size: v.size as ProductItem["variants"][number]["size"],
        price: v.price,
        originalPrice: v.originalPrice ?? undefined,
        stock: v.stock,
      })),
  }));

  const categories: CategoryItem[] = dbCategories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description || "",
    image: c.image || "/images/logo.png",
    metaTitle: c.metaTitle ?? undefined,
    metaDescription: c.metaDescription ?? undefined,
  }));

  const settings = dbSettings ?? getDefaultStoreSettings();

  const featuredReviews = dbReviews.map((r) => ({
    id: r.id,
    authorName: r.authorName,
    rating: r.rating,
    comment: r.comment,
    imageUrl: r.imageUrl,
    isVerifiedBuyer: r.isVerifiedBuyer,
    helpfulCount: r.helpfulCount,
    adminReply: r.adminReply,
    createdAt: r.createdAt.toISOString(),
    productTitle: r.product.title,
    productSlug: r.product.slug,
  }));

  // اگر هنوز اسلایدی در جدول HeroSlide ثبت نشده بود، از تنظیمات پیش‌فرض بساز
  const slides: HeroSlideItem[] =
    dbSlides.length > 0
      ? dbSlides.filter((s) => s.isActive)
      : [
          {
            id: "default-hero",
            badge: settings.heroBadge,
            title: settings.heroTitle,
            subtitle: settings.heroSubtitle,
            image: settings.heroImage,
            ctaText: "مشاهده و خرید کلکسیون",
            ctaLink: "/products",
            config: JSON.stringify({
              layoutMode: "split",
              theme: "rose",
              showStorePerks: true,
              showCta: true,
            }),
            order: 0,
            isActive: true,
          },
        ];

  // اگر هنوز بخشی در HomeSection ثبت نشده بود، چیدمان استاندارد را نمایش بده
  const sections: HomeSectionItem[] =
    dbSections.length > 0
      ? dbSections.filter((s) => s.isActive)
      : DEFAULT_HOME_SECTIONS_SEED.map((s, idx) => ({
          id: `default-sec-${idx}`,
          ...s,
        }));

  return { products, categories, settings, featuredReviews, slides, sections };
}

export async function getProductDetailServer(slugParam: string): Promise<{
  product: ProductItem | null;
  reviews: ProductReviewPublic[];
  questions: ProductQuestionPublic[];
} | null> {
  await connection();
  const decoded = decodeURIComponent(slugParam);

  const found = await prisma.product.findFirst({
    where: {
      OR: [{ slug: decoded }, { id: decoded }],
    },
    include: {
      category: true,
      images: { orderBy: { order: "asc" } },
      variants: {
        where: { NOT: { colorHex: "__archived__" } },
        orderBy: [{ colorHex: "asc" }, { id: "asc" }],
      },
      reviews: {
        where: { isApproved: true },
        orderBy: { createdAt: "desc" },
      },
      questions: {
        where: { isApproved: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!found) return null;

  const product: ProductItem = {
    id: found.id,
    title: found.title,
    slug: found.slug,
    categorySlug: found.category.slug,
    categoryName: found.category.name,
    shortDesc: found.shortDesc,
    description: found.description,
    material: found.material,
    washCare: found.washCare,
    badge: found.badge ?? undefined,
    metaTitle: found.metaTitle ?? undefined,
    metaDescription: found.metaDescription ?? undefined,
    rating: found.rating,
    reviewCount: found.reviewCount,
    images: found.images.map((img) => img.url),
    variants: [...found.variants]
      .sort((a, b) => {
        const na = Number(a.colorHex);
        const nb = Number(b.colorHex);
        if (Number.isFinite(na) && Number.isFinite(nb) && na !== nb) {
          return na - nb;
        }
        return 0;
      })
      .map((v) => ({
        id: v.id,
        colorName: v.colorName,
        colorHex: v.colorHex,
        size: v.size as ProductItem["variants"][number]["size"],
        price: v.price,
        originalPrice: v.originalPrice ?? undefined,
        stock: v.stock,
      })),
  };

  return {
    product,
    reviews: found.reviews.map((r) => ({
      id: r.id,
      authorName: r.authorName,
      rating: r.rating,
      comment: r.comment,
      imageUrl: r.imageUrl,
      isVerifiedBuyer: r.isVerifiedBuyer,
      helpfulCount: r.helpfulCount,
      adminReply: r.adminReply,
      createdAt: r.createdAt.toISOString(),
    })),
    questions: found.questions.map((q) => ({
      id: q.id,
      authorName: q.authorName,
      question: q.question,
      answer: q.answer,
      createdAt: q.createdAt.toISOString(),
    })),
  };
}
