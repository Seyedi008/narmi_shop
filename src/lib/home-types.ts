export interface HeroSlideItem {
  id: string;
  badge: string | null;
  title: string;
  subtitle: string | null;
  image: string;
  ctaText: string;
  ctaLink: string;
  order: number;
  isActive: boolean;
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
  theme?: "rose" | "dark" | "lavender" | "cream";
  link?: string;
}

export type HomeSectionType =
  | "categories"
  | "products_newest"
  | "products_discount"
  | "products_popular"
  | "products_category"
  | "promo_banners"
  | "announcement_strip"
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
  products_discount: "پیشنهادهای شگفت‌انگیز و تخفیف‌دار",
  products_popular: "محبوب‌ترین / پرفروش‌ترین‌ها",
  products_category: "محصولات یک دسته‌بندی خاص",
  promo_banners: "پوستر / بنر تبلیغاتی (۱، ۲ یا ۳ تایی)",
  announcement_strip: "نوار اطلاع‌رسانی / پیام ویژه",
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
    type: "products_newest",
    title: "جدیدترین‌های نرمی‌شاپ",
    subtitle: "تازه‌ترین مدل‌های راحتی و خواب رسیده",
    config: JSON.stringify({ limit: 4 }),
    order: 1,
    isActive: true,
  },
  {
    type: "products_discount",
    title: "تخفیف‌های ویژه",
    subtitle: "انتخاب‌های نرم با قیمت شگفت‌انگیز",
    config: JSON.stringify({ limit: 4 }),
    order: 2,
    isActive: true,
  },
  {
    type: "products_popular",
    title: "محبوب‌ترین‌های این هفته",
    subtitle: "پرطرفدارترین انتخاب‌های مشتریان نرمی‌شاپ",
    config: JSON.stringify({ limit: 4 }),
    order: 3,
    isActive: true,
  },
  {
    type: "reviews",
    title: "تجربه مشتریان نرمی‌شاپ 💕",
    subtitle: null,
    config: JSON.stringify({ limit: 6 }),
    order: 4,
    isActive: true,
  },
  {
    type: "trust_bar",
    title: "چرا نرمی‌شاپ؟",
    subtitle: null,
    config: "{}",
    order: 5,
    isActive: true,
  },
];
