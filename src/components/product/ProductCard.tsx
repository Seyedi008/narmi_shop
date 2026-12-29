"use client";

import React from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { ProductItem } from "@/data/mockData";
import { useCart } from "@/context/CartContext";
import { formatPrice, toPersianDigits } from "@/lib/utils";

interface ProductCardProps {
  product: ProductItem;
  onAddToCart: (product: ProductItem, variantId: string, qty?: number) => void;
}

export default function ProductCard({
  product,
  onAddToCart,
}: ProductCardProps) {
  const { wishlist, toggleWishlist } = useCart();
  const isWishlisted = wishlist.includes(product.id);

  const inStockVariants = product.variants.filter((v) => v.stock > 0);
  const activeVariant = inStockVariants[0] || product.variants[0];
  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
  const isOutOfStock = totalStock <= 0;

  const currentPrice = activeVariant?.price || 0;
  const originalPrice = activeVariant?.originalPrice || null;
  const hasDiscount = Boolean(originalPrice && originalPrice > currentPrice);
  const discountValue = hasDiscount ? (originalPrice as number) - currentPrice : 0;

  return (
    <div className="group relative flex flex-col justify-between rounded-[18px] sm:rounded-[22px] bg-[#FFF9F9] p-2.5 sm:p-3.5 shadow-narmi border border-[#FBDDE5]/80 narmi-card-lift hover:-translate-y-1.5 hover:shadow-narmi-hover hover:border-[#EF7FA3]/50">
      <div>
        {/* تصویر محصول */}
        <Link
          href={`/product/${product.slug}`}
          className="relative block aspect-[4/5] w-full overflow-hidden rounded-[14px] sm:rounded-[18px] bg-gradient-to-br from-[#FFF1F3] to-[#FBDDE5]"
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

          {/* برچسب‌های بالا سمت راست */}
          <div className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 flex flex-col gap-1 sm:gap-1.5">
            {isOutOfStock ? (
              <span className="rounded-full bg-rose-600 px-2 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-[11px] font-bold text-white shadow-sm">
                ناموجود
              </span>
            ) : (
              <>
                {product.badge && (
                  <span className="rounded-full bg-[#FFF9F9]/90 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-[11px] font-bold text-[#7A3550] backdrop-blur-xs shadow-sm">
                    {product.badge}
                  </span>
                )}
                {hasDiscount && (
                  <span className="rounded-full bg-[#EF7FA3] px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-[11px] font-bold text-white shadow-sm">
                    {formatPrice(discountValue)} تخفیف
                  </span>
                )}
              </>
            )}
          </div>
        </Link>

        {/* دکمه علاقه‌مندی */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label="افزودن به علاقه‌مندی‌ها"
          className="absolute top-4 left-4 sm:top-6 sm:left-6 flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-white/85 text-[#7A3550] shadow-sm backdrop-blur-xs hover:bg-white hover:scale-110 active:scale-90 transition-all duration-200 cursor-pointer"
        >
          <Heart
            className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${
              isWishlisted ? "fill-[#EF7FA3] text-[#EF7FA3]" : ""
            }`}
          />
        </button>

        {/* عنوان و دسته‌بندی */}
        <div className="mt-2.5 sm:mt-3 space-y-1 px-0.5 sm:px-1">
          <div className="flex items-center justify-between gap-1 text-[10px] sm:text-[11px] text-[#75646B]">
            <span className="truncate">{product.categoryName}</span>
            {product.reviewCount > 0 && (
              <span className="inline-flex items-center gap-0.5 font-semibold text-[#5A4A50] shrink-0">
                <Star className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-[#F2B84B] text-[#F2B84B]" />
                {toPersianDigits(product.rating)}
              </span>
            )}
          </div>

          <Link
            href={`/product/${product.slug}`}
            className="block text-xs sm:text-[14px] font-bold text-[#7A3550] hover:text-[#EF7FA3] line-clamp-1"
          >
            {product.title}
          </Link>
        </div>
      </div>

      {/* قیمت و دکمه خرید */}
      <div className="mt-2 sm:mt-3 pt-2 sm:pt-2.5 border-t border-[#FBDDE5]/70 flex items-center justify-between gap-1.5 sm:gap-2 px-0.5 sm:px-1">
        <div className="flex flex-col min-w-0">
          {hasDiscount && !isOutOfStock && (
            <span className="text-[10px] sm:text-[11px] text-[#75646B] line-through truncate">
              {formatPrice(originalPrice as number)}
            </span>
          )}
          <span className="text-xs sm:text-[13px] font-bold text-[#7A3550] truncate">
            {isOutOfStock ? "ناموجود" : formatPrice(currentPrice)}
          </span>
        </div>

        <button
          type="button"
          disabled={isOutOfStock}
          onClick={() =>
            activeVariant && onAddToCart(product, activeVariant.id, 1)
          }
          className={`flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-lg sm:rounded-xl narmi-btn-press ${
            isOutOfStock
              ? "bg-gray-200 text-gray-400 cursor-not-allowed"
              : "bg-[#FBDDE5] text-[#7A3550] hover:bg-[#EF7FA3] hover:text-white hover:scale-105 cursor-pointer"
          }`}
          title={isOutOfStock ? "ناموجود" : "افزودن به سبد خرید"}
        >
          <ShoppingBag className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        </button>
      </div>
    </div>
  );
}
