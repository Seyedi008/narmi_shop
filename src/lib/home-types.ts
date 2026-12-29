export type HeroSlideLayout = "split" | "poster";

export type HeroSlideTheme =
  | "rose"
  | "bale"
  | "telegram"
  | "lavender"
  | "cream"
  | "dark";

export interface HeroSlideConfig {
  layoutMode?: HeroSlideLayout;
  theme?: HeroSlideTheme;
  showStorePerks?: boolean;
  customTags?: string[];
  showCta?: boolean;
  openInNewTab?: boolean;
  clickableImage?: boolean;
  posterOverlay?: "none" | "soft" | "dark";
  posterTextVisible?: boolean;
  secondaryCtaText?: string;
  secondaryCtaLink?: string;
  secondaryOpenInNewTab?: boolean;
}

export interface HeroSlideItem {
  id: string;
  badge: string | null;
  title: string;
  subtitle: string | null;
  image: string;
  ctaText: string;
  ctaLink: string;
  config?: string;
  order: number;
  isActive: boolean;
}

export interface CampaignButton {
  label: string;
  url: string;
  style?: "rose" | "bale" | "telegram" | "instagram" | "outline";
  newTab?: boolean;
}

export interface CampaignPollOption {
  id: string;
  label: string;
  votes: number;
}

export interface CampaignPageItem {
  id: string;
  slug: string;
  title: string;
  badge: string | null;
  coverImage: string | null;
  content: string;
  highlights: string;
  buttons: string;
  pollQuestion: string | null;
  pollOptions: string;
  isActive: boolean;
  metaTitle: string | null;
  metaDescription: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface PromoBannerItem {
  image: string;
  title?: string;
  subtitle?: string;
  ctaText?: string;
  link?: string;
}

export interface HomeSectionConfig {
  limit?: number;
  categorySlug?: string;
  layout?: "1" | "2" | "3";
  banners?: PromoBannerItem[];
  theme?: HeroSlideTheme;
  link?: string;
  autoplaySec?: number;
  productIds?: string[];
  viewAllText?: string;
  viewAllLink?: string;
  showViewAll?: boolean;
}

export interface BlogPostItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
  category: string;
  readingTime: number;
  authorName: string;
  tags: string;
  relatedProductIds: string;
  isPublished: boolean;
  isFeatured: boolean;
  metaTitle: string | null;
  metaDescription: string | null;
  createdAt: string;
  updatedAt: string;
}

export type HomeSectionType =
  | "categories"
  | "products_newest"
  | "products_discount"
  | "products_popular"
  | "products_category"
  | "showcase_carousel"
  | "promo_banners"
  | "announcement_strip"
  | "blog_posts"
  | "reviews"
  | "trust_bar";

export interface HomeSectionItem {
  id: string;
  type: HomeSectionType | string;
  title: string;
  subtitle: string | null;
  config: string;
  order: number;
  isActive: boolean;
}

export const HOME_SECTION_TYPE_LABELS: Record<string, string> = {
  categories: "دسته‌بندی‌های فروشگاه",
  products_newest: "جدیدترین محصولات",
  products_discount: "پیشنهادهای شگفت‌انگیز (اسلایدر ویترینی)",
  products_popular: "محبوب‌ترین‌ها (اسلایدر ویترینی)",
  showcase_carousel: "اسلایدر ویترینی محصولات (انتخاب دستی / زمان‌دار)",
  products_category: "محصولات یک دسته‌بندی خاص",
  promo_banners: "پوستر / بنر تبلیغاتی (۱، ۲ یا ۳ تایی)",
  announcement_strip: "نوار اطلاع‌رسانی / پیام ویژه",
  blog_posts: "مجله و مقالات سئو (راهنمای خرید و استایل)",
  reviews: "تجربه و نظرات مشتریان",
  trust_bar: "نوار اعتماد و ضمانت فروشگاه",
};

