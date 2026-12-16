"use client";

import React, { useState, useEffect } from "react";
import {
  Package,
  Heart,
  MapPin,
  LogOut,
  Check,
  Truck,
  PhoneCall,
  RefreshCw,
} from "lucide-react";
import Header from "@/components/layout/Header";
import { Footer } from "@/components/layout/TrustBarAndFooter";
import ProductCard from "@/components/product/ProductCard";
import { PRODUCTS } from "@/data/mockData";
import { useCart } from "@/context/CartContext";
import { formatPrice, toPersianDigits } from "@/lib/utils";

export default function AccountPage() {
  const { wishlist, addToCart, showToast } = useCart();

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [phoneInput, setPhoneInput] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [activeTab, setActiveTab] = useState<"orders" | "wishlist" | "address">(
    "orders"
  );
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);

  const fetchUserOrders = async (userPhone: string) => {
    setIsLoadingOrders(true);
    try {
      const res = await fetch(`/api/orders?phone=${encodeURIComponent(userPhone)}`);
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch {
      // ignore
    } finally {
      setIsLoadingOrders(false);
    }
  };

  useEffect(() => {
    const savedPhone = localStorage.getItem("narmi_user_phone");
    if (savedPhone) {
      setPhoneInput(savedPhone);
      setIsLoggedIn(true);
      fetchUserOrders(savedPhone);
    }
  }, []);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^09\d{9}$/.test(phoneInput.trim())) {
      showToast("لطفاً شماره موبایل ۱۱ رقمی معتبر وارد کنید");
      return;
    }
    setOtpSent(true);
    showToast("کد تایید آزمایشی ۱۲۳۴ ارسال شد 💬");
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.trim() === "1234" || otpCode.trim().length === 4) {
      localStorage.setItem("narmi_user_phone", phoneInput.trim());
      setIsLoggedIn(true);
      fetchUserOrders(phoneInput.trim());
      showToast("خوش آمدید به نرمی‌شاپ 💕");
    } else {
      showToast("کد وارد شده صحیح نیست (کد آزمایشی: ۱۲۳۴)");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("narmi_user_phone");
    setIsLoggedIn(false);
    setOtpSent(false);
    setOtpCode("");
    setOrders([]);
  };

  const wishlistedProducts = PRODUCTS.filter((p) => wishlist.includes(p.id));

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 mx-auto w-[94%] max-w-[1440px] pt-8">
        {!isLoggedIn ? (
          <div className="mx-auto max-w-md rounded-[24px] bg-[#FFF9F9] p-8 shadow-narmi border border-[#FBDDE5] space-y-5">
            <div className="text-center space-y-2">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FBDDE5] text-[#7A3550]">
                <PhoneCall className="h-7 w-7" />
              </div>
              <h1 className="text-xl font-bold text-[#7A3550]">
                ورود یا ثبت‌نام در نرمی‌شاپ
              </h1>
              <p className="text-xs text-[#75646B]">
                بدون نیاز به رمز عبور؛ تنها با شماره موبایل و کد پیامکی وارد شوید
              </p>
            </div>

            {!otpSent ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#7A3550] mb-1.5">
                    شماره موبایل
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="09123456789"
                    className="w-full rounded-xl bg-[#FFF1F3] px-4 py-3 text-sm text-right border border-[#FBDDE5] focus:border-[#EF7FA3] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#EF7FA3] py-3.5 text-sm font-bold text-white shadow-narmi hover:bg-[#D9648A] cursor-pointer"
                >
                  ارسال کد تایید
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#7A3550] mb-1.5">
                    کد ۴ رقمی ارسال شده به {toPersianDigits(phoneInput)} (کد تست:
                    ۱۲۳۴)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    maxLength={4}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="1234"
                    className="w-full rounded-xl bg-[#FFF1F3] px-4 py-3 text-center text-lg font-bold tracking-widest border border-[#FBDDE5] focus:border-[#EF7FA3] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#EF7FA3] py-3.5 text-sm font-bold text-white shadow-narmi hover:bg-[#D9648A] cursor-pointer"
                >
                  ورود به حساب کاربری
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* منوی کناری */}
            <aside className="lg:col-span-3">
              <div className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-5">
                <div className="flex items-center gap-3 border-b border-[#FBDDE5] pb-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FBDDE5] text-lg font-bold text-[#7A3550]">
                    س
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#7A3550]">
                      کاربر نرمی‌شاپ
                    </p>
                    <p className="text-xs text-[#75646B]">
                      {toPersianDigits(phoneInput)}
                    </p>
                  </div>
                </div>

                <nav className="space-y-1.5 text-sm font-semibold">
                  <button
                    type="button"
                    onClick={() => setActiveTab("orders")}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 cursor-pointer ${
                      activeTab === "orders"
                        ? "bg-[#FBDDE5] text-[#7A3550]"
                        : "text-[#5A4A50] hover:bg-[#FFF1F3]"
                    }`}
                  >
                    <Package className="h-4 w-4 text-[#EF7FA3]" />
                    <span>سفارش‌های من ({toPersianDigits(orders.length)})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("wishlist")}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 cursor-pointer ${
                      activeTab === "wishlist"
                        ? "bg-[#FBDDE5] text-[#7A3550]"
                        : "text-[#5A4A50] hover:bg-[#FFF1F3]"
                    }`}
                  >
                    <Heart className="h-4 w-4 text-[#EF7FA3]" />
                    <span>علاقه‌مندی‌ها ({toPersianDigits(wishlist.length)})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("address")}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 cursor-pointer ${
                      activeTab === "address"
                        ? "bg-[#FBDDE5] text-[#7A3550]"
                        : "text-[#5A4A50] hover:bg-[#FFF1F3]"
                    }`}
                  >
                    <MapPin className="h-4 w-4 text-[#EF7FA3]" />
                    <span>آدرس‌های ذخیره شده</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>خروج از حساب</span>
                  </button>
                </nav>
              </div>
            </aside>

            {/* محتوای اصلی */}
            <div className="lg:col-span-9 space-y-6">
              {activeTab === "orders" && (
                <>
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-[#7A3550]">
                      سفارش‌های ثبت شده شما
                    </h2>
                    <button
                      type="button"
                      onClick={() => fetchUserOrders(phoneInput)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF9F9] px-3 py-2 text-xs font-bold text-[#7A3550] border border-[#FBDDE5] hover:bg-[#FBDDE5] cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>به‌روزرسانی وضعیت</span>
                    </button>
                  </div>

                  {isLoadingOrders ? (
                    <div className="rounded-[24px] bg-[#FFF9F9] p-8 text-center text-sm text-[#75646B]">
                      در حال دریافت سفارش‌ها از دیتابیس...
                    </div>
                  ) : orders.length === 0 ? (
                    <div className="rounded-[24px] bg-[#FFF9F9] p-8 text-center text-sm text-[#75646B] border border-[#FBDDE5]">
                      هنوز سفارشی با شماره {toPersianDigits(phoneInput)} ثبت نشده
                      است.
                    </div>
                  ) : (
                    orders.map((order) => {
                      const stepIndex =
                        order.status === "registered"
                          ? 0
                          : order.status === "preparing"
                          ? 1
                          : order.status === "shipped"
                          ? 2
                          : order.status === "delivered"
                          ? 3
                          : -1;

                      return (
                        <div
                          key={order.id}
                          className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-6"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#FBDDE5] pb-4">
                            <div>
                              <h3 className="text-base font-bold text-[#7A3550]">
                                سفارش شماره {order.orderNumber}
                              </h3>
                              <p className="text-xs text-[#75646B] mt-0.5">
                                گیرنده: {order.customerName} ({order.city}) | کد
                                رهگیری پستی:{" "}
                                <strong className="text-[#7A3550]">
                                  {order.trackingCode || "در انتظار صدور"}
                                </strong>
                              </p>
                            </div>
                            <span className="rounded-full bg-[#E3F4E8] px-3.5 py-1 text-xs font-bold text-[#2E8B57]">
                              مبلغ: {formatPrice(order.total)}
                            </span>
                          </div>

                          {/* نوار پیشرفت ۴ مرحله‌ای */}
                          <div className="grid grid-cols-4 gap-2 text-center text-xs">
                            {[
                              "ثبت سفارش",
                              "در حال آماده سازی",
                              "تحویل به پست",
                              "تحویل شده",
                            ].map((label, idx) => {
                              const done = idx <= stepIndex;
                              return (
                                <div
                                  key={idx}
                                  className="flex flex-col items-center"
                                >
                                  <div
                                    className={`flex h-9 w-9 items-center justify-center rounded-full ${
                                      done
                                        ? "bg-[#EF7FA3] text-white"
                                        : "bg-[#FFF1F3] text-[#75646B] border border-[#FBDDE5]"
                                    }`}
                                  >
                                    {idx === 2 ? (
                                      <Truck className="h-4 w-4" />
                                    ) : (
                                      <Check className="h-4 w-4" />
                                    )}
                                  </div>
                                  <span
                                    className={`mt-2 font-semibold ${
                                      done ? "text-[#7A3550]" : "text-[#75646B]"
                                    }`}
                                  >
                                    {label}
                                  </span>
                                </div>
                              );
                            })}
                          </div>

                          {/* اقلام سفارش */}
                          <div className="space-y-2 pt-2">
                            {order.items?.map((it: any) => (
                              <div
                                key={it.id}
                                className="flex items-center justify-between rounded-2xl bg-[#FFF1F3] p-3 text-xs"
                              >
                                <span className="font-bold text-[#5A4A50]">
                                  {it.variant?.product?.title} (رنگ{" "}
                                  {it.variant?.colorName} - سایز{" "}
                                  {it.variant?.size})
                                </span>
                                <span className="text-[#7A3550] font-semibold">
                                  {toPersianDigits(it.quantity)} عدد
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })
                  )}
                </>
              )}

              {activeTab === "wishlist" && (
                <div className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5]">
                  <h2 className="text-lg font-bold text-[#7A3550] mb-5">
                    علاقه‌مندی‌های ذخیره شده
                  </h2>
                  {wishlistedProducts.length === 0 ? (
                    <p className="text-sm text-[#75646B]">
                      هنوز محصولی را به لیست علاقه‌مندی‌ها اضافه نکرده‌اید.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {wishlistedProducts.map((p) => (
                        <ProductCard
                          key={p.id}
                          product={p}
                          onAddToCart={addToCart}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "address" && (
                <div className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5]">
                  <h2 className="text-lg font-bold text-[#7A3550] mb-3">
                    آدرس‌های من
                  </h2>
                  <p className="text-sm text-[#5A4A50]">
                    آدرس‌های ثبت شده در سفارش‌های قبلی شما در دیتابیس نگهداری
                    می‌شوند.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}