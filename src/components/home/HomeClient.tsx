"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Tag,
  Star,
  CheckCircle2,
} from "lucide-react";
import Header from "@/components/layout/Header";
import { TrustBar, Footer } from "@/components/layout/TrustBarAndFooter";
import ProductCard from "@/components/product/ProductCard";
import { CategoryItem, ProductItem } from "@/data/mockData";
import { StoreSettingsData, ProductReviewPublic } from "@/lib/store-data";
import {
  HeroSlideItem,
  HomeSectionItem,
  parseSectionConfig,
} from "@/lib/home-types";
import { useCart } from "@/context/CartContext";
import { formatPrice, toPersianDigits } from "@/lib/utils";

interface HomeClientProps {
  products: ProductItem[];
  categories: CategoryItem[];
  settings: StoreSettingsData;
  featuredReviews: Array<
    ProductReviewPublic & { productTitle: string; productSlug: string }
  >;
  slides: HeroSlideItem[];
  sections: HomeSectionItem[];
}

export default function HomeClient({
  products,
  categories,
  settings,
  featuredReviews,
  slides,
  sections,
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

  const activeSlide = slides[safeSlideIdx];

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
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/products?category=${cat.slug}`}
                  className="group flex flex-col items-center rounded-[20px] bg-[#FFF9F9] p-5 text-center shadow-narmi transition-all duration-300 hover:-translate-y-1 hover:shadow-narmi-hover border border-[#FBDDE5]/70"
                >
                  <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#FFF1F3] to-[#FBDDE5] p-1 border-2 border-[#FBDDE5] transition-transform duration-300 group-hover:scale-105">
                    <img
                      src={cat.image || "/images/logo.png"}
                      alt={cat.name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full rounded-full object-cover"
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
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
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

      case "products_discount": {
        const list = products
          .filter((p) =>
            p.variants.some(
              (v) => v.originalPrice && v.originalPrice > v.price && v.stock > 0
            )
          )
          .slice(0, limit);
        if (list.length === 0) return null;
        return (
          <section
            key={section.id}
            className="mx-auto w-[94%] max-w-[1440px] mt-14"
          >
            <div className="rounded-[24px] bg-gradient-to-l from-[#FFF9F9] to-[#FBDDE5]/60 p-6 sm:p-8 border border-[#FBDDE5] shadow-narmi">
              <div className="mb-6 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EF7FA3] text-white shadow-narmi">
                    <Tag className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#7A3550]">
                      {section.title}
                    </h2>
                    {section.subtitle && (
                      <p className="text-xs text-[#75646B] mt-0.5">
                        {section.subtitle}
                      </p>
                    )}
                  </div>
                </div>
                <Link
                  href="/products?sort=discount"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#EF7FA3] hover:text-[#D9648A] shrink-0"
                >
                  <span>مشاهده همه</span>
                  <ChevronLeft className="h-4 w-4" />
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {list.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={addToCart}
                  />
                ))}
              </div>
            </div>
          </section>
        );
      }

      case "products_popular": {
        const list = [...products]
          .sort(
            (a, b) =>
              b.rating * 10 + b.reviewCount - (a.rating * 10 + a.reviewCount)
          )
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
                href="/products"
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#EF7FA3] hover:text-[#D9648A] shrink-0"
              >
                <span>مشاهده همه</span>
                <ChevronLeft className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
                  <Link
                    key={idx}
                    href={b.link || "/products"}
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
                  </Link>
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
            {cfg.link ? <Link href={cfg.link}>{content}</Link> : content}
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
                  className="rounded-[20px] bg-[#FFF9F9] p-5 shadow-narmi border border-[#FBDDE5] hover:border-[#EF7FA3] transition-all flex flex-col justify-between gap-3"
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
        {/* بخش ۱: اسلایدر چنداسلایده خودکار صفحه اصلی */}
        {settings.showHero && slides.length > 0 && activeSlide && (
          <section
            className="mx-auto w-[94%] max-w-[1440px] pt-6"
            onMouseEnter={() => setIsHeroPaused(true)}
            onMouseLeave={() => setIsHeroPaused(false)}
          >
            <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-l from-[#FFF9F9] via-[#FFF1F3] to-[#FBDDE5] p-6 sm:p-10 lg:p-14 shadow-narmi border border-[#FBDDE5]">
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2">
                <div className="space-y-5 text-right">
                  {activeSlide.badge && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBDDE5] px-3.5 py-1.5 text-xs font-bold text-[#7A3550]">
                      <Sparkles className="h-3.5 w-3.5 text-[#EF7FA3]" />
                      {activeSlide.badge}
                    </span>
                  )}
                  <h1 className="text-2xl sm:text-4xl font-bold leading-tight text-[#7A3550]">
                    {activeSlide.title}
                  </h1>
                  {activeSlide.subtitle && (
                    <p className="text-[15px] leading-7 text-[#5A4A50] max-w-md">
                      {activeSlide.subtitle}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Link
                      href={activeSlide.ctaLink || "/products"}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#EF7FA3] px-6 py-3.5 text-sm font-bold text-white shadow-narmi transition-all hover:bg-[#D9648A] hover:-translate-y-0.5"
                    >
                      <span>{activeSlide.ctaText || "مشاهده و خرید کلکسیون"}</span>
                      <ChevronLeft className="h-4 w-4" />
                    </Link>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pt-2">
                    <span className="rounded-full bg-[#FFF9F9] px-3.5 py-1.5 text-xs font-semibold text-[#7A3550] border border-[#FBDDE5]">
                      {toPersianDigits(settings.firstOrderDiscountPct)}٪ تخفیف
                      خرید اول
                    </span>
                    <span className="rounded-full bg-[#FFF9F9] px-3.5 py-1.5 text-xs font-semibold text-[#7A3550] border border-[#FBDDE5]">
                      ارسال رایگان بالای{" "}
                      {formatPrice(settings.freeShippingThreshold)}
                    </span>
                  </div>
                </div>

                {/* تصویر اسلاید */}
                <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
                  <div className="relative aspect-[16/10] overflow-hidden rounded-[20px] bg-gradient-to-tr from-[#FBDDE5] to-[#FFF9F9] shadow-narmi border border-[#FBDDE5]">
                    {slides.map((sl, idx) => (
                      <img
                        key={sl.id}
                        src={sl.image || "/images/hero.jpg"}
                        alt={sl.title}
                        fetchPriority={idx === 0 ? "high" : "auto"}
                        decoding="async"
                        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                          idx === safeSlideIdx ? "opacity-100" : "opacity-0 pointer-events-none"
                        }`}
                        onError={(e) => {
                          e.currentTarget.src = "/images/logo.png";
                        }}
                      />
                    ))}

                    {slides.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveSlideIdx(
                              (prev) =>
                                (prev - 1 + slides.length) % slides.length
                            )
                          }
                          aria-label="اسلاید قبلی"
                          className="absolute right-3 top-1/2 -translate-y-1/2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-[#7A3550] shadow-md hover:bg-white cursor-pointer"
                        >
                          <ChevronRight className="h-5 w-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveSlideIdx(
                              (prev) => (prev + 1) % slides.length
                            )
                          }
                          aria-label="اسلاید بعدی"
                          className="absolute left-3 top-1/2 -translate-y-1/2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-[#7A3550] shadow-md hover:bg-white cursor-pointer"
                        >
                          <ChevronLeft className="h-5 w-5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {slides.length > 1 && (
                <div className="mt-6 flex items-center justify-center gap-2">
                  {slides.map((sl, idx) => (
                    <button
                      key={sl.id}
                      type="button"
                      onClick={() => setActiveSlideIdx(idx)}
                      aria-label={`اسلاید ${toPersianDigits(idx + 1)}`}
                      className={`h-2.5 rounded-full transition-all cursor-pointer ${
                        idx === safeSlideIdx
                          ? "w-8 bg-[#EF7FA3]"
                          : "w-2.5 bg-[#EF7FA3]/30 hover:bg-[#EF7FA3]/60"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* بخش‌های داینامیک قابل مدیریت از پنل ادمین */}
        {sections.map((section) => renderSection(section))}
      </main>

      <Footer />
    </div>
  );
}
