"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  CreditCard,
  Truck,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Tag,
} from "lucide-react";
import Header from "@/components/layout/Header";
import { Footer } from "@/components/layout/TrustBarAndFooter";
import { useCart } from "@/context/CartContext";
import { formatPrice, toPersianDigits } from "@/lib/utils";

const PROVINCES: Record<string, string[]> = {
  تهران: ["تهران", "شهریار", "اسلامشهر", "قدس", "ری"],
  البرز: ["کرج", "فردیس", "ساوجبلاغ"],
  اصفهان: ["اصفهان", "کاشان", "خمینی‌شهر"],
  فارس: ["شیراز", "مرودشت", "جهرم"],
  "خراسان رضوی": ["مشهد", "نیشابور", "سبزوار"],
  مازندران: ["ساری", "بابل", "آمل", "قائم‌شهر"],
};

export default function CheckoutPage() {
  const {
    items,
    subtotal,
    shippingCost,
    discountAmount,
    total,
    applyDiscount,
    clearCart,
    showToast,
  } = useCart();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [province, setProvince] = useState("تهران");
  const [city, setCity] = useState("تهران");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [codeInput, setCodeInput] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [gatewayStep, setGatewayStep] = useState<
    "form" | "sandbox_bank" | "success" | "failed"
  >("form");
  const [orderNumber, setOrderNumber] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (fullName.trim().length < 3) {
      newErrors.fullName = "لطفاً نام و نام خانوادگی خود را کامل بنویسید";
    }
    if (!/^09\d{9}$/.test(phone.trim())) {
      newErrors.phone =
        "ظاهراً شماره موبایل کامل نیست (باید ۱۱ رقم و با ۰۹ شروع شود)";
    }
    if (address.trim().length < 10) {
      newErrors.address = "لطفاً آدرس دقیق پستی را برای ارسال بسته بنویسید";
    }
    if (postalCode.trim() !== "" && !/^\d{10}$/.test(postalCode.trim())) {
      newErrors.postalCode = "کد پستی باید دقیقاً ۱۰ رقم بدون خط تیره باشد";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleProceedToGateway = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    if (!validateForm()) return;
    setGatewayStep("sandbox_bank");
  };

  const handleMockPaymentResult = async (isSuccess: boolean) => {
    if (!isSuccess) {
      setGatewayStep("failed");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: fullName.trim(),
          phone: phone.trim(),
          province,
          city,
          address: address.trim(),
          postalCode: postalCode.trim(),
          subtotal,
          shippingCost,
          discount: discountAmount,
          total,
          items: items.map((item) => ({
            variantId: item.variantId,
            quantity: item.quantity,
            unitPrice: item.variant.price,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "خطا در ثبت سفارش");
      }

      setOrderNumber(data.orderNumber);
      localStorage.setItem("narmi_user_phone", phone.trim());
      clearCart();
      setGatewayStep("success");
    } catch (err: any) {
      showToast(err.message || "خطایی در ارتباط با سرور رخ داد");
      setGatewayStep("failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 mx-auto w-[94%] max-w-[1440px] pt-8">
        {/* مرحله شبیه‌سازی درگاه بانکی (Sandbox) */}
        {gatewayStep === "sandbox_bank" && (
          <div className="mx-auto max-w-md rounded-[24px] bg-[#FFF9F9] p-8 text-center shadow-narmi border border-[#FBDDE5] space-y-5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FBDDE5] text-[#7A3550]">
              <CreditCard className="h-8 w-8" />
            </div>
            <h1 className="text-xl font-bold text-[#7A3550]">
              درگاه پرداخت آزمایشی نرمی‌شاپ
            </h1>
            <p className="text-sm text-[#5A4A50] leading-6">
              این صفحه برای تست جریان پرداخت و ثبت در دیتابیس طراحی شده است. مبلغ
              قابل پرداخت:{" "}
              <strong className="text-[#7A3550]">{formatPrice(total)}</strong>
            </p>
            <div className="grid grid-cols-1 gap-3 pt-2">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleMockPaymentResult(true)}
                className="w-full rounded-xl bg-[#2E8B57] py-3.5 text-sm font-bold text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting
                  ? "در حال ثبت سفارش در دیتابیس..."
                  : "شبیه‌سازی پرداخت موفق ✅"}
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleMockPaymentResult(false)}
                className="w-full rounded-xl bg-rose-500 py-3.5 text-sm font-bold text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                شبیه‌سازی پرداخت ناموفق / انصراف ❌
              </button>
            </div>
          </div>
        )}

        {/* صفحه موفقیت پرداخت */}
        {gatewayStep === "success" && (
          <div className="mx-auto max-w-lg rounded-[24px] bg-[#FFF9F9] p-8 text-center shadow-narmi border border-[#FBDDE5] space-y-5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E3F4E8] text-[#2E8B57]">
              <CheckCircle2 className="h-10 w-10" />
            </div>
            <h1 className="text-2xl font-bold text-[#7A3550]">
              سفارش شما با عشق ثبت شد 💕
            </h1>
            <p className="text-sm text-[#5A4A50] leading-7">
              ممنون از خرید شما {fullName} عزیز! سفارش شما در دیتابیس ثبت شد و
              موجودی انبار به‌روزرسانی گردید.
            </p>
            <div className="rounded-2xl bg-[#FFF1F3] p-4 text-sm border border-[#FBDDE5]">
              <span>شماره پیگیری سفارش: </span>
              <strong className="text-[#7A3550] font-mono text-base">
                {orderNumber}
              </strong>
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href="/account"
                className="rounded-xl bg-[#EF7FA3] px-6 py-3 text-sm font-bold text-white hover:bg-[#D9648A]"
              >
                پیگیری سفارش در حساب کاربری
              </Link>
              <Link
                href="/"
                className="rounded-xl bg-[#FBDDE5] px-6 py-3 text-sm font-bold text-[#7A3550]"
              >
                بازگشت به خانه
              </Link>
            </div>
          </div>
        )}

        {/* صفحه خطای پرداخت */}
        {gatewayStep === "failed" && (
          <div className="mx-auto max-w-lg rounded-[24px] bg-[#FFF9F9] p-8 text-center shadow-narmi border border-[#FBDDE5] space-y-5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 text-rose-600">
              <XCircle className="h-10 w-10" />
            </div>
            <h1 className="text-xl font-bold text-[#7A3550]">
              پرداخت تکمیل نشد
            </h1>
            <p className="text-sm text-[#5A4A50] leading-7">
              نگران نباشید! کالاهای سبد خرید شما همچنان محفوظ هستند.
            </p>
            <button
              type="button"
              onClick={() => setGatewayStep("form")}
              className="rounded-xl bg-[#EF7FA3] px-6 py-3 text-sm font-bold text-white hover:bg-[#D9648A] cursor-pointer"
            >
              تلاش دوباره برای پرداخت
            </button>
          </div>
        )}

        {/* فرم اصلی تسویه حساب دو ستونه */}
        {gatewayStep === "form" && (
          <>
            {items.length === 0 ? (
              <div className="rounded-[24px] bg-[#FFF9F9] p-12 text-center shadow-narmi border border-[#FBDDE5]">
                <p className="text-lg font-bold text-[#7A3550]">
                  سبد خرید شما خالی است
                </p>
                <Link
                  href="/products"
                  className="mt-4 inline-block rounded-xl bg-[#EF7FA3] px-6 py-3 text-sm font-bold text-white"
                >
                  مشاهده محصولات نرمی‌شاپ
                </Link>
              </div>
            ) : (
              <form
                onSubmit={handleProceedToGateway}
                className="grid grid-cols-1 gap-8 lg:grid-cols-12"
              >
                {/* ستون راست (۷ ستون): اطلاعات ارسال و پرداخت */}
                <div className="lg:col-span-7 space-y-6">
                  <div className="rounded-[24px] bg-[#FFF9F9] p-6 sm:p-8 shadow-narmi border border-[#FBDDE5] space-y-5">
                    <h1 className="text-xl font-bold text-[#7A3550] flex items-center gap-2">
                      <Truck className="h-5 w-5 text-[#EF7FA3]" />
                      <span>۱. اطلاعات و آدرس تحویل گیرنده</span>
                    </h1>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-bold text-[#7A3550] mb-1.5">
                          نام و نام خانوادگی *
                        </label>
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="مثلاً: سارا احمدی"
                          className="w-full rounded-xl bg-[#FFF1F3] px-4 py-3 text-sm border border-[#FBDDE5] focus:border-[#EF7FA3] focus:outline-none"
                        />
                        {errors.fullName && (
                          <p className="mt-1 text-xs text-rose-600">
                            {errors.fullName}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#7A3550] mb-1.5">
                          شماره موبایل *
                        </label>
                        <input
                          type="tel"
                          dir="ltr"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="09123456789"
                          className="w-full rounded-xl bg-[#FFF1F3] px-4 py-3 text-sm text-right border border-[#FBDDE5] focus:border-[#EF7FA3] focus:outline-none"
                        />
                        {errors.phone && (
                          <p className="mt-1 text-xs text-rose-600">
                            {errors.phone}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-bold text-[#7A3550] mb-1.5">
                          استان *
                        </label>
                        <select
                          value={province}
                          onChange={(e) => {
                            const nextProv = e.target.value;
                            setProvince(nextProv);
                            setCity(PROVINCES[nextProv]?.[0] || "");
                          }}
                          className="w-full rounded-xl bg-[#FFF1F3] px-4 py-3 text-sm border border-[#FBDDE5] focus:border-[#EF7FA3] focus:outline-none"
                        >
                          {Object.keys(PROVINCES).map((prov) => (
                            <option key={prov} value={prov}>
                              {prov}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#7A3550] mb-1.5">
                          شهر *
                        </label>
                        <select
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full rounded-xl bg-[#FFF1F3] px-4 py-3 text-sm border border-[#FBDDE5] focus:border-[#EF7FA3] focus:outline-none"
                        >
                          {(PROVINCES[province] || []).map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#7A3550] mb-1.5">
                        آدرس دقیق پستی *
                      </label>
                      <textarea
                        rows={3}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="خیابان، کوچه، پلاک، واحد..."
                        className="w-full rounded-xl bg-[#FFF1F3] px-4 py-3 text-sm border border-[#FBDDE5] focus:border-[#EF7FA3] focus:outline-none"
                      />
                      {errors.address && (
                        <p className="mt-1 text-xs text-rose-600">
                          {errors.address}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#7A3550] mb-1.5">
                        کد پستی ۱۰ رقمی (اختیاری)
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        maxLength={10}
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        placeholder="1234567890"
                        className="w-full sm:w-64 rounded-xl bg-[#FFF1F3] px-4 py-3 text-sm text-right border border-[#FBDDE5] focus:border-[#EF7FA3] focus:outline-none"
                      />
                      {errors.postalCode && (
                        <p className="mt-1 text-xs text-rose-600">
                          {errors.postalCode}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* روش پرداخت */}
                  <div className="rounded-[24px] bg-[#FFF9F9] p-6 sm:p-8 shadow-narmi border border-[#FBDDE5] space-y-4">
                    <h2 className="text-xl font-bold text-[#7A3550] flex items-center gap-2">
                      <ShieldCheck className="h-5 w-5 text-[#EF7FA3]" />
                      <span>۲. روش پرداخت</span>
                    </h2>
                    <div className="flex items-center justify-between rounded-2xl border-2 border-[#EF7FA3] bg-[#FFF1F3] p-4">
                      <div>
                        <p className="text-sm font-bold text-[#7A3550]">
                          پرداخت آنلاین اینترنتی (کلیه کارت‌های عضو شتاب)
                        </p>
                        <p className="text-xs text-[#75646B] mt-0.5">
                          تایید آنی سفارش و شروع پردازش ارسال
                        </p>
                      </div>
                      <span className="h-5 w-5 rounded-full border-4 border-[#EF7FA3] bg-white" />
                    </div>
                  </div>
                </div>

                {/* ستون چپ (۵ ستون): خلاصه سبد و صورت‌حساب */}
                <div className="lg:col-span-5">
                  <div className="sticky top-24 rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-5">
                    <h2 className="text-lg font-bold text-[#7A3550]">
                      خلاصه سفارش شما
                    </h2>

                    <div className="divide-y divide-[#FBDDE5] max-h-64 overflow-y-auto pr-1">
                      {items.map((item) => (
                        <div
                          key={item.variantId}
                          className="py-3 flex items-center justify-between gap-3 text-xs"
                        >
                          <div>
                            <p className="font-bold text-[#5A4A50]">
                              {item.product.title}
                            </p>
                            <p className="text-[#75646B] mt-0.5">
                              {item.variant.colorName} | سایز{" "}
                              {item.variant.size} ×{" "}
                              {toPersianDigits(item.quantity)}
                            </p>
                          </div>
                          <span className="font-bold text-[#7A3550] shrink-0">
                            {formatPrice(item.variant.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* کد تخفیف */}
                    <div className="flex gap-2 pt-2">
                      <div className="flex flex-1 items-center gap-2 rounded-xl bg-[#FFF1F3] px-3 py-2 border border-[#FBDDE5]">
                        <Tag className="h-4 w-4 text-[#EF7FA3]" />
                        <input
                          type="text"
                          value={codeInput}
                          onChange={(e) => setCodeInput(e.target.value)}
                          placeholder="کد تخفیف (NARMI10)"
                          className="w-full bg-transparent text-xs focus:outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => codeInput && applyDiscount(codeInput)}
                        className="rounded-xl bg-[#FBDDE5] px-4 py-2 text-xs font-bold text-[#7A3550] hover:bg-[#EF7FA3] hover:text-white cursor-pointer"
                      >
                        اعمال کد
                      </button>
                    </div>

                    {/* جزئیات مالی */}
                    <div className="space-y-2 border-t border-[#FBDDE5] pt-4 text-sm">
                      <div className="flex justify-between text-[#5A4A50]">
                        <span>جمع اقلام:</span>
                        <span>{formatPrice(subtotal)}</span>
                      </div>
                      <div className="flex justify-between text-[#5A4A50]">
                        <span>هزینه ارسال:</span>
                        <span>
                          {shippingCost === 0
                            ? "رایگان"
                            : formatPrice(shippingCost)}
                        </span>
                      </div>
                      {discountAmount > 0 && (
                        <div className="flex justify-between font-semibold text-[#2E8B57]">
                          <span>تخفیف:</span>
                          <span>{formatPrice(discountAmount)} -</span>
                        </div>
                      )}
                      <div className="flex justify-between border-t border-[#FBDDE5] pt-3 text-base font-bold text-[#7A3550]">
                        <span>مبلغ قابل پرداخت:</span>
                        <span>{formatPrice(total)}</span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#EF7FA3] py-4 text-sm font-bold text-white shadow-narmi hover:bg-[#D9648A] transition-colors cursor-pointer"
                    >
                      <span>تایید و پرداخت نهایی</span>
                      <ArrowRight className="h-4 w-4 rotate-180" />
                    </button>
                  </div>
                </div>
              </form>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}