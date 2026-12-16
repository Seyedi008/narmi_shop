"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, Star, ShoppingBag, Check } from "lucide-react";
import { ProductItem } from "@/data/mockData";
import { formatPrice, toPersianDigits } from "@/lib/utils";

interface ProductCardProps {
  product: ProductItem;
  onAddToCart?: (product: ProductItem, variantId: string) => void;
}

export default function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const uniqueColors = Array.from(
    new Map(product.variants.map((v) => [v.colorHex, v])).values()
  );
  const [selectedColor, setSelectedColor] = useState(uniqueColors[0]?.colorHex || "");
  const availableVariantsForColor = product.variants.filter(
    (v) => v.colorHex === selectedColor
  );

  // اگر محصول فقط یک سایز دارد، به صورت خودکار انتخاب شود
  const isSingleVariant = availableVariantsForColor.length === 1;
  const [selectedSize, setSelectedSize] = useState<string>(
    isSingleVariant ? availableVariantsForColor[0].size : ""
  );
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [showSizeHint, setShowSizeHint] = useState(false);

  const activeVariant =
    availableVariantsForColor.find((v) => v.size === selectedSize) ||
    availableVariantsForColor[0];

  const handleColorChange = (hex: string) => {
    setSelectedColor(hex);
    const nextVariants = product.variants.filter((v) => v.colorHex === hex);
    setSelectedSize(nextVariants.length === 1 ? nextVariants[0].size : "");
    setShowSizeHint(false);
  };

  const handleAddClick = () => {
    if (!selectedSize) {
      setShowSizeHint(true);
      return;
    }
    setShowSizeHint(false);
    if (activeVariant && onAddToCart) {
      onAddToCart(product, activeVariant.id);
    }
  };

  return (
    <article className="group flex flex-col justify-between rounded-[20px] bg-[#FFF9F9] p-3 shadow-narmi transition-all duration-300 hover:-translate-y-1 hover:shadow-narmi-hover border border-[#FBDDE5]/70">
      <div>
        {/* باکس تصویر با نسبت ۴ به ۵ */}
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[16px] bg-[#FFF1F3]">
          <Link href={`/product/${product.slug}`} className="block h-full w-full">
            <img
              src={product.images[0]}
              alt={product.title}
              loading="lazy"
              className="h-full w-full object-cover transition-opacity duration-300 group-hover:opacity-0"
            />
            {product.images[1] && (
              <img
                src={product.images[1]}
                alt={`${product.title} - نمای دوم`}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />
            )}
          </Link>

          {/* برچسب بالای عکس */}
          {product.badge && (
            <span className="absolute top-2.5 right-2.5 rounded-full bg-[#EF7FA3] px-3 py-1 text-xs font-bold text-white shadow-sm">
              {product.badge}
            </span>
          )}

          {/* دکمه علاقه‌مندی با ضربان */}
          <button
            type="button"
            onClick={() => setIsWishlisted(!isWishlisted)}
            aria-label="افزودن به علاقه‌مندی‌ها"
            className="absolute top-2.5 left-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF9F9]/90 text-[#7A3550] shadow-sm transition-transform active:scale-125 hover:bg-white cursor-pointer"
          >
            <Heart
              className={`h-4 w-4 transition-colors ${
                isWishlisted ? "fill-[#EF7FA3] text-[#EF7FA3]" : ""
              }`}
            />
          </button>
        </div>

        {/* عنوان محصول */}
        <Link href={`/product/${product.slug}`}>
          <h3 className="mt-3 line-clamp-2 min-h-[42px] text-[15px] font-semibold leading-snug text-[#5A4A50] transition-colors group-hover:text-[#7A3550]">
            {product.title}
          </h3>
        </Link>

        {/* قیمت و امتیاز */}
        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex flex-col">
            {activeVariant?.originalPrice && (
              <span className="text-xs text-[#75646B] line-through">
                {formatPrice(activeVariant.originalPrice)}
              </span>
            )}
            <span className="text-[17px] font-bold text-[#7A3550]">
              {formatPrice(activeVariant?.price || 0)}
            </span>
          </div>

          <div className="flex items-center gap-1 rounded-full bg-[#FFF1F3] px-2 py-0.5 text-xs font-semibold text-[#5A4A50]">
            <Star className="h-3.5 w-3.5 fill-[#F2B84B] text-[#F2B84B]" />
            <span>{toPersianDigits(product.rating)}</span>
          </div>
        </div>

        {/* انتخاب رنگ و سایز */}
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#FBDDE5]/60 pt-2.5">
          {/* دایره‌های رنگ */}
          <div className="flex items-center gap-1.5">
            {uniqueColors.map((c) => {
              const isSelected = c.colorHex === selectedColor;
              return (
                <button
                  key={c.colorHex}
                  type="button"
                  title={c.colorName}
                  onClick={() => handleColorChange(c.colorHex)}
                  style={{ backgroundColor: c.colorHex }}
                  className={`flex h-5 w-5 items-center justify-center rounded-full border transition-transform cursor-pointer ${
                    isSelected
                      ? "scale-110 border-[#7A3550] ring-2 ring-[#EF7FA3]/40"
                      : "border-[#5A4A50]/20"
                  }`}
                >
                  {isSelected && <Check className="h-3 w-3 text-[#7A3550]" />}
                </button>
              );
            })}
          </div>

          {/* چیپ‌های سایز */}
          <div className="flex items-center gap-1">
            {availableVariantsForColor.map((v) => {
              const outOfStock = v.stock === 0;
              const isSelected = v.size === selectedSize;
              return (
                <button
                  key={v.id}
                  type="button"
                  disabled={outOfStock}
                  onClick={() => {
                    setSelectedSize(v.size);
                    setShowSizeHint(false);
                  }}
                  className={`min-w-6 rounded-full px-1.5 py-0.5 text-[11px] font-semibold transition-colors ${
                    outOfStock
                      ? "cursor-not-allowed bg-gray-100 text-gray-400 line-through"
                      : isSelected
                      ? "bg-[#EF7FA3] text-white cursor-pointer"
                      : "bg-[#FBDDE5]/60 text-[#7A3550] hover:bg-[#FBDDE5] cursor-pointer"
                  }`}
                >
                  {v.size}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* دکمه افزودن به سبد خرید */}
      <div className="mt-3">
        {showSizeHint && (
          <p className="mb-1.5 text-center text-xs font-semibold text-[#D9648A]">
            لطفاً ابتدا سایز را انتخاب کنید ✨
          </p>
        )}
        <button
          type="button"
          onClick={handleAddClick}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FBDDE5] py-2.5 text-sm font-bold text-[#7A3550] transition-colors hover:bg-[#EF7FA3] hover:text-white cursor-pointer"
        >
          <ShoppingBag className="h-4 w-4" />
          <span>افزودن به سبد خرید</span>
        </button>
      </div>
    </article>
  );
}