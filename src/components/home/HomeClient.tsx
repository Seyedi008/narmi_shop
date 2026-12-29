"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Star,
  CheckCircle2,
  ExternalLink,
  BookOpen,
  Clock,
} from "lucide-react";
import Header from "@/components/layout/Header";
import { TrustBar, Footer } from "@/components/layout/TrustBarAndFooter";
import ProductCard from "@/components/product/ProductCard";
import ProductShowcaseCarousel from "@/components/product/ProductShowcaseCarousel";
import { CategoryItem, ProductItem } from "@/data/mockData";
import { StoreSettingsData, ProductReviewPublic } from "@/lib/store-data";
import {
  BlogPostItem,
  HeroSlideItem,
  HeroSlideTheme,
  HomeSectionItem,
  normalizeHref,
  parseHeroSlideConfig,
  parseSectionConfig,
} from "@/lib/home-types";
import { useCart } from "@/context/CartContext";
import { formatPrice, toPersianDigits } from "@/lib/utils";

const HERO_THEME_STYLES: Record<
  HeroSlideTheme,
  {
    container: string;
    badge: string;
    title: string;
    subtitle: string;
    primaryBtn: string;
    secondaryBtn: string;
    tag: string;
  }
> = {
  rose: {
    container:
      "bg-gradient-to-l from-[#FFF9F9] via-[#FFF1F3] to-[#FBDDE5] border-[#FBDDE5]",
    badge: "bg-[#FBDDE5] text-[#7A3550]",
    title: "text-[#7A3550]",
    subtitle: "text-[#5A4A50]",
    primaryBtn: "bg-[#EF7FA3] hover:bg-[#D9648A] text-white",
    secondaryBtn:
      "bg-white/90 hover:bg-white text-[#7A3550] border border-[#FBDDE5]",
    tag: "bg-[#FFF9F9] text-[#7A3550] border-[#FBDDE5]",
  },
  bale: {
    container:
      "bg-gradient-to-l from-[#F4FCF9] via-[#E8FAF4] to-[#CFF3E6] border-[#B3EAD5]",
    badge: "bg-[#CFF3E6] text-[#0B6E4F]",
    title: "text-[#0A5C42]",
    subtitle: "text-[#295B4A]",
    primaryBtn: "bg-[#0FA978] hover:bg-[#0B8B62] text-white",
    secondaryBtn:
      "bg-white/90 hover:bg-white text-[#0A5C42] border border-[#B3EAD5]",
    tag: "bg-white/90 text-[#0B6E4F] border-[#B3EAD5]",
  },
  telegram: {
    container:
      "bg-gradient-to-l from-[#F5FAFE] via-[#EBF6FD] to-[#CFEAF9] border-[#B6DEF5]",
    badge: "bg-[#CFEAF9] text-[#11648F]",
    title: "text-[#12557A]",
    subtitle: "text-[#355A70]",
    primaryBtn: "bg-[#229ED9] hover:bg-[#1982B5] text-white",
    secondaryBtn:
      "bg-white/90 hover:bg-white text-[#12557A] border border-[#B6DEF5]",
    tag: "bg-white/90 text-[#11648F] border-[#B6DEF5]",
  },
  lavender: {
    container:
      "bg-gradient-to-l from-[#FCF9FE] via-[#F5EFFC] to-[#E6DAFA] border-[#D6C3F5]",
    badge: "bg-[#E6DAFA] text-[#5B328A]",
    title: "text-[#4D2A78]",
    subtitle: "text-[#5E4E75]",
    primaryBtn: "bg-[#8B5CF6] hover:bg-[#7442E3] text-white",
    secondaryBtn:
      "bg-white/90 hover:bg-white text-[#4D2A78] border border-[#D6C3F5]",
    tag: "bg-white/90 text-[#5B328A] border-[#D6C3F5]",
  },
  cream: {
    container:
      "bg-gradient-to-l from-[#FFFDF9] via-[#FDF6E9] to-[#F7E5C8] border-[#EED3AC]",
    badge: "bg-[#F7E5C8] text-[#7A4B23]",
    title: "text-[#6D3F1A]",
    subtitle: "text-[#6E5644]",
    primaryBtn: "bg-[#B86B35] hover:bg-[#9C5727] text-white",
    secondaryBtn:
      "bg-white/90 hover:bg-white text-[#6D3F1A] border border-[#EED3AC]",
    tag: "bg-white/90 text-[#7A4B23] border-[#EED3AC]",
  },
  dark: {
    container:
      "bg-gradient-to-l from-[#2A1620] via-[#3D1E2E] to-[#562A40] border-[#6E3652]",
    badge: "bg-white/15 text-[#FBDDE5]",
    title: "text-white",
    subtitle: "text-[#F8DCE4]",
    primaryBtn: "bg-[#EF7FA3] hover:bg-[#D9648A] text-white",
    secondaryBtn:
      "bg-white/15 hover:bg-white/25 text-white border border-white/25",
    tag: "bg-white/10 text-[#FBDDE5] border-white/20",
  },
};

