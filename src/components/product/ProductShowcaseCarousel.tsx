"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Heart,
  ShoppingCart,
} from "lucide-react";
import { ProductItem } from "@/data/mockData";
import { HeroSlideTheme, normalizeHref } from "@/lib/home-types";
import { useCart } from "@/context/CartContext";
import { formatPrice, toPersianDigits } from "@/lib/utils";

interface ProductShowcaseCarouselProps {
  title: string;
  subtitle?: string | null;
  products: ProductItem[];
  viewAllHref?: string;
  viewAllText?: string;
  showViewAll?: boolean;
  theme?: HeroSlideTheme;
  autoplaySec?: number;
  onAddToCart: (product: ProductItem, variantId: string, qty?: number) => void;
}

const SHOWCASE_THEMES: Record<
  HeroSlideTheme,
  {
    wrapper: string;
    topBar: string;
    title: string;
    subtitle: string;
    badge: string;
    price: string;
    arrow: string;
    dotActive: string;
    dotIdle: string;
    viewAllBtn: string;
  }
> = {
  rose: {
    wrapper:
      "bg-gradient-to-b from-[#F2B3C9] via-[#F5C1D4] to-[#F7CAD9] border-[#EFABC3]",
    topBar: "bg-[#EF7FA3]",
    title: "text-white drop-shadow-[0_1px_3px_rgba(122,53,80,0.3)]",
    subtitle: "text-[#7A3550]/90",
    badge: "bg-[#EF7FA3] text-white",
    price: "text-[#D9648A]",
    arrow: "text-[#7A3550]/85 hover:bg-white/80 hover:text-[#7A3550]",
    dotActive: "bg-white w-6",
    dotIdle: "bg-white/45 hover:bg-white/75 w-2",
    viewAllBtn:
      "border-white/95 bg-white/15 hover:bg-white text-white hover:text-[#7A3550]",
  },
  bale: {
    wrapper:
      "bg-gradient-to-b from-[#7CD9B8] via-[#A9E9D1] to-[#C8F3E3] border-[#6FD0AE]",
    topBar: "bg-[#0FA978]",
    title: "text-white drop-shadow-[0_1px_3px_rgba(10,92,66,0.35)]",
    subtitle: "text-[#0A5C42]",
    badge: "bg-[#0FA978] text-white",
    price: "text-[#0B8B62]",
    arrow: "text-[#0A5C42]/85 hover:bg-white/80 hover:text-[#0A5C42]",
    dotActive: "bg-[#0A5C42] w-6",
    dotIdle: "bg-[#0A5C42]/30 hover:bg-[#0A5C42]/60 w-2",
    viewAllBtn:
      "border-white/95 bg-white/20 hover:bg-white text-[#0A5C42]",
  },
  telegram: {
    wrapper:
      "bg-gradient-to-b from-[#89CEF2] via-[#B4E1F8] to-[#D2EEFC] border-[#78C4EC]",
    topBar: "bg-[#229ED9]",
    title: "text-white drop-shadow-[0_1px_3px_rgba(17,100,143,0.35)]",
    subtitle: "text-[#12557A]",
    badge: "bg-[#229ED9] text-white",
    price: "text-[#1982B5]",
    arrow: "text-[#12557A]/85 hover:bg-white/80 hover:text-[#12557A]",
    dotActive: "bg-[#12557A] w-6",
    dotIdle: "bg-[#12557A]/30 hover:bg-[#12557A]/60 w-2",
    viewAllBtn:
      "border-white/95 bg-white/20 hover:bg-white text-[#12557A]",
  },
  lavender: {
    wrapper:
      "bg-gradient-to-b from-[#C7B3F2] via-[#D9CBFA] to-[#E9E0FC] border-[#B69EEC]",
    topBar: "bg-[#8B5CF6]",
    title: "text-white drop-shadow-[0_1px_3px_rgba(77,42,120,0.35)]",
    subtitle: "text-[#4D2A78]",
    badge: "bg-[#8B5CF6] text-white",
    price: "text-[#7442E3]",
    arrow: "text-[#4D2A78]/85 hover:bg-white/80 hover:text-[#4D2A78]",
    dotActive: "bg-[#4D2A78] w-6",
    dotIdle: "bg-[#4D2A78]/30 hover:bg-[#4D2A78]/60 w-2",
    viewAllBtn:
      "border-white/95 bg-white/20 hover:bg-white text-[#4D2A78]",
  },
  cream: {
    wrapper:
      "bg-gradient-to-b from-[#EED2A9] via-[#F5E1C2] to-[#FAEDD8] border-[#E4C291]",
    topBar: "bg-[#B86B35]",
    title: "text-[#6D3F1A]",
    subtitle: "text-[#7A4B23]",
    badge: "bg-[#B86B35] text-white",
    price: "text-[#9C5727]",
    arrow: "text-[#6D3F1A]/85 hover:bg-white/80 hover:text-[#6D3F1A]",
    dotActive: "bg-[#6D3F1A] w-6",
    dotIdle: "bg-[#6D3F1A]/25 hover:bg-[#6D3F1A]/60 w-2",
    viewAllBtn:
      "border-[#6D3F1A]/40 bg-white/60 hover:bg-white text-[#6D3F1A]",
  },
  dark: {
    wrapper:
      "bg-gradient-to-b from-[#2A1620] via-[#3D1E2E] to-[#52273C] border-[#6E3652]",
    topBar: "bg-[#EF7FA3]",
    title: "text-white",
    subtitle: "text-[#FBDDE5]/85",
    badge: "bg-[#EF7FA3] text-white",
    price: "text-[#D9648A]",
    arrow: "text-white/85 hover:bg-white/20 hover:text-white",
    dotActive: "bg-[#EF7FA3] w-6",
    dotIdle: "bg-white/30 hover:bg-white/60 w-2",
    viewAllBtn:
      "border-white/75 bg-white/10 hover:bg-white text-white hover:text-[#7A3550]",
  },
};