export function parseSectionConfig(raw: string): HomeSectionConfig {
  try {
    const parsed = JSON.parse(raw || "{}");
    return typeof parsed === "object" && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

export function parseHeroSlideConfig(raw?: string | null): Required<
  Pick<
    HeroSlideConfig,
    | "layoutMode"
    | "theme"
    | "showStorePerks"
    | "customTags"
    | "showCta"
    | "openInNewTab"
    | "clickableImage"
    | "posterOverlay"
    | "posterTextVisible"
  >
> &
  Pick<
    HeroSlideConfig,
    "secondaryCtaText" | "secondaryCtaLink" | "secondaryOpenInNewTab"
  > {
  let parsed: HeroSlideConfig = {};
  try {
    const obj = JSON.parse(raw || "{}");
    if (typeof obj === "object" && obj !== null) parsed = obj;
  } catch {
    parsed = {};
  }

  return {
    layoutMode: parsed.layoutMode === "poster" ? "poster" : "split",
    theme: (["rose", "bale", "telegram", "lavender", "cream", "dark"].includes(
      String(parsed.theme)
    )
      ? parsed.theme
      : "rose") as HeroSlideTheme,
    showStorePerks: Boolean(parsed.showStorePerks),
    customTags: Array.isArray(parsed.customTags)
      ? parsed.customTags
          .map((t) => String(t).trim())
          .filter(Boolean)
          .slice(0, 6)
      : [],
    showCta: parsed.showCta !== false,
    openInNewTab: Boolean(parsed.openInNewTab),
    clickableImage: Boolean(parsed.clickableImage),
    posterOverlay:
      parsed.posterOverlay === "none" || parsed.posterOverlay === "dark"
        ? parsed.posterOverlay
        : "soft",
    posterTextVisible: parsed.posterTextVisible !== false,
    secondaryCtaText: parsed.secondaryCtaText?.trim() || undefined,
    secondaryCtaLink: parsed.secondaryCtaLink?.trim() || undefined,
    secondaryOpenInNewTab: Boolean(parsed.secondaryOpenInNewTab),
  };
}

export function normalizeHref(rawLink?: string | null): {
  href: string;
  isExternal: boolean;
} {
  const trimmed = String(rawLink || "").trim();
  if (!trimmed) {
    return { href: "/products", isExternal: false };
  }
  if (/^https?:[/][/]/i.test(trimmed)) {
    return { href: trimmed, isExternal: true };
  }
  if (/^(mailto:|tel:)/i.test(trimmed)) {
    return { href: trimmed, isExternal: true };
  }
  if (trimmed.startsWith("/")) {
    return { href: trimmed, isExternal: false };
  }
  if (/^(www\.|ble\.ir|t\.me|instagram\.com|[a-z0-9-]+\.[a-z]{2,})/i.test(trimmed)) {
    return { href: `https://${trimmed}`, isExternal: true };
  }
  return { href: `/${trimmed}`, isExternal: false };
}

export function parseStringArray(raw?: string | null): string[] {
  try {
    const arr = JSON.parse(raw || "[]");
    return Array.isArray(arr)
      ? arr.map((x) => String(x).trim()).filter(Boolean)
      : [];
  } catch {
    return [];
  }
}

export function parseCampaignButtons(raw?: string | null): CampaignButton[] {
  try {
    const arr = JSON.parse(raw || "[]");
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((b) => b && typeof b.label === "string" && typeof b.url === "string")
      .map((b) => ({
        label: String(b.label).trim(),
        url: String(b.url).trim(),
        style: b.style || "rose",
        newTab: Boolean(b.newTab),
      }))
      .filter((b) => b.label && b.url);
  } catch {
    return [];
  }
}

export function parsePollOptions(raw?: string | null): CampaignPollOption[] {
  try {
    const arr = JSON.parse(raw || "[]");
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((o) => o && typeof o.label === "string")
      .map((o, idx) => ({
        id: String(o.id || `opt-${idx + 1}`),
        label: String(o.label).trim(),
        votes: Math.max(0, Number(o.votes) || 0),
      }))
      .filter((o) => o.label);
  } catch {
    return [];
  }
}

export const DEFAULT_HOME_SECTIONS_SEED: Array<{
  type: HomeSectionType;
  title: string;
  subtitle: string | null;
  config: string;
  order: number;
  isActive: boolean;
}> = [
  {
    type: "categories",
    title: "دسته‌بندی‌های نرمی‌شاپ",
    subtitle: null,
    config: "{}",
    order: 0,
    isActive: true,
  },
  {
    type: "products_discount",
    title: "پیشنهاد شگفت‌انگیز",
    subtitle: "انتخاب‌های نرم با تخفیف ویژه",
    config: JSON.stringify({ limit: 8 }),
    order: 1,
    isActive: true,
  },
  {
    type: "products_popular",
    title: "محبوب‌ترین‌های نرمی‌شاپ",
    subtitle: "پرطرفدارترین انتخاب‌های مشتریان",
    config: JSON.stringify({ limit: 8 }),
    order: 2,
    isActive: true,
  },
  {
    type: "products_newest",
    title: "جدیدترین‌های نرمی‌شاپ",
    subtitle: "تازه‌ترین مدل‌های راحتی و خواب رسیده",
    config: JSON.stringify({ limit: 4 }),
    order: 3,
    isActive: true,
  },
  {
    type: "blog_posts",
    title: "مجله و راهنمای خرید نرمی‌شاپ",
    subtitle: "نکات کاربردی انتخاب پارچه، سایزبندی و نگهداری لباس راحتی",
    config: JSON.stringify({ limit: 3 }),
    order: 4,
    isActive: true,
  },
  {
    type: "reviews",
    title: "تجربه مشتریان نرمی‌شاپ 💕",
    subtitle: null,
    config: JSON.stringify({ limit: 6 }),
    order: 5,
    isActive: true,
  },
  {
    type: "trust_bar",
    title: "چرا نرمی‌شاپ؟",
    subtitle: null,
    config: "{}",
    order: 6,
    isActive: true,
  },
];
