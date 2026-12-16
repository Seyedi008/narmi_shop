"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X, Trash2, Plus, Minus, Truck, ShoppingBag, Tag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { STORE_CONFIG } from "@/data/mockData";
import { formatPrice, toPersianDigits } from "@/lib/utils";

export default function MiniCartDrawer() {
  const {
    items,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeItem,
    subtotal,
    shippingCost,
    discountAmount,
    total,
    totalCount,
    applyDiscount,
  } = useCart();

  const [codeInput, setCodeInput] = useState("");

  if (!isCartOpen) return null;

  const remainingForFreeShipping = Math.max(
    0,
    STORE_CONFIG.freeShippingThreshold - subtotal
  );
  const progressPct = Math.min(
    100,
    Math.round((subtotal / STORE_CONFIG.freeShippingThreshold) * 100)
  );

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* پس‌زمینه تیره */}
      <div
        onClick={closeCart}
        className="fixed inset-0 bg-[#5A4A50]/40 backdrop-blur-xs transition-opacity"
      />

      {/* بدنه سبد کشویی */}
      <aside className="relative z-10 flex h-full w-96 max-w-[92vw] flex-col justify-between bg-[#FFF9F9] shadow-2xl">
        {/* هدر و نوار ارسال رایگان */}
        <div className="border-b border-[#FBDDE5] p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-[#EF7FA3]" />
              <h2 className="text-lg font-bold text-[#7A3550]">
                سبد خرید شما ({toPersianDigits(totalCount)} کالا)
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

          {/* نوار پیشرفت ارسال رایگان */}
          <div className="mt-4 rounded-2xl bg-[#FFF1F3] p-3 border border-[#FBDDE5]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#7A3550]">
              <Truck className="h-4 w-4 text-[#EF7FA3] shrink-0" />
              {remainingForFreeShipping > 0 ? (
                <span>
                  فقط <strong>{formatPrice(remainingForFreeShipping)}</strong> تا
                  ارسال رایگان!
                </span>
              ) : (
                <span className="text-[#2E8B57]">
                  تبریک! ارسال سفارش شما رایگان شد 🎉
                </span>
              )}
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#FBDDE5]">
              <div
                className="h-full rounded-full bg-[#EF7FA3] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* فهرست کالاها */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#FFF1F3] text-3xl font-bold text-[#EF7FA3]">
                N
              </div>
              <p className="mt-4 text-base font-bold text-[#7A3550]">
                سبد خرید شما هنوز خالی است
              </p>
              <p className="mt-1 text-xs text-[#75646B]">
                لطیف‌ترین لباس‌های راحتی منتظر انتخاب شما هستند
              </p>
              <Link
                href="/products"
                onClick={closeCart}
                className="mt-5 rounded-xl bg-[#EF7FA3] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#D9648A]"
              >
                مشاهده محصولات
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.variantId}
                className="flex gap-3 rounded-2xl bg-white p-3 shadow-narmi border border-[#FBDDE5]/60"
              >
                <div className="h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-[#FFF1F3]">
                  <img
                    src={item.product.images[0]}
                    alt={item.product.title}
                    className="h-full w-full object-cover"
                    onError={(e) => (e.currentTarget.style.display = "none")}
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xs font-bold text-[#5A4A50] line-clamp-2">
                      {item.product.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => removeItem(item.variantId)}
                      aria-label="حذف کالا"
                      className="text-[#75646B] hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="text-[11px] text-[#75646B]">
                    رنگ: {item.variant.colorName} | سایز: {item.variant.size}
                  </p>

                  <div className="mt-2 flex items-center justify-between">
                    {/* کنترل تعداد */}
                    <div className="flex items-center gap-2 rounded-xl bg-[#FFF1F3] px-2 py-1 border border-[#FBDDE5]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.variantId, 1)}
                        className="text-[#7A3550] hover:text-[#EF7FA3] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-4 text-center text-xs font-bold text-[#7A3550]">
                        {toPersianDigits(item.quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.variantId, -1)}
                        className="text-[#7A3550] hover:text-[#EF7FA3] cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <span className="text-xs font-bold text-[#7A3550]">
                      {formatPrice(item.variant.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* فوتر سبد: کد تخفیف، جمع کل و دکمه تکمیل سفارش */}
        {items.length > 0 && (
          <div className="border-t border-[#FBDDE5] bg-white p-5 space-y-4">
            {/* کد تخفیف */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (codeInput) applyDiscount(codeInput);
              }}
              className="flex gap-2"
            >
              <div className="flex flex-1 items-center gap-2 rounded-xl bg-[#FFF1F3] px-3 py-2 border border-[#FBDDE5]">
                <Tag className="h-4 w-4 text-[#EF7FA3]" />
                <input
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="کد تخفیف (مثلاً NARMI10)"
                  className="w-full bg-transparent text-xs text-[#5A4A50] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-[#FBDDE5] px-4 py-2 text-xs font-bold text-[#7A3550] hover:bg-[#EF7FA3] hover:text-white transition-colors cursor-pointer"
              >
                ثبت
              </button>
            </form>

            {/* خلاصه مبلغ */}
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#5A4A50]">
                <span>جمع کل کالاها:</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#5A4A50]">
                <span>هزینه ارسال:</span>
                <span>
                  {shippingCost === 0 ? "رایگان" : formatPrice(shippingCost)}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between font-semibold text-[#2E8B57]">
                  <span>تخفیف اعمال‌شده:</span>
                  <span>{formatPrice(discountAmount)} -</span>
                </div>
              )}
              <div className="flex justify-between border-t border-[#FBDDE5] pt-2 text-sm font-bold text-[#7A3550]">
                <span>مبلغ قابل پرداخت:</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              onClick={closeCart}
              className="block w-full rounded-xl bg-[#EF7FA3] py-3.5 text-center text-sm font-bold text-white shadow-narmi hover:bg-[#D9648A] transition-colors"
            >
              تکمیل سفارش و پرداخت
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}