export default function ProductShowcaseCarousel({
  title,
  subtitle,
  products,
  viewAllHref = "/products",
  viewAllText = "مشاهده همه",
  showViewAll = true,
  theme = "rose",
  autoplaySec = 5,
  onAddToCart,
}: ProductShowcaseCarouselProps) {
  const { wishlist, toggleWishlist } = useCart();
  const [startIdx, setStartIdx] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(2);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const updateViewCount = () => {
      if (window.innerWidth >= 1024) {
        setItemsPerView(4);
      } else if (window.innerWidth >= 640) {
        setItemsPerView(3);
      } else {
        setItemsPerView(2);
      }
    };
    updateViewCount();
    window.addEventListener("resize", updateViewCount);
    return () => window.removeEventListener("resize", updateViewCount);
  }, []);

  const maxStart = Math.max(0, products.length - itemsPerView);
  const safeStart = Math.min(startIdx, maxStart);
  const canSlide = products.length > itemsPerView;

  useEffect(() => {
    if (!canSlide || isPaused || !autoplaySec || autoplaySec <= 0) return;
    const ms = Math.max(2000, Math.min(30000, autoplaySec * 1000));
    const timer = setInterval(() => {
      setStartIdx((prev) => (prev >= maxStart ? 0 : prev + 1));
    }, ms);
    return () => clearInterval(timer);
  }, [canSlide, isPaused, autoplaySec, maxStart]);

  if (products.length === 0) return null;

  const themeStyle = SHOWCASE_THEMES[theme] || SHOWCASE_THEMES.rose;
  const linkMeta = normalizeHref(viewAllHref);

  const handlePrev = () => {
    setStartIdx((prev) => (prev <= 0 ? maxStart : prev - 1));
  };

  const handleNext = () => {
    setStartIdx((prev) => (prev >= maxStart ? 0 : prev + 1));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsPaused(true);
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    setIsPaused(false);
    if (touchStartX.current === null || !canSlide) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(diff) < 35) return;
    if (diff > 0) {
      handleNext();
    } else {
      handlePrev();
    }
  };

  return (
    <section
      className="mx-auto w-[94%] max-w-[1440px] mt-10 sm:mt-14"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div
        className={`relative overflow-hidden rounded-[24px] sm:rounded-[28px] border shadow-narmi pb-6 sm:pb-8 ${themeStyle.wrapper}`}
      >
        <div className={`h-2 w-full ${themeStyle.topBar}`} />

        <div className="px-4 pt-5 pb-4 text-center space-y-1">
          <h2 className={`text-xl sm:text-2xl font-bold ${themeStyle.title}`}>
            {title}
          </h2>
          {subtitle && (
            <p className={`text-xs font-medium ${themeStyle.subtitle}`}>
              {subtitle}
            </p>
          )}
        </div>

        <div
          className="relative px-7 sm:px-12"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {canSlide && (
            <button
              type="button"
              onClick={handlePrev}
              aria-label="محصول قبلی"
              className={`absolute right-1 sm:right-3 top-1/2 -translate-y-1/2 z-10 flex h-8 w-8 items-center justify-center rounded-full narmi-btn-press cursor-pointer ${themeStyle.arrow}`}
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          )}

          <div className="overflow-hidden">
            <div
              className="flex transition-transform duration-500 ease-out will-change-transform"
              style={{
                transform: `translateX(${safeStart * (100 / itemsPerView)}%)`,
              }}
            >
              {products.map((product) => {
                const isWishlisted = wishlist.includes(product.id);
                const inStockVariants = product.variants.filter(
                  (v) => v.stock > 0
                );
                const activeVariant = inStockVariants[0] || product.variants[0];
                const totalStock = product.variants.reduce(
                  (s, v) => s + v.stock,
                  0
                );
                const isOutOfStock = totalStock <= 0;

                const prices = product.variants
                  .map((v) => v.price)
                  .filter((p) => p > 0);
                const minPrice =
                  prices.length > 0
                    ? Math.min(...prices)
                    : activeVariant?.price || 0;
                const maxPrice =
                  prices.length > 0 ? Math.max(...prices) : minPrice;

                const originalPrice = activeVariant?.originalPrice || null;
                const currentPrice = activeVariant?.price || minPrice;
                const hasDiscount = Boolean(
                  originalPrice && originalPrice > currentPrice
                );
                const discountPct = hasDiscount
                  ? Math.round(
                      (((originalPrice as number) - currentPrice) /
                        (originalPrice as number)) *
                        100
                    )
                  : 0;

                return (
                  <div
                    key={product.id}
                    className="w-1/2 sm:w-1/3 lg:w-1/4 shrink-0 px-1.5 sm:px-2.5"
                  >
                    <div className="group relative flex h-full flex-col justify-between rounded-[18px] sm:rounded-[22px] bg-white p-2 sm:p-3 shadow-sm hover:shadow-md narmi-card-lift hover:-translate-y-1">
                      <div>
                        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[14px] sm:rounded-[16px] bg-[#FFF1F3]">
                          <Link
                            href={`/product/${product.slug}`}
                            className="block h-full w-full"
                          >
                            <img
                              src={product.images?.[0] || "/images/logo.png"}
                              alt={product.title}
                              loading="eager"
                              decoding="async"
                              className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                                isOutOfStock ? "opacity-60 grayscale-[35%]" : ""
                              }`}
                              onError={(e) => {
                                e.currentTarget.src = "/images/logo.png";
                              }}
                            />
                          </Link>

                          <div className="absolute top-2 right-2 z-10 pointer-events-none">
                            {isOutOfStock ? (
                              <span className="inline-block rounded-full bg-rose-600 px-2 py-0.5 text-[10px] sm:text-[11px] font-bold text-white shadow-xs">
                                ناموجود
                              </span>
                            ) : hasDiscount && discountPct > 0 ? (
                              <span
                                dir="ltr"
                                className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold shadow-xs ${themeStyle.badge}`}
                              >
                                -{toPersianDigits(discountPct)}%
                              </span>
                            ) : product.badge ? (
                              <span
                                className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold shadow-xs ${themeStyle.badge}`}
                              >
                                {product.badge}
                              </span>
                            ) : null}
                          </div>

                          <div className="absolute top-2 left-2 z-10 flex flex-col items-center gap-1 rounded-full bg-white/95 p-1 shadow-md border border-[#FBDDE5]/80">
                            <button
                              type="button"
                              disabled={isOutOfStock}
                              onClick={() =>
                                activeVariant &&
                                onAddToCart(product, activeVariant.id, 1)
                              }
                              aria-label="افزودن به سبد خرید"
                              className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
                                isOutOfStock
                                  ? "text-gray-300 cursor-not-allowed"
                                  : "text-[#5A4A50] hover:bg-[#FFF1F3] hover:text-[#EF7FA3] cursor-pointer"
                              }`}
                            >
                              <ShoppingCart className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleWishlist(product.id)}
                              aria-label="افزودن به علاقه‌مندی‌ها"
                              className="flex h-7 w-7 items-center justify-center rounded-full text-[#5A4A50] hover:bg-[#FFF1F3] transition-colors cursor-pointer"
                            >
                              <Heart
                                className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${
                                  isWishlisted
                                    ? "fill-[#EF7FA3] text-[#EF7FA3]"
                                    : ""
                                }`}
                              />
                            </button>
                          </div>
                        </div>

                        <Link
                          href={`/product/${product.slug}`}
                          className="mt-2.5 block text-center text-xs sm:text-[13px] font-bold text-[#5A4A50] hover:text-[#EF7FA3] line-clamp-2 min-h-[2.1rem] px-1 leading-snug"
                        >
                          {product.title}
                        </Link>
                      </div>

                      <div className="mt-2 pt-1.5 text-center space-y-0.5">
                        {hasDiscount && !isOutOfStock && (
                          <p className="text-[10px] sm:text-[11px] text-gray-400 line-through">
                            {formatPrice(originalPrice as number)}
                          </p>
                        )}
                        <p
                          className={`text-[11px] sm:text-[13px] font-bold leading-snug ${themeStyle.price}`}
                        >
                          {isOutOfStock
                            ? "ناموجود"
                            : minPrice !== maxPrice
                            ? `${formatPrice(minPrice)} - ${formatPrice(maxPrice)}`
                            : formatPrice(minPrice)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {canSlide && (
            <button
              type="button"
              onClick={handleNext}
              aria-label="محصول بعدی"
              className={`absolute left-1 sm:left-3 top-1/2 -translate-y-1/2 z-10 flex h-8 w-8 items-center justify-center rounded-full narmi-btn-press cursor-pointer ${themeStyle.arrow}`}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* نقطه‌های نشانگر اسلاید */}
        {canSlide && (
          <div className="mt-4 flex items-center justify-center gap-1.5">
            {Array.from({ length: maxStart + 1 }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setStartIdx(idx)}
                aria-label={`اسلاید ${toPersianDigits(idx + 1)}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === safeStart ? themeStyle.dotActive : themeStyle.dotIdle
                }`}
              />
            ))}
          </div>
        )}

        {showViewAll && (
          <div className="mt-4 flex justify-center">
            {linkMeta.isExternal ? (
              <a
                href={linkMeta.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-7 py-2 text-xs sm:text-sm font-bold shadow-xs transition-all narmi-btn-press ${themeStyle.viewAllBtn}`}
              >
                <span>{viewAllText || "مشاهده همه"}</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            ) : (
              <Link
                href={linkMeta.href}
                className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-7 py-2 text-xs sm:text-sm font-bold shadow-xs transition-all narmi-btn-press ${themeStyle.viewAllBtn}`}
              >
                <span>{viewAllText || "مشاهده همه"}</span>
                <ChevronLeft className="h-4 w-4" />
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