function SlideSmartLink({
  rawLink,
  forceNewTab,
  className,
  ariaLabel,
  children,
}: {
  rawLink?: string | null;
  forceNewTab?: boolean;
  className?: string;
  ariaLabel?: string;
  children: React.ReactNode;
}) {
  const { href, isExternal } = normalizeHref(rawLink);
  const openNewTab = Boolean(forceNewTab) || isExternal;

  if (openNewTab) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ariaLabel}
        className={className}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} aria-label={ariaLabel} className={className}>
      {children}
    </Link>
  );
}

interface HomeClientProps {
  products: ProductItem[];
  categories: CategoryItem[];
  settings: StoreSettingsData;
  featuredReviews: Array<
    ProductReviewPublic & { productTitle: string; productSlug: string }
  >;
  slides: HeroSlideItem[];
  sections: HomeSectionItem[];
  blogPosts?: BlogPostItem[];
}

export default function HomeClient({
  products,
  categories,
  settings,
  featuredReviews,
  slides,
  sections,
  blogPosts = [],
}: HomeClientProps) {
  const { addToCart } = useCart();

  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [isHeroPaused, setIsHeroPaused] = useState(false);

  const safeSlideIdx =
    slides.length > 0 ? activeSlideIdx % slides.length : 0;

  useEffect(() => {
    if (!settings.showHero || slides.length <= 1 || isHeroPaused) return;
    const delay = Math.max(2000, settings.heroAutoplayMs || 5000);
    const timer = setInterval(() => {
      setActiveSlideIdx((prev) => (prev + 1) % slides.length);
    }, delay);
    return () => clearInterval(timer);
  }, [settings.showHero, settings.heroAutoplayMs, slides.length, isHeroPaused]);

  const renderSection = (section: HomeSectionItem) => {
    const cfg = parseSectionConfig(section.config);
    const limit = Math.max(1, Number(cfg.limit) || 4);

    switch (section.type) {
      case "categories": {
        if (categories.length === 0) return null;
        return (
          <section
            key={section.id}
            className="mx-auto w-[94%] max-w-[1440px] mt-12"
          >
            {section.title && (
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-[#7A3550]">
                    {section.title}
                  </h2>
                  {section.subtitle && (
                    <p className="text-xs text-[#75646B] mt-0.5">
                      {section.subtitle}
                    </p>
                  )}
                </div>
              </div>
            )}
            <div
              className={`grid grid-cols-2 gap-4 sm:grid-cols-3 ${
                categories.length >= 6 && categories.length % 6 === 0
                  ? "lg:grid-cols-6"
                  : categories.length % 4 === 0
                  ? "lg:grid-cols-4"
                  : "lg:grid-cols-5"
              }`}
            >
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/products?category=${cat.slug}`}
                  className="group flex flex-col items-center rounded-[20px] bg-[#FFF9F9] p-5 text-center shadow-narmi narmi-card-lift hover:-translate-y-1.5 hover:shadow-narmi-hover border border-[#FBDDE5]/70 hover:border-[#EF7FA3]/50"
                >
                  <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#FFF1F3] to-[#FBDDE5] p-1 border-2 border-[#FBDDE5] transition-all duration-300 group-hover:scale-105 group-hover:border-[#EF7FA3]">
                    <img
                      src={cat.image || "/images/logo.png"}
                      alt={cat.name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full rounded-full object-cover transition-transform duration-500 group-hover:scale-110"
                      onError={(e) => {
                        e.currentTarget.src = "/images/logo.png";
                      }}
                    />
                  </div>
                  <h3 className="mt-3 text-[15px] font-bold text-[#7A3550] group-hover:text-[#EF7FA3] transition-colors">
                    {cat.name}
                  </h3>
                </Link>
              ))}
            </div>
          </section>
        );
      }

      case "products_newest": {
        const list = products.slice(0, limit);
        if (list.length === 0) return null;
        return (
          <section
            key={section.id}
            className="mx-auto w-[94%] max-w-[1440px] mt-14"
          >
            <div className="mb-6 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#7A3550]">
                  {section.title}
                </h2>
                {section.subtitle && (
                  <p className="text-xs text-[#75646B] mt-1">
                    {section.subtitle}
                  </p>
                )}
              </div>
              <Link
                href="/products?sort=newest"
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#EF7FA3] hover:text-[#D9648A] shrink-0"
              >
                <span>مشاهده همه</span>
                <ChevronLeft className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
              {list.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={addToCart}
                />
              ))}
            </div>
          </section>
        );
      }

      case "products_discount":
      case "products_popular":
      case "showcase_carousel": {
        const manualIds = Array.isArray(cfg.productIds) ? cfg.productIds : [];
        let list: ProductItem[] = [];

        if (manualIds.length > 0) {
          const byId = new Map(products.map((p) => [p.id, p]));
          list = manualIds
            .map((id) => byId.get(id))
            .filter((p): p is ProductItem => Boolean(p));
        } else if (section.type === "products_discount") {
          list = products
            .filter((p) =>
              p.variants.some(
                (v) =>
                  v.originalPrice && v.originalPrice > v.price && v.stock > 0
              )
            )
            .slice(0, Math.max(limit, 8));
        } else if (section.type === "products_popular") {
          list = [...products]
            .sort(
              (a, b) =>
                b.rating * 10 + b.reviewCount - (a.rating * 10 + a.reviewCount)
            )
            .slice(0, Math.max(limit, 8));
        } else {
          list = (
            cfg.categorySlug
              ? products.filter((p) => p.categorySlug === cfg.categorySlug)
              : products
          ).slice(0, Math.max(limit, 8));
        }

        if (list.length === 0) return null;

        const defaultHref =
          section.type === "products_discount"
            ? "/products?sort=discount"
            : section.type === "products_popular"
            ? "/products?sort=popular"
            : cfg.categorySlug
            ? `/products?category=${cfg.categorySlug}`
            : "/products";

        return (
          <ProductShowcaseCarousel
            key={section.id}
            title={section.title}
            subtitle={section.subtitle}
            products={list}
            theme={cfg.theme || "rose"}
            autoplaySec={
              cfg.autoplaySec !== undefined ? Number(cfg.autoplaySec) : 5
            }
            showViewAll={cfg.showViewAll !== false}
            viewAllText={cfg.viewAllText || "مشاهده همه"}
            viewAllHref={cfg.viewAllLink || defaultHref}
            onAddToCart={addToCart}
          />
        );
      }

      case "products_category": {
        const catSlug = cfg.categorySlug || "";
        const list = products
          .filter((p) => !catSlug || p.categorySlug === catSlug)
          .slice(0, limit);
        if (list.length === 0) return null;
        return (
          <section
            key={section.id}
            className="mx-auto w-[94%] max-w-[1440px] mt-14"
          >
            <div className="mb-6 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#7A3550]">
                  {section.title}
                </h2>
                {section.subtitle && (
                  <p className="text-xs text-[#75646B] mt-1">
                    {section.subtitle}
                  </p>
                )}
              </div>
              <Link
                href={catSlug ? `/products?category=${catSlug}` : "/products"}
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#EF7FA3] hover:text-[#D9648A] shrink-0"
              >
                <span>مشاهده همه</span>
                <ChevronLeft className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
              {list.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={addToCart}
                />
              ))}
            </div>
          </section>
        );
      }

      case "promo_banners": {
        const banners = Array.isArray(cfg.banners)
          ? cfg.banners.filter((b) => b.image)
          : [];
        if (banners.length === 0) return null;
        const layout = cfg.layout || (banners.length === 1 ? "1" : banners.length === 2 ? "2" : "3");
        const gridCols =
          layout === "1"
            ? "grid-cols-1"
            : layout === "2"
            ? "grid-cols-1 md:grid-cols-2"
            : "grid-cols-1 md:grid-cols-3";

        return (
          <section
            key={section.id}
            className="mx-auto w-[94%] max-w-[1440px] mt-14"
          >
            {(section.title || section.subtitle) && (
              <div className="mb-5">
                {section.title && (
                  <h2 className="text-xl sm:text-2xl font-bold text-[#7A3550]">
                    {section.title}
                  </h2>
                )}
                {section.subtitle && (
                  <p className="text-xs text-[#75646B] mt-1">
                    {section.subtitle}
                  </p>
                )}
              </div>
            )}

            <div className={`grid gap-5 ${gridCols}`}>
              {banners.map((b, idx) => {
                const hasText = Boolean(
                  b.title?.trim() || b.subtitle?.trim() || b.ctaText?.trim()
                );
                return (
                  <SlideSmartLink
                    key={idx}
                    rawLink={b.link || "/products"}
                    className={`group relative overflow-hidden rounded-[24px] border border-[#FBDDE5] shadow-narmi bg-[#FFF9F9] block ${
                      layout === "1"
                        ? "aspect-[21/8] min-h-[190px]"
                        : "aspect-[16/9] min-h-[190px]"
                    }`}
                  >
                    <img
                      src={b.image}
                      alt={b.title || section.title || "پوستر تبلیغاتی"}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => {
                        e.currentTarget.src = "/images/hero.jpg";
                      }}
                    />
                    {hasText && (
                      <div className="absolute inset-0 bg-gradient-to-t from-[#3B1726]/80 via-[#3B1726]/25 to-transparent flex flex-col justify-end p-5 sm:p-7 text-white">
                        {b.title && (
                          <h3 className="text-lg sm:text-2xl font-bold leading-snug">
                            {b.title}
                          </h3>
                        )}
                        {b.subtitle && (
                          <p className="mt-1 text-xs sm:text-sm text-white/90 max-w-lg">
                            {b.subtitle}
                          </p>
                        )}
                        {b.ctaText && (
                          <span className="mt-3 inline-flex w-fit items-center gap-1 rounded-full bg-[#EF7FA3] px-4 py-1.5 text-xs font-bold text-white shadow-sm group-hover:bg-[#D9648A] transition-colors">
                            <span>{b.ctaText}</span>
                            <ChevronLeft className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </div>
                    )}
                  </SlideSmartLink>
                );
              })}
            </div>
          </section>
        );
      }

      case "announcement_strip": {
        const themeClass =
          cfg.theme === "dark"
            ? "bg-[#7A3550] text-white border-[#7A3550]"
            : cfg.theme === "lavender"
            ? "bg-[#CDBFE8]/45 text-[#4B366B] border-[#CDBFE8]"
            : cfg.theme === "cream"
            ? "bg-[#F6EBD9] text-[#6B4F35] border-[#E7D4B5]"
            : "bg-gradient-to-l from-[#FBDDE5] to-[#FFF1F3] text-[#7A3550] border-[#EF7FA3]/40";

        const content = (
          <div
            className={`rounded-[20px] border px-6 py-4 shadow-narmi flex flex-wrap items-center justify-between gap-3 ${themeClass}`}
          >
            <div className="flex items-center gap-3">
              <Sparkles className="h-5 w-5 shrink-0" />
              <div>
                <p className="text-sm sm:text-base font-bold">{section.title}</p>
                {section.subtitle && (
                  <p className="text-xs opacity-90 mt-0.5">{section.subtitle}</p>
                )}
              </div>
            </div>
            {cfg.link && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-4 py-1.5 text-xs font-bold text-[#7A3550]">
                <span>مشاهده</span>
                <ChevronLeft className="h-3.5 w-3.5" />
              </span>
            )}
          </div>
        );

        return (
          <section
            key={section.id}
            className="mx-auto w-[94%] max-w-[1440px] mt-10"
          >
            {cfg.link ? (
              <SlideSmartLink rawLink={cfg.link}>{content}</SlideSmartLink>
            ) : (
              content
            )}
          </section>
        );
      }

      case "blog_posts": {
        const list = blogPosts.slice(0, limit);
        if (list.length === 0) return null;
        return (
          <section
            key={section.id}
            className="mx-auto w-[94%] max-w-[1440px] mt-14"
          >
            <div className="mb-6 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#7A3550] flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-[#EF7FA3]" />
                  <span>{section.title}</span>
                </h2>
                {section.subtitle && (
                  <p className="text-xs text-[#75646B] mt-1">
                    {section.subtitle}
                  </p>
                )}
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#EF7FA3] hover:text-[#D9648A] shrink-0"
              >
                <span>مشاهده مجله</span>
                <ChevronLeft className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((post) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="group flex flex-col justify-between rounded-[22px] bg-[#FFF9F9] p-4 shadow-narmi border border-[#FBDDE5] hover:border-[#EF7FA3] narmi-card-lift hover:-translate-y-1"
                >
                  <div>
                    <div className="aspect-[16/10] overflow-hidden rounded-[16px] bg-[#FFF1F3]">
                      <img
                        src={post.coverImage || "/images/hero.jpg"}
                        alt={post.title}
                        loading="eager"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        onError={(e) => {
                          e.currentTarget.src = "/images/logo.png";
                        }}
                      />
                    </div>
                    <div className="mt-3 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-[#75646B]">
                        <span className="rounded-full bg-[#FFF1F3] px-2.5 py-0.5 font-bold text-[#7A3550] border border-[#FBDDE5]">
                          {post.category}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {toPersianDigits(post.readingTime)} دقیقه
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-[#7A3550] group-hover:text-[#EF7FA3] transition-colors line-clamp-2 leading-snug">
                        {post.title}
                      </h3>
                      <p className="text-xs leading-6 text-[#5A4A50] line-clamp-2">
                        {post.excerpt}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-[#FBDDE5]/70 flex items-center justify-end text-[11px] font-bold text-[#EF7FA3]">
                    <span>مطالعه مقاله</span>
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        );
      }

      case "reviews": {
        const revs = featuredReviews.slice(0, limit);
        if (revs.length === 0) return null;
        return (
          <section
            key={section.id}
            className="mx-auto w-[94%] max-w-[1440px] mt-14"
          >
            <h2 className="text-xl sm:text-2xl font-bold text-[#7A3550] mb-6">
              {section.title}
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {revs.map((rev) => (
                <Link
                  key={rev.id}
                  href={`/product/${rev.productSlug}`}
                  className="rounded-[20px] bg-[#FFF9F9] p-5 shadow-narmi border border-[#FBDDE5] narmi-card-lift hover:-translate-y-1 hover:shadow-narmi-hover hover:border-[#EF7FA3] flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#7A3550]">
                          {rev.authorName}
                        </span>
                        {rev.isVerifiedBuyer && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#E3F4E8] px-2 py-0.5 text-[10px] font-bold text-[#2E8B57]">
                            <CheckCircle2 className="h-3 w-3" />
                            خریدار محصول
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`h-3.5 w-3.5 ${
                              s <= rev.rating
                                ? "fill-[#F2B84B] text-[#F2B84B]"
                                : "text-gray-200"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs leading-6 text-[#5A4A50] line-clamp-3">
                      {rev.comment}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#FBDDE5]/60 text-[11px] text-[#75646B]">
                    <span className="truncate font-semibold text-[#7A3550]">
                      {rev.productTitle}
                    </span>
                    <span className="text-[#EF7FA3] shrink-0">مشاهده محصول</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        );
      }

      case "trust_bar":
        return <TrustBar key={section.id} />;

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        {/* بخش ۱: اسلایدر چنداسلایده خودکار صفحه اصلی با کادر هم‌اندازه و انیمیشن نرم */}
        {(() => {
          if (!settings.showHero || slides.length === 0) {
            return (
              <h1 className="sr-only">
                نرمی شاپ | فروشگاه اینترنتی لباس‌های راحتی دخترانه و زنانه
              </h1>
            );
          }

          const delay = Math.max(2000, settings.heroAutoplayMs || 5000);
          const firstVisibleSlideIdx = slides.findIndex((sl) => {
            const cfg = parseHeroSlideConfig(sl.config);
            return cfg.layoutMode !== "poster" || cfg.posterTextVisible;
          });

          const goPrev = (e?: React.MouseEvent) => {
            e?.preventDefault();
            e?.stopPropagation();
            setActiveSlideIdx(
              (prev) => (prev - 1 + slides.length) % slides.length
            );
          };

          const goNext = (e?: React.MouseEvent) => {
            e?.preventDefault();
            e?.stopPropagation();
            setActiveSlideIdx((prev) => (prev + 1) % slides.length);
          };

          return (
            <section
              className="mx-auto w-[94%] max-w-[1440px] pt-6"
              onMouseEnter={() => setIsHeroPaused(true)}
              onMouseLeave={() => setIsHeroPaused(false)}
            >
              {firstVisibleSlideIdx === -1 && (
                <h1 className="sr-only">
                  نرمی شاپ | فروشگاه اینترنتی لباس‌های راحتی دخترانه و زنانه
                </h1>
              )}

              {/* کادر ثابت و یک‌اندازه برای هر دو حالت پوستر و متن کنار بنر */}
              <div className="relative h-[530px] sm:h-[480px] lg:h-[440px] overflow-hidden rounded-[24px] shadow-narmi border border-[#FBDDE5] bg-[#FFF9F9]">
                {slides.map((sl, idx) => {
                  const isActive = idx === safeSlideIdx;
                  const slideCfg = parseHeroSlideConfig(sl.config);
                  const themeStyle = HERO_THEME_STYLES[slideCfg.theme];
                  const primaryLinkMeta = normalizeHref(sl.ctaLink);
                  const secondaryLinkMeta = normalizeHref(
                    slideCfg.secondaryCtaLink
                  );
                  const hasPerksOrTags =
                    slideCfg.showStorePerks || slideCfg.customTags.length > 0;
                  const hasSecondaryCta = Boolean(
                    slideCfg.secondaryCtaText && slideCfg.secondaryCtaLink
                  );
                  const useH1 = idx === firstVisibleSlideIdx;
                  const HeadingTag = useH1 ? "h1" : "h2";

                  const layerTransitionCls = `absolute inset-0 transition-all duration-700 ease-out will-change-transform ${
                    isActive
                      ? "opacity-100 scale-100 translate-x-0 z-10 pointer-events-auto"
                      : "opacity-0 scale-[0.985] -translate-x-4 z-0 pointer-events-none"
                  }`;

                  if (slideCfg.layoutMode === "poster") {
                    const posterOverlayCls =
                      slideCfg.posterOverlay === "none"
                        ? ""
                        : slideCfg.posterOverlay === "dark"
                        ? "bg-black/55"
                        : "bg-gradient-to-l from-black/70 via-black/40 to-transparent";

                    const posterOnlyClickable =
                      !slideCfg.posterTextVisible && slideCfg.clickableImage;

                    return (
                      <div key={sl.id} className={layerTransitionCls}>
                        <img
                          src={sl.image || "/images/hero.jpg"}
                          alt={sl.title}
                          fetchPriority={idx === 0 ? "high" : "auto"}
                          decoding="async"
                          className={`absolute inset-0 h-full w-full object-cover transition-transform duration-[4500ms] ease-out ${
                            isActive ? "scale-[1.03]" : "scale-100"
                          }`}
                          onError={(e) => {
                            e.currentTarget.src = "/images/logo.png";
                          }}
                        />

                        {posterOnlyClickable && (
                          <SlideSmartLink
                            rawLink={sl.ctaLink}
                            forceNewTab={slideCfg.openInNewTab}
                            ariaLabel={sl.title}
                            className="absolute inset-0 z-10"
                          >
                            <span className="sr-only">{sl.title}</span>
                          </SlideSmartLink>
                        )}

                        {slideCfg.posterTextVisible && (
                          <>
                            <div
                              className={`absolute inset-0 transition-opacity duration-700 ${posterOverlayCls}`}
                            />
                            <div className="relative z-10 flex h-full items-center p-6 sm:p-12 lg:p-16 pb-14 sm:pb-14">
                              <div
                                className={`max-w-2xl space-y-3.5 sm:space-y-4 text-right transition-all duration-700 delay-75 ${
                                  isActive
                                    ? "opacity-100 translate-y-0"
                                    : "opacity-0 translate-y-3"
                                }`}
                              >
                                {sl.badge && (
                                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-1.5 text-xs font-bold text-[#7A3550] shadow-xs">
                                    <Sparkles className="h-3.5 w-3.5 text-[#EF7FA3]" />
                                    {sl.badge}
                                  </span>
                                )}
                                <HeadingTag className="text-2xl sm:text-4xl font-bold leading-tight text-white drop-shadow-sm line-clamp-2">
                                  {sl.title}
                                </HeadingTag>
                                {sl.subtitle && (
                                  <p className="text-xs sm:text-[15px] leading-6 sm:leading-7 text-white/90 max-w-lg drop-shadow-sm line-clamp-2 sm:line-clamp-3">
                                    {sl.subtitle}
                                  </p>
                                )}

                                {(slideCfg.showCta || hasSecondaryCta) && (
                                  <div className="flex flex-wrap items-center gap-3 pt-1">
                                    {slideCfg.showCta && (
                                      <SlideSmartLink
                                        rawLink={sl.ctaLink}
                                        forceNewTab={slideCfg.openInNewTab}
                                        className={`inline-flex items-center gap-2 rounded-xl px-5 sm:px-6 py-3 text-xs sm:text-sm font-bold shadow-narmi narmi-btn-press hover:-translate-y-0.5 ${themeStyle.primaryBtn}`}
                                      >
                                        <span>
                                          {sl.ctaText || "مشاهده بیشتر"}
                                        </span>
                                        {slideCfg.openInNewTab ||
                                        primaryLinkMeta.isExternal ? (
                                          <ExternalLink className="h-4 w-4" />
                                        ) : (
                                          <ChevronLeft className="h-4 w-4" />
                                        )}
                                      </SlideSmartLink>
                                    )}
                                    {hasSecondaryCta && (
                                      <SlideSmartLink
                                        rawLink={slideCfg.secondaryCtaLink}
                                        forceNewTab={
                                          slideCfg.secondaryOpenInNewTab
                                        }
                                        className="inline-flex items-center gap-2 rounded-xl bg-white/90 hover:bg-white px-5 py-3 text-xs sm:text-sm font-bold text-[#7A3550] shadow-sm narmi-btn-press hover:-translate-y-0.5"
                                      >
                                        <span>{slideCfg.secondaryCtaText}</span>
                                        {slideCfg.secondaryOpenInNewTab ||
                                        secondaryLinkMeta.isExternal ? (
                                          <ExternalLink className="h-4 w-4" />
                                        ) : (
                                          <ChevronLeft className="h-4 w-4" />
                                        )}
                                      </SlideSmartLink>
                                    )}
                                  </div>
                                )}

                                {hasPerksOrTags && (
                                  <div className="flex flex-wrap items-center gap-2 pt-1">
                                    {slideCfg.customTags.map((tag, tIdx) => (
                                      <span
                                        key={tIdx}
                                        className="rounded-full bg-white/90 px-3 py-1 text-[11px] sm:text-xs font-semibold text-[#7A3550]"
                                      >
                                        {tag}
                                      </span>
                                    ))}
                                    {slideCfg.showStorePerks && (
                                      <>
                                        <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] sm:text-xs font-semibold text-[#7A3550]">
                                          {toPersianDigits(
                                            settings.firstOrderDiscountPct
                                          )}
                                          ٪ تخفیف خرید اول
                                        </span>
                                        <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] sm:text-xs font-semibold text-[#7A3550]">
                                          ارسال رایگان بالای{" "}
                                          {formatPrice(
                                            settings.freeShippingThreshold
                                          )}
                                        </span>
                                      </>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  }

                  return (
                    <div
                      key={sl.id}
                      className={`${layerTransitionCls} ${themeStyle.container} p-5 sm:p-8 lg:p-12 pb-12 sm:pb-12 flex items-center`}
                    >
                      <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-4 sm:gap-6 lg:gap-10 w-full h-full">
                        <div
                          className={`space-y-3 sm:space-y-4 text-right transition-all duration-700 delay-75 ${
                            isActive
                              ? "opacity-100 translate-y-0"
                              : "opacity-0 translate-y-3"
                          }`}
                        >
                          {sl.badge && (
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold ${themeStyle.badge}`}
                            >
                              <Sparkles className="h-3.5 w-3.5" />
                              {sl.badge}
                            </span>
                          )}
                          <HeadingTag
                            className={`text-xl sm:text-3xl lg:text-4xl font-bold leading-tight line-clamp-2 ${themeStyle.title}`}
                          >
                            {sl.title}
                          </HeadingTag>
                          {sl.subtitle && (
                            <p
                              className={`text-xs sm:text-[15px] leading-6 sm:leading-7 max-w-md line-clamp-2 sm:line-clamp-3 ${themeStyle.subtitle}`}
                            >
                              {sl.subtitle}
                            </p>
                          )}

                          {(slideCfg.showCta || hasSecondaryCta) && (
                            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
                              {slideCfg.showCta && (
                                <SlideSmartLink
                                  rawLink={sl.ctaLink}
                                  forceNewTab={slideCfg.openInNewTab}
                                  className={`inline-flex items-center gap-2 rounded-xl px-5 sm:px-6 py-2.5 sm:py-3.5 text-xs sm:text-sm font-bold shadow-narmi narmi-btn-press hover:-translate-y-0.5 ${themeStyle.primaryBtn}`}
                                >
                                  <span>
                                    {sl.ctaText || "مشاهده و خرید کلکسیون"}
                                  </span>
                                  {slideCfg.openInNewTab ||
                                  primaryLinkMeta.isExternal ? (
                                    <ExternalLink className="h-4 w-4" />
                                  ) : (
                                    <ChevronLeft className="h-4 w-4" />
                                  )}
                                </SlideSmartLink>
                              )}

                              {hasSecondaryCta && (
                                <SlideSmartLink
                                  rawLink={slideCfg.secondaryCtaLink}
                                  forceNewTab={slideCfg.secondaryOpenInNewTab}
                                  className={`inline-flex items-center gap-2 rounded-xl px-4 sm:px-5 py-2.5 sm:py-3.5 text-xs sm:text-sm font-bold narmi-btn-press hover:-translate-y-0.5 ${themeStyle.secondaryBtn}`}
                                >
                                  <span>{slideCfg.secondaryCtaText}</span>
                                  {slideCfg.secondaryOpenInNewTab ||
                                  secondaryLinkMeta.isExternal ? (
                                    <ExternalLink className="h-4 w-4" />
                                  ) : (
                                    <ChevronLeft className="h-4 w-4" />
                                  )}
                                </SlideSmartLink>
                              )}
                            </div>
                          )}

                          {hasPerksOrTags && (
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              {slideCfg.customTags.map((tag, tIdx) => (
                                <span
                                  key={tIdx}
                                  className={`rounded-full px-3 py-1 text-[11px] sm:text-xs font-semibold border ${themeStyle.tag}`}
                                >
                                  {tag}
                                </span>
                              ))}
                              {slideCfg.showStorePerks && (
                                <>
                                  <span
                                    className={`rounded-full px-3 py-1 text-[11px] sm:text-xs font-semibold border ${themeStyle.tag}`}
                                  >
                                    {toPersianDigits(
                                      settings.firstOrderDiscountPct
                                    )}
                                    ٪ تخفیف خرید اول
                                  </span>
                                  <span
                                    className={`rounded-full px-3 py-1 text-[11px] sm:text-xs font-semibold border ${themeStyle.tag}`}
                                  >
                                    ارسال رایگان بالای{" "}
                                    {formatPrice(
                                      settings.freeShippingThreshold
                                    )}
                                  </span>
                                </>
                              )}
                            </div>
                          )}
                        </div>

                        {/* تصویر ثابت‌اندازه در حالت کنار متن */}
                        <div className="relative mx-auto w-full h-[185px] sm:h-[210px] lg:h-[340px]">
                          <div className="relative h-full w-full overflow-hidden rounded-[20px] bg-gradient-to-tr from-[#FFF1F3] to-[#FFF9F9] shadow-narmi border border-[#FBDDE5]">
                            <img
                              src={sl.image || "/images/hero.jpg"}
                              alt={sl.title}
                              fetchPriority={idx === 0 ? "high" : "auto"}
                              decoding="async"
                              className="h-full w-full object-contain p-1 transition-transform duration-700 ease-out"
                              onError={(e) => {
                                e.currentTarget.src = "/images/logo.png";
                              }}
                            />

                            {slideCfg.clickableImage && (
                              <SlideSmartLink
                                rawLink={sl.ctaLink}
                                forceNewTab={slideCfg.openInNewTab}
                                ariaLabel={sl.title}
                                className="absolute inset-0 z-10"
                              >
                                <span className="sr-only">{sl.title}</span>
                              </SlideSmartLink>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* دکمه‌های قبلی / بعدی ثابت روی کادر */}
                {slides.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="اسلاید قبلی"
                      className="absolute right-3 top-1/2 -translate-y-1/2 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-[#7A3550] shadow-md backdrop-blur-xs hover:bg-white hover:scale-110 active:scale-95 transition-all cursor-pointer"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="اسلاید بعدی"
                      className="absolute left-3 top-1/2 -translate-y-1/2 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-[#7A3550] shadow-md backdrop-blur-xs hover:bg-white hover:scale-110 active:scale-95 transition-all cursor-pointer"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>

                    {/* نشانگر صفحات داخل کادر */}
                    <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 rounded-full bg-white/75 backdrop-blur-xs px-3 py-1.5 shadow-sm border border-white/60">
                      {slides.map((sl, idx) => (
                        <button
                          key={sl.id}
                          type="button"
                          onClick={() => setActiveSlideIdx(idx)}
                          aria-label={`اسلاید ${toPersianDigits(idx + 1)}`}
                          className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                            idx === safeSlideIdx
                              ? "w-7 bg-[#EF7FA3]"
                              : "w-2 bg-[#7A3550]/25 hover:bg-[#EF7FA3]/70"
                          }`}
                        />
                      ))}
                    </div>

                    {/* نوار پیشرفت نرم اسلایدر خودکار */}
                    <div
                      key={`prog-${safeSlideIdx}`}
                      style={{
                        animationDuration: `${delay}ms`,
                        animationPlayState: isHeroPaused ? "paused" : "running",
                      }}
                      className="absolute bottom-0 inset-x-0 z-20 h-[3px] bg-[#EF7FA3]/80 animate-narmi-progress pointer-events-none"
                    />
                  </>
                )}
              </div>
            </section>
          );
        })()}

        {/* بخش‌های داینامیک قابل مدیریت از پنل ادمین */}
        {sections.map((section) => renderSection(section))}
      </main>

      <Footer initialCategories={categories} />
    </div>
  );
}
