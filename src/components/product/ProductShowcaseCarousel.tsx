"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  ShoppingCart,
} from "lucide-react";
import { ProductItem } from "@/data/mockData";
import { useCart } from "@/context/CartContext";
import { formatPrice, toPersianDigits } from "@/lib/utils";

interface ProductShowcaseCarouselProps {
  title: string;
  subtitle?: string | null;
  products: ProductItem[];
  viewAllHref: string;
  onAddToCart: (product: ProductItem, variantId: string, qty?: number) => void;
}

export default function ProductShowcaseCarousel({
  title,
  subtitle,
  products,
  viewAllHref,
  onAddToCart,
}: ProductShowcaseCarouselProps) {
  const { wishlist, toggleWishlist } = useCart();
  const [startIdx, setStartIdx] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(2);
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

  if (products.length === 0) return null;

  const maxStart = Math.max(0, products.length - itemsPerView);
  const safeStart = Math.min(startIdx, maxStart);
  const canSlide = products.length > itemsPerView;

  const handlePrev = () => {
    setStartIdx((prev) => (prev <= 0 ? maxStart : prev - 1));
  };

  const handleNext = () => {
    setStartIdx((prev) => (prev >= maxStart ? 0 : prev + 1));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || !canSlide) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(diff) < 35) return;
    // در RTL کشیدن به راست (diff > 0) یعنی رفتن به کارت بعدی در سمت چپ
    if (diff > 0) {
      handleNext();
    } else {
      handlePrev();
    }
  };

  return (
    <section className="mx-auto w-[94%] max-w-[1440px] mt-10 sm:mt-14">
      <div className="relative overflow-hidden rounded-[24px] sm:rounded-[28px] bg-gradient-to-b from-[#F2B3C9] via-[#F5C1D4] to-[#F7CAD9] border border-[#EFABC3] shadow-narmi pb-6 sm:pb-8">
        {/* نوار تاکیدی بالای باکس */}
        <div className="h-2 w-full bg-[#EF7FA3]" />

        {/* عنوان بالای باکس */}
        <div className="px-4 pt-5 pb-4 text-center space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-white drop-shadow-[0_1px_3px_rgba(122,53,80,0.3)]">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-[#7A3550]/90 font-medium">{subtitle}</p>
          )}
        </div>

        {/* محدوده اسلایدر محصولات */}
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
              className="absolute right-1 sm:right-3 top-1/2 -translate-y-1/2 z-10 flex h-8 w-8 items-center justify-center rounded-full text-[#7A3550]/80 hover:bg-white/70 hover:text-[#7A3550] narmi-btn-press cursor-pointer"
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
                              loading="lazy"
                              decoding="async"
                              className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                                isOutOfStock ? "opacity-60 grayscale-[35%]" : ""
                              }`}
                              onError={(e) => {
                                e.currentTarget.src = "/images/logo.png";
                              }}
                            />
                          </Link>

                          {/* برچسب درصد تخفیف یا وضعیت بالا سمت راست */}
                          <div className="absolute top-2 right-2 z-10 pointer-events-none">
                            {isOutOfStock ? (
                              <span className="inline-block rounded-full bg-rose-600 px-2 py-0.5 text-[10px] sm:text-[11px] font-bold text-white shadow-xs">
                                ناموجود
                              </span>
                            ) : hasDiscount && discountPct > 0 ? (
                              <span
                                dir="ltr"
                                className="inline-block rounded-full bg-[#EF7FA3] px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold text-white shadow-xs"
                              >
                                -{toPersianDigits(discountPct)}%
                              </span>
                            ) : product.badge ? (
                              <span className="inline-block rounded-full bg-[#EF7FA3] px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold text-white shadow-xs">
                                {product.badge}
                              </span>
                            ) : null}
                          </div>

                          {/* کپسول سفید عمودی سبد خرید و علاقه‌مندی بالا سمت چپ */}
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
                        <p className="text-[11px] sm:text-[13px] font-bold text-[#D9648A] leading-snug">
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
              className="absolute left-1 sm:left-3 top-1/2 -translate-y-1/2 z-10 flex h-8 w-8 items-center justify-center rounded-full text-[#7A3550]/80 hover:bg-white/70 hover:text-[#7A3550] narmi-btn-press cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* دکمه مشاهده همه پایین باکس */}
        <div className="mt-5 flex justify-center">
          <Link
            href={viewAllHref}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-white/95 bg-white/15 hover:bg-white px-7 py-2 text-xs sm:text-sm font-bold text-white hover:text-[#7A3550] shadow-xs transition-all narmi-btn-press"
          >
            <span>مشاهده همه</span>
            <ChevronLeft className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
