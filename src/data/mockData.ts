export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  metaTitle?: string;
  metaDescription?: string;
}

export interface ProductVariantItem {
  id: string;
  colorName: string;
  colorHex: string;
  size: "S" | "M" | "L" | "XL" | "فری‌سایز";
  price: number;
  originalPrice?: number;
  stock: number;
}

export interface ProductItem {
  id: string;
  title: string;
  slug: string;
  categorySlug: string;
  categoryName: string;
  shortDesc: string;
  description: string;
  material: string;
  washCare: string;
  badge?: string;
  metaTitle?: string;
  metaDescription?: string;
  rating: number;
  reviewCount: number;
  images: string[];
  variants: ProductVariantItem[];
}

export const STORE_CONFIG = {
  freeShippingThreshold: 900000,
  shippingCost: 45000,
  firstOrderDiscountPct: 10,
  returnWindowHours: 48,
  supportPhone: "۰۹۳۶۷۶۶۳۳۱۹",
  supportPhoneTel: "+989367663319",
  instagramHandle: "narmishop__",
  telegramHandle: "Narmishop_ir",
  baleChannelHandle: "Narmishop_ir",
};

export const CATEGORIES: CategoryItem[] = [
  {
    id: "cat-1",
    name: "ست‌های راحتی",
    slug: "comfort-sets",
    description: "لطیف‌ترین ست‌های راحتی دخترانه و زنانه برای آرامش در خانه",
    image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500&q=80",
  },
  {
    id: "cat-2",
    name: "لباس خواب و راحتی",
    slug: "sleepwear",
    description: "پیراهن و ست‌های خواب سبک و تنفس‌پذیر",
    image: "https://images.unsplash.com/photo-1617331721458-bd3bd3f9c7f8?w=500&q=80",
  },
  {
    id: "cat-3",
    name: "هودی و دورس",
    slug: "hoodies",
    description: "گرم، نرم و پشمی برای روزهای خنک",
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500&q=80",
  },
  {
    id: "cat-4",
    name: "کراپ و تیشرت",
    slug: "tops",
    description: "تیشرت و کراپ‌های نخی روزمره با قواره آزاد",
    image: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=500&q=80",
  },
  {
    id: "cat-5",
    name: "اکسسوری و پاپوش",
    slug: "accessories",
    description: "پاپوش‌های خرگوشی، جوراب پشمی و هدبند لطیف",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500&q=80",
  },
];

export const PRODUCTS: ProductItem[] = [
  {
    id: "prod-1",
    title: "ست بلوز شلوار نخی پنبه‌ای صورتی",
    slug: "pink-cotton-comfort-set",
    categorySlug: "comfort-sets",
    categoryName: "ست‌های راحتی",
    shortDesc: "تولید شده از پارچه نخی پنبه‌ای بسیار لطیف و خنک، مناسب برای استفاده روزمره و خواب در منزل با تن‌خور آزاد و راحت.",
    description: "این ست راحتی با الیاف طبیعی پنبه دوخته شده تا روی پوست احساس سبکی و نرمی واقعی ایجاد کند. کش کمر شلوار کاملاً منعطف و بدون ایجاد فشار است.",
    material: "۱۰۰٪ نخ پنبه لطیف و تنفس‌پذیر",
    washCare: "شستشو با آب ۳۰ درجه، بدون استفاده از سفیدکننده",
    badge: "محبوب‌ترین",
    rating: 4.9,
    reviewCount: 142,
    images: [
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80",
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=800&q=80",
    ],
    variants: [
      { id: "v1", colorName: "صورتی پاستلی", colorHex: "#FBDDE5", size: "S", price: 490000, stock: 5 },
      { id: "v2", colorName: "صورتی پاستلی", colorHex: "#FBDDE5", size: "M", price: 490000, stock: 8 },
      { id: "v3", colorName: "صورتی پاستلی", colorHex: "#FBDDE5", size: "L", price: 490000, stock: 3 },
      { id: "v4", colorName: "صورتی پاستلی", colorHex: "#FBDDE5", size: "XL", price: 490000, stock: 0 },
      { id: "v5", colorName: "یاسی ملایم", colorHex: "#CDBFE8", size: "M", price: 490000, stock: 4 },
    ],
  },
  {
    id: "prod-2",
    title: "ست راحتی مخمل کرکدار شیری گرم",
    slug: "cream-velvet-lounge-set",
    categorySlug: "comfort-sets",
    categoryName: "ست‌های راحتی",
    shortDesc: "مخمل کبریتی ریز و فوق‌العاده لطیف برای عصرهای آرام و خنک در خانه.",
    description: "بافت مخملی نرم که گرمای مطبوعی بدون ایجاد حساسیت به شما می‌دهد.",
    material: "مخمل پنبه کرکدار ضدحساسیت",
    washCare: "شستشو با آب سرد و دور کند ماشین لباسشویی",
    badge: "۲۲٪ تخفیف",
    rating: 4.8,
    reviewCount: 89,
    images: [
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=800&q=80",
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80",
    ],
    variants: [
      { id: "v6", colorName: "شیری گرم", colorHex: "#F6EBD9", size: "S", price: 540000, originalPrice: 690000, stock: 6 },
      { id: "v7", colorName: "شیری گرم", colorHex: "#F6EBD9", size: "M", price: 540000, originalPrice: 690000, stock: 4 },
      { id: "v8", colorName: "شیری گرم", colorHex: "#F6EBD9", size: "L", price: 540000, originalPrice: 690000, stock: 2 },
    ],
  },
  {
    id: "prod-3",
    title: "پاپوش پشمی خرگوشی صورتی",
    slug: "pink-bunny-plush-slippers",
    categorySlug: "accessories",
    categoryName: "اکسسوری و پاپوش",
    shortDesc: "کفی طبی نرم با رویه پشمالوی لطیف برای قدم زدن روی سرامیک و پارکت.",
    description: "سبک، گرم و قابل شستشو با زیره ضدلغزش.",
    material: "الیاف تدی پشمالو با کفی فوم نرم",
    washCare: "شستشوی دستی با آب ولرم",
    badge: "جدید",
    rating: 5.0,
    reviewCount: 64,
    images: [
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80",
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80",
    ],
    variants: [
      { id: "v9", colorName: "صورتی ملایم", colorHex: "#FBDDE5", size: "فری‌سایز", price: 180000, stock: 12 },
    ],
  },
  {
    id: "prod-4",
    title: "هودی و شلوار راحتی پشمی ابر و بادی",
    slug: "tie-dye-fleece-hoodie-set",
    categorySlug: "hoodies",
    categoryName: "هودی و دورس",
    shortDesc: "داخل کرک نرم با طرح پاستلی ملایم و کلاه دولایه.",
    description: "مناسب برای روزهای سرد پاییز و زمستان در منزل.",
    material: "دورس پنبه توکرک درجه یک",
    washCare: "شستشو به صورت پشت و رو با آب ۳۰ درجه",
    rating: 4.7,
    reviewCount: 51,
    images: [
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=80",
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=800&q=80",
    ],
    variants: [
      { id: "v10", colorName: "صورتی ابروبادی", colorHex: "#EF7FA3", size: "S", price: 620000, stock: 3 },
      { id: "v11", colorName: "صورتی ابروبادی", colorHex: "#EF7FA3", size: "M", price: 620000, stock: 5 },
      { id: "v12", colorName: "صورتی ابروبادی", colorHex: "#EF7FA3", size: "L", price: 620000, stock: 2 },
    ],
  },
];