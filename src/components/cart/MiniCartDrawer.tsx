"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { X, Trash2, Plus, Minus, ShoppingBag, Tag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice, toPersianDigits } from "@/lib/utils";

export default function MiniCartDrawer() {
  const {
    items,
    isOpen,
    subtotal,
    discountCode,
    discountAmount,
    storeSettings,
    closeCart,
    removeFromCart,
    updateQuantity,
    applyDiscountCode,
    clearDiscountCode,
  } = useCart();

  const [discountInput, setDiscountInput] = useState(discountCode);

  useEffect(() => {
    setDiscountInput(discountCode);
  }, [discountCode]);

  if (!isOpen) return null;

  const shippingCost =
    subtotal === 0 || subtotal >= storeSettings.freeShippingThreshold
      ? 0
      : storeSettings.shippingCost;

  const total = Math.max(0, subtotal - discountAmount + shippingCost);

  const handleApplyDiscount = async (e: React.FormEvent) => {
    e.preventDefault();
    await applyDiscountCode(discountInput);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* پس‌زمینه تیره */}
      <div
        onClick={closeCart}
        className="fixed inset-0 bg-[#5A4A50]/40 backdrop-blur-xs animate-narmi-fade"
      />

      {/* پنل سبد خرید */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FFF9F9] shadow-2xl border-r border-[#FBDDE5] animate-narmi-drawer-left">
        {/* هدر سبد خرید */}
        <div className="flex items-center justify-between border-b border-[#FBDDE5] p-5">
          <div className="flex items-center gap-2 text-[#7A3550]">
            <ShoppingBag className="h-5 w-5 text-[#EF7FA3]" />
            <h2 className="text-base font-bold">
              سبد خرید ({toPersianDigits(items.reduce((s, i) => s + i.quantity, 0))})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="بستن سبد خرید"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF1F3] text-[#7A3550] hover:bg-[#FBDDE5] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* لیست محصولات سبد */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center space-y-3 text-[#75646B]">
              <ShoppingBag className="h-12 w-12 text-[#FBDDE5]" />
              <p className="text-sm font-semibold">سبد خرید شما فعلاً خالی است</p>
              <Link
                href="/products"
                onClick={closeCart}
                className="rounded-xl bg-[#EF7FA3] px-5 py-2.5 text-xs font-bold text-white shadow-narmi hover:bg-[#D9648A]"
              >
                مشاهده محصولات
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.variantId}
                className="flex gap-3.5 rounded-2xl bg-white p-3 border border-[#FBDDE5]"
              >
                <Link
                  href={`/product/${item.slug}`}
                  onClick={closeCart}
                  className="h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-[#FFF1F3]"
                >
                  <img
                    src={item.image || "/images/logo.png"}
                    alt={item.title}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = "/images/logo.png";
                    }}
                  />
                </Link>

                <div className="flex flex-1 flex-col justify-between min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/product/${item.slug}`}
                      onClick={closeCart}
                      className="text-xs font-bold text-[#7A3550] hover:text-[#EF7FA3] line-clamp-1"
                    >
                      {item.title}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.variantId)}
                      aria-label="حذف"
                      className="text-rose-400 hover:text-rose-600 cursor-pointer shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="text-[11px] text-[#75646B]">
                    مدل: {item.colorName} | سایز: {item.size}
                  </p>

                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-1.5 rounded-lg bg-[#FFF1F3] px-1.5 py-1 border border-[#FBDDE5]">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.variantId, item.quantity - 1)
                        }
                        className="rounded p-0.5 text-[#7A3550] hover:bg-white cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-5 text-center text-xs font-bold text-[#7A3550]">
                        {toPersianDigits(item.quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.variantId, item.quantity + 1)
                        }
                        className="rounded p-0.5 text-[#7A3550] hover:bg-white cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <span className="text-xs font-bold text-[#7A3550]">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* جمع فاکتور و دکمه تسویه‌حساب */}
        {items.length > 0 && (
          <div className="border-t border-[#FBDDE5] bg-white p-5 space-y-4">
            <form onSubmit={handleApplyDiscount} className="flex gap-2">
              <div className="flex flex-1 items-center rounded-xl bg-[#FFF1F3] px-3 border border-[#FBDDE5]">
                <Tag className="h-4 w-4 text-[#EF7FA3] ml-2 shrink-0" />
                <input
                  type="text"
                  dir="ltr"
                  value={discountInput}
                  onChange={(e) => setDiscountInput(e.target.value)}
                  placeholder="کد تخفیف (NARMI10)"
                  className="w-full bg-transparent py-2 text-xs focus:outline-none text-left"
                />
                {discountCode && (
                  <button
                    type="button"
                    onClick={() => {
                      clearDiscountCode();
                      setDiscountInput("");
                    }}
                    className="text-rose-400 hover:text-rose-600 cursor-pointer mr-1"
                    title="حذف کد تخفیف"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="rounded-xl bg-[#FBDDE5] px-4 py-2 text-xs font-bold text-[#7A3550] hover:bg-[#EF7FA3] hover:text-white transition-colors cursor-pointer"
              >
                اعمال
              </button>
            </form>

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#5A4A50]">
                <span>جمع کالاها:</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#2E8B57] font-semibold">
                  <span>تخفیف ({discountCode}):</span>
                  <span>- {formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#5A4A50]">
                <span>هزینه ارسال:</span>
                <span>
                  {shippingCost === 0 ? "رایگان 🎉" : formatPrice(shippingCost)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#FBDDE5] pt-2 text-sm font-bold text-[#7A3550]">
                <span>مبلغ قابل پرداخت:</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              onClick={closeCart}
              className="flex w-full items-center justify-center rounded-xl bg-[#EF7FA3] py-3.5 text-sm font-bold text-white shadow-narmi hover:bg-[#D9648A] transition-colors"
            >
              ادامه و تکمیل خرید
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
