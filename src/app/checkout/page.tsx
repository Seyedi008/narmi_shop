"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { MapPin, Plus, CheckCircle2, ShoppingBag, Lock, Tag, X } from "lucide-react";
import Header from "@/components/layout/Header";
import { Footer } from "@/components/layout/TrustBarAndFooter";
import { IRAN_PROVINCES, IRAN_PROVINCES_AND_CITIES } from "@/data/iranCities";
import { useCart } from "@/context/CartContext";
import {
  formatPrice,
  isValidIranPhone,
  isValidPostalCode,
  normalizeDigits,
  toPersianDigits,
} from "@/lib/utils";

interface AddressItem {
  id: string;
  title: string;
  receiverName: string;
  phone: string;
  province: string;
  city: string;
  postalCode: string;
  fullAddress: string;
  isDefault: boolean;
}

interface CheckoutUser {
  id: string;
  fullName: string;
  username: string;
  phone: string;
}

export default function CheckoutPage() {
  const {
    items,
    subtotal,
    discountCode,
    discountAmount,
    storeSettings,
    applyDiscountCode,
    clearDiscountCode,
    clearCart,
    showToast,
  } = useCart();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [user, setUser] = useState<CheckoutUser | null>(null);
  const [addresses, setAddresses] = useState<AddressItem[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);

  const [discountInput, setDiscountInput] = useState(discountCode);

  // فرم آدرس جدید
  const [addrTitle, setAddrTitle] = useState("خانه");
  const [addrReceiver, setAddrReceiver] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrProvince, setAddrProvince] = useState("تهران");
  const [addrCity, setAddrCity] = useState("تهران");
  const [addrPostal, setAddrPostal] = useState("");
  const [addrFull, setAddrFull] = useState("");
  const [shippingMethod, setShippingMethod] = useState<
    "post" | "tipax" | "courier"
  >("post");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderDone, setOrderDone] = useState<string | null>(null);

  useEffect(() => {
    setDiscountInput(discountCode);
  }, [discountCode]);

  useEffect(() => {
    fetch("/api/auth")
      .then((res) => res.json())
      .then(async (data) => {
        if (data?.user) {
          setUser(data.user);
          setAddrReceiver(data.user.fullName);
          setAddrPhone(data.user.phone);

          const addrRes = await fetch("/api/addresses");
          if (addrRes.ok) {
            const list: AddressItem[] = await addrRes.json();
            setAddresses(list);
            const def = list.find((a) => a.isDefault) || list[0];
            if (def) setSelectedAddressId(def.id);
            else setShowNewAddressForm(true);
          }
        }
      })
      .finally(() => setCheckingAuth(false));
  }, []);

  const selectedAddr = addresses.find((a) => a.id === selectedAddressId);
  const isTehranSelected = selectedAddr?.province === "تهران";
  const effectiveShippingMethod =
    shippingMethod === "courier" && !isTehranSelected ? "post" : shippingMethod;

  const shippingCost =
    effectiveShippingMethod === "courier"
      ? Math.round(storeSettings.shippingCost * 1.8)
      : subtotal >= storeSettings.freeShippingThreshold
      ? 0
      : effectiveShippingMethod === "tipax"
      ? Math.round(storeSettings.shippingCost * 1.5)
      : storeSettings.shippingCost;

  const total = Math.max(0, subtotal - discountAmount + shippingCost);

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !addrReceiver.trim() ||
      !addrPhone.trim() ||
      !addrProvince.trim() ||
      !addrCity.trim() ||
      !addrPostal.trim() ||
      !addrFull.trim()
    ) {
      showToast("لطفاً تمام فیلدهای آدرس از جمله کد پستی را تکمیل کنید");
      return;
    }

    const cleanPhone = normalizeDigits(addrPhone.trim());
    if (!isValidIranPhone(cleanPhone)) {
      showToast("شماره تماس باید ۱۱ رقم و با 09 شروع شود");
      return;
    }

    const cleanPostal = normalizeDigits(addrPostal.trim());
    if (!isValidPostalCode(cleanPostal)) {
      showToast("کد پستی الزامی است و باید دقیقاً ۱۰ رقم باشد");
      return;
    }

    const res = await fetch("/api/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: addrTitle || "آدرس جدید",
        receiverName: addrReceiver.trim(),
        phone: cleanPhone,
        province: addrProvince.trim(),
        city: addrCity.trim(),
        postalCode: cleanPostal,
        fullAddress: addrFull.trim(),
        isDefault: addresses.length === 0,
      }),
    });
    const created = await res.json();
    if (res.ok) {
      setAddresses((prev) => [created, ...prev]);
      setSelectedAddressId(created.id);
      setShowNewAddressForm(false);
      setAddrFull("");
      setAddrPostal("");
      showToast("آدرس جدید اضافه و انتخاب شد 📍");
    } else {
      showToast(created.error || "خطا در ثبت آدرس");
    }
  };

  const handleSubmitOrder = async () => {
    const selectedAddr = addresses.find((a) => a.id === selectedAddressId);
    if (!selectedAddr) {
      showToast("لطفاً یک آدرس را انتخاب کنید یا آدرس جدید اضافه کنید");
      return;
    }
    if (!selectedAddr.postalCode || !isValidPostalCode(selectedAddr.postalCode)) {
      showToast("آدرس انتخاب‌شده فاقد کد پستی ۱۰ رقمی معتبر است؛ لطفاً آدرس جدید ثبت کنید");
      setShowNewAddressForm(true);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: selectedAddr.receiverName,
          phone: selectedAddr.phone,
          province: selectedAddr.province,
          city: selectedAddr.city,
          address: selectedAddr.fullAddress,
          postalCode: selectedAddr.postalCode,
          items: items.map((it) => ({
            variantId: it.variantId,
            quantity: it.quantity,
            unitPrice: it.price,
          })),
          discountCode,
          shippingMethod: effectiveShippingMethod,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        clearCart();
        setOrderDone(data.orderNumber || "ثبت شد");
        showToast("سفارش شما با موفقیت ثبت شد 💕");
      } else {
        showToast(data.error || "خطا در ثبت سفارش");
      }
    } catch {
      showToast("خطا در ارتباط با سرور");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center p-16 text-sm text-[#75646B]">
          در حال بررسی حساب کاربری...
        </main>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-md rounded-[24px] bg-[#FFF9F9] p-8 text-center shadow-narmi border border-[#FBDDE5] space-y-4">
            <Lock className="mx-auto h-10 w-10 text-[#EF7FA3]" />
            <h1 className="text-lg font-bold text-[#7A3550]">
              برای تکمیل خرید وارد حساب شوید
            </h1>
            <p className="text-xs text-[#75646B]">
              جهت انتخاب آدرس ارسال و پیگیری سفارش، ابتدا وارد حساب کاربری خود
              شوید.
            </p>
            <Link
              href="/account?tab=login"
              className="inline-block rounded-xl bg-[#EF7FA3] px-6 py-3 text-xs font-bold text-white"
            >
              ورود / ثبت‌نام
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (orderDone) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-md rounded-[24px] bg-[#FFF9F9] p-8 text-center shadow-narmi border border-[#FBDDE5] space-y-4">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#2E8B57]" />
            <h1 className="text-xl font-bold text-[#7A3550]">
              سفارش شما ثبت شد 🌸
            </h1>
            <p className="text-xs text-[#5A4A50]">
              کد پیگیری سفارش: <strong>{orderDone}</strong>
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <Link
                href="/account?section=orders"
                className="rounded-xl bg-[#EF7FA3] px-5 py-2.5 text-xs font-bold text-white"
              >
                مشاهده سفارش
              </Link>
              <Link
                href="/"
                className="rounded-xl bg-[#FBDDE5] px-5 py-2.5 text-xs font-bold text-[#7A3550]"
              >
                صفحه اصلی
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto w-[94%] max-w-5xl py-10">
        <h1 className="text-2xl font-bold text-[#7A3550] mb-6">
          تکمیل سفارش و انتخاب آدرس ارسال
        </h1>

        {items.length === 0 ? (
          <div className="rounded-[24px] bg-[#FFF9F9] p-10 text-center border border-[#FBDDE5] space-y-3">
            <ShoppingBag className="mx-auto h-10 w-10 text-[#EF7FA3]" />
            <p className="text-sm text-[#75646B]">سبد خرید شما خالی است.</p>
            <Link
              href="/products"
              className="inline-block rounded-xl bg-[#EF7FA3] px-5 py-2.5 text-xs font-bold text-white"
            >
              مشاهده محصولات
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* انتخاب آدرس */}
            <div className="lg:col-span-7 space-y-4">
              <div className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#7A3550] flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-[#EF7FA3]" />
                    <span>آدرس‌های ثبت‌شده شما</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowNewAddressForm((p) => !p)}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#FBDDE5] px-3 py-1.5 text-xs font-bold text-[#7A3550] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>آدرس جدید</span>
                  </button>
                </div>

                {addresses.map((addr) => {
                  const isSelected = addr.id === selectedAddressId;
                  return (
                    <label
                      key={addr.id}
                      className={`block rounded-2xl p-4 border-2 cursor-pointer transition-all text-xs space-y-1 ${
                        isSelected
                          ? "border-[#EF7FA3] bg-[#FFF1F3]"
                          : "border-[#FBDDE5] bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-2 font-bold text-[#7A3550]">
                        <input
                          type="radio"
                          checked={isSelected}
                          onChange={() => setSelectedAddressId(addr.id)}
                          className="accent-[#EF7FA3]"
                        />
                        <span>{addr.title}</span>
                      </div>
                      <p className="text-[#5A4A50] pr-6">
                        {addr.province}، {addr.city} — {addr.fullAddress}
                      </p>
                      <p className="text-[#75646B] pr-6">
                        تحویل‌گیرنده: {addr.receiverName} |{" "}
                        {toPersianDigits(addr.phone)}
                        {addr.postalCode
                          ? ` | کد پستی: ${toPersianDigits(addr.postalCode)}`
                          : " | بدون کد پستی"}
                      </p>
                    </label>
                  );
                })}

                {showNewAddressForm && (
                  <form
                    onSubmit={handleAddAddress}
                    className="rounded-2xl bg-[#FFF1F3] p-4 border border-[#FBDDE5] space-y-3 mt-3"
                  >
                    <p className="text-xs font-bold text-[#7A3550]">
                      ثبت آدرس جدید:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={addrTitle}
                        onChange={(e) => setAddrTitle(e.target.value)}
                        placeholder="عنوان (خانه / محل کار) *"
                        className="rounded-xl bg-white px-3 py-2 text-xs border border-[#FBDDE5]"
                      />
                      <input
                        type="text"
                        value={addrReceiver}
                        onChange={(e) => setAddrReceiver(e.target.value)}
                        placeholder="نام تحویل‌گیرنده *"
                        className="rounded-xl bg-white px-3 py-2 text-xs border border-[#FBDDE5]"
                      />
                      <input
                        type="tel"
                        dir="ltr"
                        value={addrPhone}
                        onChange={(e) => setAddrPhone(e.target.value)}
                        placeholder="شماره تماس (09...) *"
                        className="rounded-xl bg-white px-3 py-2 text-xs border border-[#FBDDE5] text-left"
                      />
                      <input
                        type="text"
                        dir="ltr"
                        required
                        maxLength={10}
                        value={addrPostal}
                        onChange={(e) => setAddrPostal(e.target.value)}
                        placeholder="کد پستی ۱۰ رقمی (الزامی) *"
                        className="rounded-xl bg-white px-3 py-2 text-xs border border-[#FBDDE5] text-left"
                      />
                      <select
                        value={addrProvince}
                        onChange={(e) => {
                          const prov = e.target.value;
                          setAddrProvince(prov);
                          const cities = IRAN_PROVINCES_AND_CITIES[prov] || [];
                          setAddrCity(cities[0] || "");
                        }}
                        className="rounded-xl bg-white px-3 py-2 text-xs border border-[#FBDDE5]"
                      >
                        {IRAN_PROVINCES.map((prov) => (
                          <option key={prov} value={prov}>
                            استان {prov}
                          </option>
                        ))}
                      </select>
                      <select
                        value={addrCity}
                        onChange={(e) => setAddrCity(e.target.value)}
                        className="rounded-xl bg-white px-3 py-2 text-xs border border-[#FBDDE5]"
                      >
                        {(IRAN_PROVINCES_AND_CITIES[addrProvince] || []).map(
                          (city) => (
                            <option key={city} value={city}>
                              {city}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                    <textarea
                      rows={2}
                      value={addrFull}
                      onChange={(e) => setAddrFull(e.target.value)}
                      placeholder="آدرس دقیق پستی... *"
                      className="w-full rounded-xl bg-white px-3 py-2 text-xs border border-[#FBDDE5]"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-[#7A3550] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                    >
                      ذخیره و انتخاب این آدرس
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* خلاصه فاکتور */}
            <aside className="lg:col-span-5">
              <div className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-4">
                <h2 className="text-base font-bold text-[#7A3550]">
                  خلاصه سفارش
                </h2>
                <div className="space-y-2 text-xs border-b border-[#FBDDE5] pb-3">
                  {items.map((it) => (
                    <div
                      key={it.variantId}
                      className="flex justify-between text-[#5A4A50] gap-2"
                    >
                      <span>
                        {it.title} — {it.colorName} ({it.size}) ×{" "}
                        {toPersianDigits(it.quantity)}
                      </span>
                      <span className="font-bold shrink-0">
                        {formatPrice(it.price * it.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 pt-1">
                  <p className="text-xs font-bold text-[#7A3550]">
                    انتخاب روش ارسال:
                  </p>
                  <div className="space-y-1.5 text-xs">
                    <label className="flex items-center justify-between rounded-xl bg-[#FFF1F3] px-3 py-2.5 border border-[#FBDDE5] cursor-pointer">
                      <span className="flex items-center gap-2 font-semibold text-[#5A4A50]">
                        <input
                          type="radio"
                          checked={effectiveShippingMethod === "post"}
                          onChange={() => setShippingMethod("post")}
                          className="accent-[#EF7FA3]"
                        />
                        پست پیشتاز (۲ تا ۵ روز کاری)
                      </span>
                      <span className="font-bold text-[#7A3550]">
                        {subtotal >= storeSettings.freeShippingThreshold
                          ? "رایگان 🎉"
                          : formatPrice(storeSettings.shippingCost)}
                      </span>
                    </label>

                    <label className="flex items-center justify-between rounded-xl bg-[#FFF1F3] px-3 py-2.5 border border-[#FBDDE5] cursor-pointer">
                      <span className="flex items-center gap-2 font-semibold text-[#5A4A50]">
                        <input
                          type="radio"
                          checked={effectiveShippingMethod === "tipax"}
                          onChange={() => setShippingMethod("tipax")}
                          className="accent-[#EF7FA3]"
                        />
                        تیپاکس (ارسال سریع‌تر)
                      </span>
                      <span className="font-bold text-[#7A3550]">
                        {subtotal >= storeSettings.freeShippingThreshold
                          ? "رایگان 🎉"
                          : formatPrice(
                              Math.round(storeSettings.shippingCost * 1.5)
                            )}
                      </span>
                    </label>

                    {isTehranSelected && (
                      <label className="flex items-center justify-between rounded-xl bg-[#FFF1F3] px-3 py-2.5 border border-[#FBDDE5] cursor-pointer">
                        <span className="flex items-center gap-2 font-semibold text-[#5A4A50]">
                          <input
                            type="radio"
                            checked={effectiveShippingMethod === "courier"}
                            onChange={() => setShippingMethod("courier")}
                            className="accent-[#EF7FA3]"
                          />
                          پیک موتوری ویژه استان تهران
                        </span>
                        <span className="font-bold text-[#7A3550]">
                          {formatPrice(
                            Math.round(storeSettings.shippingCost * 1.8)
                          )}
                        </span>
                      </label>
                    )}
                  </div>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await applyDiscountCode(discountInput);
                  }}
                  className="flex gap-2"
                >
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

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span>جمع سبد خرید:</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-[#2E8B57] font-semibold">
                      <span>تخفیف ({discountCode}):</span>
                      <span>- {formatPrice(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>هزینه ارسال:</span>
                    <span>
                      {shippingCost === 0
                        ? "رایگان 🎉"
                        : formatPrice(shippingCost)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-[#7A3550] pt-2 border-t border-[#FBDDE5]">
                    <span>مبلغ قابل پرداخت:</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSubmitOrder}
                  disabled={isSubmitting || !selectedAddressId}
                  className="w-full rounded-xl bg-[#EF7FA3] py-3.5 text-sm font-bold text-white shadow-narmi hover:bg-[#D9648A] disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? "در حال ثبت سفارش..." : "ثبت نهایی سفارش"}
                </button>
              </div>
            </aside>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
