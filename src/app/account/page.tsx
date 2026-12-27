"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  User,
  Lock,
  Phone,
  Eye,
  EyeOff,
  LogOut,
  ShoppingBag,
  Sparkles,
  CheckCircle2,
  MapPin,
  Heart,
  Trash2,
  Plus,
  Save,
  Package,
  X,
  ChevronLeft,
  Calendar,
  Truck,
} from "lucide-react";
import Header from "@/components/layout/Header";
import { Footer } from "@/components/layout/TrustBarAndFooter";
import { IRAN_PROVINCES, IRAN_PROVINCES_AND_CITIES } from "@/data/iranCities";
import { ProductItem } from "@/data/mockData";
import { useCart } from "@/context/CartContext";
import {
  formatPersianDate,
  formatPrice,
  isValidIranPhone,
  isValidPostalCode,
  normalizeDigits,
  toPersianDigits,
  validateUsername,
} from "@/lib/utils";

interface AuthUser {
  id: string;
  fullName: string;
  username: string;
  phone: string;
}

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

interface OrderItemDetail {
  id: string;
  quantity: number;
  unitPrice: number;
  variant?: {
    id: string;
    colorName: string;
    size: string;
    product?: {
      id: string;
      title: string;
      slug: string;
      images?: { url: string }[];
    };
  };
}

interface OrderDetail {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postalCode?: string | null;
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  status: string;
  trackingCode?: string | null;
  createdAt: string;
  items?: OrderItemDetail[];
}

const ORDER_STATUS_LABEL: Record<string, string> = {
  registered: "ثبت اولیه سفارش",
  preparing: "درحال بسته بندی",
  shipped: "تحویل به پست",
  delivered: "تحویل مشتری داده شد",
  cancelled: "لغو شده",
  returned: "مرجوع شده",
};

function AccountContent() {
  const searchParams = useSearchParams();
  const initialTab =
    searchParams.get("tab") === "register" ? "register" : "login";
  const sectionParam =
    searchParams.get("section") || searchParams.get("tab") || "";
  const initialDashTab =
    sectionParam === "orders" ||
    sectionParam === "addresses" ||
    sectionParam === "wishlist" ||
    sectionParam === "profile"
      ? sectionParam
      : "profile";

  const { showToast, wishlist, toggleWishlist, addToCart } = useCart();

  const [checking, setChecking] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);

  const [authTab, setAuthTab] = useState<"login" | "register">(initialTab);
  const [showPassword, setShowPassword] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegPasswordConfirm, setShowRegPasswordConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regPasswordConfirm, setRegPasswordConfirm] = useState("");

  const [dashTab, setDashTab] = useState<
    "profile" | "orders" | "addresses" | "wishlist"
  >(initialDashTab);

  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [orders, setOrders] = useState<OrderDetail[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<OrderDetail | null>(null);
  const [orderFilter, setOrderFilter] = useState<
    "current" | "delivered" | "cancelled" | "returned"
  >("current");

  const [addresses, setAddresses] = useState<AddressItem[]>([]);
  const [addrTitle, setAddrTitle] = useState("خانه");
  const [addrReceiver, setAddrReceiver] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrProvince, setAddrProvince] = useState("تهران");
  const [addrCity, setAddrCity] = useState("تهران");
  const [addrPostal, setAddrPostal] = useState("");
  const [addrFull, setAddrFull] = useState("");
  const [addrDefault, setAddrDefault] = useState(true);

  const [allProducts, setAllProducts] = useState<ProductItem[]>([]);

  useEffect(() => {
    setAuthTab(searchParams.get("tab") === "register" ? "register" : "login");
    const sec = searchParams.get("section") || searchParams.get("tab") || "";
    if (
      sec === "orders" ||
      sec === "addresses" ||
      sec === "wishlist" ||
      sec === "profile"
    ) {
      setDashTab(sec);
    }
  }, [searchParams]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedOrder(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const loadDashboardData = async (currentUser: AuthUser) => {
    setEditName(currentUser.fullName);
    setEditPhone(currentUser.phone);
    setAddrReceiver(currentUser.fullName);
    setAddrPhone(currentUser.phone);

    try {
      const [ordRes, addrRes, prodRes] = await Promise.all([
        fetch("/api/orders"),
        fetch("/api/addresses"),
        fetch("/api/products"),
      ]);
      if (ordRes.ok) {
        const userOrders = await ordRes.json();
        if (Array.isArray(userOrders)) {
          setOrders(userOrders);
        }
      }
      if (addrRes.ok) setAddresses(await addrRes.json());
      if (prodRes.ok) {
        const prods = await prodRes.json();
        if (Array.isArray(prods) && prods.length > 0) setAllProducts(prods);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetch("/api/auth")
      .then((res) => res.json())
      .then((data) => {
        if (data?.user) {
          setUser(data.user);
          loadDashboardData(data.user);
        }
      })
      .catch(() => {})
      .finally(() => setChecking(false));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "login",
          identifier: loginIdentifier.trim(),
          password: loginPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "خطا در ورود به حساب");
      } else {
        setUser(data.user);
        showToast(`خوش آمدید، ${data.user.fullName} 💕`);
        window.location.href = "/account";
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!fullName.trim()) {
      setErrorMsg("نام و نام خانوادگی الزامی است");
      return;
    }

    const usernameErr = validateUsername(username);
    if (usernameErr) {
      setErrorMsg(usernameErr);
      return;
    }

    const cleanPhone = normalizeDigits(phone.trim());
    if (!isValidIranPhone(cleanPhone)) {
      setErrorMsg("شماره موبایل باید ۱۱ رقم و با 09 شروع شود");
      return;
    }

    if (regPassword.length < 6) {
      setErrorMsg("رمز عبور باید حداقل ۶ کاراکتر باشد");
      return;
    }

    if (regPassword !== regPasswordConfirm) {
      setErrorMsg("رمز عبور و تکرار آن مطابقت ندارند");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "register",
          fullName: fullName.trim(),
          username,
          phone: cleanPhone,
          password: regPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "خطا در ثبت‌نام");
      } else {
        setUser(data.user);
        showToast("حساب کاربری شما با موفقیت ساخته شد 🌸");
        window.location.href = "/account";
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth", { method: "DELETE" });
    setUser(null);
    showToast("از حساب کاربری خود خارج شدید");
    window.location.href = "/";
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/auth", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: editName.trim(),
          phone: normalizeDigits(editPhone.trim()),
          newPassword: editPassword.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUser(data.user);
        setEditPhone(data.user.phone);
        setEditPassword("");
        showToast("اطلاعات حساب کاربری با موفقیت ویرایش شد ✅");
      } else {
        showToast(data.error || "خطا در ذخیره اطلاعات");
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    if (!window.confirm("آیا از لغو این سفارش مطمئن هستید؟")) return;
    const res = await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: orderId, userCancel: true }),
    });
    const data = await res.json();
    if (res.ok) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: "cancelled" } : o))
      );
      setSelectedOrder((prev) =>
        prev && prev.id === orderId ? { ...prev, status: "cancelled" } : prev
      );
      showToast("سفارش شما با موفقیت لغو شد");
    } else {
      showToast(data.error || "امکان لغو سفارش وجود ندارد");
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !addrTitle.trim() ||
      !addrReceiver.trim() ||
      !addrPhone.trim() ||
      !addrProvince.trim() ||
      !addrCity.trim() ||
      !addrPostal.trim() ||
      !addrFull.trim()
    ) {
      showToast("لطفاً تمام فیلدهای ضروری آدرس از جمله کد پستی را تکمیل کنید");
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
        title: addrTitle.trim(),
        receiverName: addrReceiver.trim(),
        phone: cleanPhone,
        province: addrProvince.trim(),
        city: addrCity.trim(),
        postalCode: cleanPostal,
        fullAddress: addrFull.trim(),
        isDefault: addrDefault,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setAddrFull("");
      setAddrPostal("");
      const addrRes = await fetch("/api/addresses");
      if (addrRes.ok) setAddresses(await addrRes.json());
      showToast("آدرس جدید با موفقیت ثبت شد 📍");
    } else {
      showToast(data.error || "خطا در ثبت آدرس");
    }
  };

  const handleDeleteAddress = async (id: string) => {
    if (!window.confirm("آیا از حذف این آدرس مطمئن هستید؟")) return;
    const res = await fetch(`/api/addresses?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      showToast("آدرس حذف شد");
    }
  };

  const liveUsernameError =
    username.length > 0 ? validateUsername(username) : null;

  if (checking) {
    return (
      <main className="flex-1 flex items-center justify-center p-16 text-sm text-[#75646B]">
        در حال بارگذاری اطلاعات حساب کاربری...
      </main>
    );
  }

  if (user) {
    const filteredOrders = orders.filter((o) => {
      if (orderFilter === "current")
        return ["registered", "preparing", "shipped"].includes(o.status);
      if (orderFilter === "delivered") return o.status === "delivered";
      if (orderFilter === "cancelled") return o.status === "cancelled";
      if (orderFilter === "returned") return o.status === "returned";
      return false;
    });

    const wishlistProducts = allProducts.filter((p) => wishlist.includes(p.id));

    return (
      <main className="flex-1 mx-auto w-[94%] max-w-[1440px] py-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <aside className="lg:col-span-3 space-y-4">
            <div className="rounded-[24px] bg-[#FFF9F9] p-5 shadow-narmi border border-[#FBDDE5] text-center space-y-2">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FBDDE5] text-2xl font-bold text-[#7A3550]">
                {user.fullName.charAt(0)}
              </div>
              <h1 className="text-base font-bold text-[#7A3550]">
                {user.fullName}
              </h1>
              <p className="text-xs text-[#75646B]" dir="ltr">
                @{user.username}
              </p>
            </div>

            <nav className="rounded-[24px] bg-[#FFF9F9] p-3.5 shadow-narmi border border-[#FBDDE5] space-y-1.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => setDashTab("profile")}
                className={`flex w-full items-center gap-2.5 rounded-xl px-4 py-3 cursor-pointer ${
                  dashTab === "profile"
                    ? "bg-[#EF7FA3] text-white"
                    : "text-[#5A4A50] hover:bg-[#FFF1F3]"
                }`}
              >
                <User className="h-4 w-4" />
                <span>اطلاعات حساب کاربری</span>
              </button>

              <button
                type="button"
                onClick={() => setDashTab("orders")}
                className={`flex w-full items-center gap-2.5 rounded-xl px-4 py-3 cursor-pointer ${
                  dashTab === "orders"
                    ? "bg-[#EF7FA3] text-white"
                    : "text-[#5A4A50] hover:bg-[#FFF1F3]"
                }`}
              >
                <Package className="h-4 w-4" />
                <span>سفارشات ({toPersianDigits(orders.length)})</span>
              </button>

              <button
                type="button"
                onClick={() => setDashTab("addresses")}
                className={`flex w-full items-center gap-2.5 rounded-xl px-4 py-3 cursor-pointer ${
                  dashTab === "addresses"
                    ? "bg-[#EF7FA3] text-white"
                    : "text-[#5A4A50] hover:bg-[#FFF1F3]"
                }`}
              >
                <MapPin className="h-4 w-4" />
                <span>مدیریت آدرس‌ها ({toPersianDigits(addresses.length)})</span>
              </button>

              <button
                type="button"
                onClick={() => setDashTab("wishlist")}
                className={`flex w-full items-center gap-2.5 rounded-xl px-4 py-3 cursor-pointer ${
                  dashTab === "wishlist"
                    ? "bg-[#EF7FA3] text-white"
                    : "text-[#5A4A50] hover:bg-[#FFF1F3]"
                }`}
              >
                <Heart className="h-4 w-4" />
                <span>
                  علاقه‌مندی‌ها ({toPersianDigits(wishlistProducts.length)})
                </span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 rounded-xl px-4 py-3 text-rose-600 hover:bg-rose-50 cursor-pointer border-t border-[#FBDDE5] mt-2 pt-3"
              >
                <LogOut className="h-4 w-4" />
                <span>خروج از حساب کاربری</span>
              </button>
            </nav>
          </aside>

          <section className="lg:col-span-9">
            {dashTab === "profile" && (
              <form
                onSubmit={handleSaveProfile}
                className="rounded-[24px] bg-[#FFF9F9] p-6 sm:p-8 shadow-narmi border border-[#FBDDE5] space-y-5"
              >
                <div className="flex items-center justify-between border-b border-[#FBDDE5] pb-3">
                  <h2 className="text-lg font-bold text-[#7A3550]">
                    اطلاعات حساب کاربری و ویرایش
                  </h2>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2E8B57]">
                    <CheckCircle2 className="h-4 w-4" />
                    حساب فعال
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#7A3550] mb-1.5">
                      نام و نام خانوادگی
                    </label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full rounded-xl bg-[#FFF1F3] px-4 py-3 text-xs border border-[#FBDDE5] focus:border-[#EF7FA3] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#7A3550] mb-1.5">
                      نام کاربری (غیرقابل تغییر)
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      disabled
                      value={user.username}
                      className="w-full rounded-xl bg-gray-100 px-4 py-3 text-xs border border-gray-200 text-gray-500 text-left"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#7A3550] mb-1.5">
                      شماره موبایل
                    </label>
                    <input
                      type="tel"
                      dir="ltr"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="w-full rounded-xl bg-[#FFF1F3] px-4 py-3 text-xs border border-[#FBDDE5] focus:border-[#EF7FA3] focus:outline-none text-left"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#7A3550] mb-1.5">
                      رمز عبور جدید (اختیاری)
                    </label>
                    <input
                      type="password"
                      dir="ltr"
                      value={editPassword}
                      onChange={(e) => setEditPassword(e.target.value)}
                      placeholder="اگر نمی‌خواهید عوض شود خالی بگذارید"
                      className="w-full rounded-xl bg-[#FFF1F3] px-4 py-3 text-xs border border-[#FBDDE5] focus:border-[#EF7FA3] focus:outline-none text-left"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#EF7FA3] px-6 py-3 text-xs font-bold text-white shadow-narmi hover:bg-[#D9648A] cursor-pointer"
                >
                  <Save className="h-4 w-4" />
                  <span>
                    {savingProfile ? "در حال ذخیره..." : "ذخیره تغییرات حساب"}
                  </span>
                </button>
              </form>
            )}

            {dashTab === "orders" && (
              <div className="rounded-[24px] bg-[#FFF9F9] p-6 sm:p-8 shadow-narmi border border-[#FBDDE5] space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-[#7A3550]">
                    تاریخچه سفارشات من
                  </h2>
                  <span className="text-[11px] text-[#75646B]">
                    برای مشاهده جزئیات کامل روی هر سفارش کلیک کنید
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 border-b border-[#FBDDE5] pb-3 text-xs font-bold">
                  {[
                    { key: "current", label: "جاری" },
                    { key: "delivered", label: "تحویل شده" },
                    { key: "cancelled", label: "لغو شده" },
                    { key: "returned", label: "مرجوع شده" },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() =>
                        setOrderFilter(
                          tab.key as
                            | "current"
                            | "delivered"
                            | "cancelled"
                            | "returned"
                        )
                      }
                      className={`rounded-full px-4 py-2 transition-colors cursor-pointer ${
                        orderFilter === tab.key
                          ? "bg-[#EF7FA3] text-white"
                          : "bg-[#FFF1F3] text-[#7A3550] hover:bg-[#FBDDE5]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {filteredOrders.length === 0 ? (
                  <div className="rounded-2xl bg-[#FFF1F3]/60 p-10 text-center text-xs text-[#75646B]">
                    هیچ سفارشی در این وضعیت ثبت نشده است.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredOrders.map((ord) => {
                      const itemsCount =
                        ord.items?.reduce((s, it) => s + it.quantity, 0) || 0;
                      return (
                        <div
                          key={ord.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => setSelectedOrder(ord)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setSelectedOrder(ord);
                            }
                          }}
                          className="rounded-2xl bg-white p-5 border border-[#FBDDE5] hover:border-[#EF7FA3] hover:shadow-narmi transition-all space-y-2.5 text-xs cursor-pointer"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-[#7A3550] text-sm">
                                کد سفارش: {ord.orderNumber}
                              </span>
                              {itemsCount > 0 && (
                                <span className="rounded-full bg-[#FFF1F3] px-2.5 py-0.5 text-[11px] text-[#7A3550]">
                                  {toPersianDigits(itemsCount)} کالا
                                </span>
                              )}
                            </div>
                            <span className="font-bold text-[#2E8B57] text-sm">
                              {formatPrice(ord.total)}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 text-[#75646B]">
                            <span>
                              مقصد: {ord.province}، {ord.city}
                              {ord.trackingCode
                                ? ` | کد رهگیری پستی: ${ord.trackingCode}`
                                : ""}
                            </span>
                            <span>{formatPersianDate(ord.createdAt)}</span>
                          </div>

                          {ord.items && ord.items.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              {ord.items.slice(0, 3).map((it) => (
                                <div
                                  key={it.id}
                                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF1F3]/80 px-2.5 py-1 text-[11px] text-[#5A4A50] border border-[#FBDDE5]/70"
                                >
                                  <img
                                    src={
                                      it.variant?.product?.images?.[0]?.url ||
                                      "/images/logo.png"
                                    }
                                    alt={it.variant?.product?.title || "محصول"}
                                    className="h-5 w-5 rounded object-cover"
                                  />
                                  <span className="max-w-[140px] truncate">
                                    {it.variant?.product?.title || "محصول"}
                                  </span>
                                  <span className="text-[#7A3550] font-bold">
                                    × {toPersianDigits(it.quantity)}
                                  </span>
                                </div>
                              ))}
                              {ord.items.length > 3 && (
                                <span className="text-[11px] text-[#75646B]">
                                  +{toPersianDigits(ord.items.length - 3)} مورد
                                  دیگر
                                </span>
                              )}
                            </div>
                          )}

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#FBDDE5]/60">
                            <span className="rounded-full bg-[#FFF1F3] px-3 py-1 font-bold text-[#7A3550]">
                              وضعیت:{" "}
                              {ORDER_STATUS_LABEL[ord.status] || ord.status}
                            </span>

                            <div className="flex items-center gap-2">
                              {["registered", "preparing"].includes(
                                ord.status
                              ) && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleCancelOrder(ord.id);
                                  }}
                                  className="rounded-xl bg-rose-100 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-200 cursor-pointer"
                                >
                                  لغو سفارش
                                </button>
                              )}
                              <span className="inline-flex items-center gap-1 rounded-xl bg-[#FBDDE5]/60 px-3 py-1.5 font-bold text-[#7A3550]">
                                <span>مشاهده جزئیات</span>
                                <ChevronLeft className="h-3.5 w-3.5" />
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {dashTab === "addresses" && (
              <div className="space-y-6">
                <form
                  onSubmit={handleAddAddress}
                  className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-4"
                >
                  <h2 className="text-base font-bold text-[#7A3550] flex items-center gap-2">
                    <Plus className="h-5 w-5 text-[#EF7FA3]" />
                    <span>افزودن آدرس جدید</span>
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={addrTitle}
                      onChange={(e) => setAddrTitle(e.target.value)}
                      placeholder="عنوان (مثلاً: خانه، محل کار) *"
                      className="rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                    />
                    <input
                      type="text"
                      value={addrReceiver}
                      onChange={(e) => setAddrReceiver(e.target.value)}
                      placeholder="نام تحویل‌گیرنده *"
                      className="rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                    />
                    <input
                      type="tel"
                      dir="ltr"
                      value={addrPhone}
                      onChange={(e) => setAddrPhone(e.target.value)}
                      placeholder="شماره تماس (09...) *"
                      className="rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5] text-left"
                    />
                    <select
                      value={addrProvince}
                      onChange={(e) => {
                        const prov = e.target.value;
                        setAddrProvince(prov);
                        const cities = IRAN_PROVINCES_AND_CITIES[prov] || [];
                        setAddrCity(cities[0] || "");
                      }}
                      className="rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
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
                      className="rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                    >
                      {(IRAN_PROVINCES_AND_CITIES[addrProvince] || []).map(
                        (city) => (
                          <option key={city} value={city}>
                            {city}
                          </option>
                        )
                      )}
                    </select>
                    <input
                      type="text"
                      dir="ltr"
                      required
                      maxLength={10}
                      value={addrPostal}
                      onChange={(e) => setAddrPostal(e.target.value)}
                      placeholder="کد پستی ۱۰ رقمی (الزامی) *"
                      className="rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5] text-left"
                    />
                  </div>

                  <textarea
                    rows={2}
                    value={addrFull}
                    onChange={(e) => setAddrFull(e.target.value)}
                    placeholder="آدرس دقیق پستی (خیابان، کوچه، پلاک، واحد)... *"
                    className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="inline-flex items-center gap-2 text-xs text-[#7A3550] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={addrDefault}
                        onChange={(e) => setAddrDefault(e.target.checked)}
                        className="accent-[#EF7FA3]"
                      />
                      <span>ثبت به عنوان آدرس پیش‌فرض</span>
                    </label>
                    <button
                      type="submit"
                      className="rounded-xl bg-[#EF7FA3] px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
                    >
                      ذخیره آدرس
                    </button>
                  </div>
                </form>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {addresses.length === 0 ? (
                    <div className="sm:col-span-2 rounded-[24px] bg-[#FFF9F9] p-8 text-center text-xs text-[#75646B] border border-[#FBDDE5]">
                      هنوز آدرسی ثبت نکرده‌اید.
                    </div>
                  ) : (
                    addresses.map((a) => (
                      <div
                        key={a.id}
                        className="rounded-[20px] bg-[#FFF9F9] p-5 shadow-narmi border border-[#FBDDE5] space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#7A3550] flex items-center gap-1.5">
                            <MapPin className="h-4 w-4 text-[#EF7FA3]" />
                            {a.title}
                            {a.isDefault && (
                              <span className="rounded-full bg-[#E3F4E8] px-2 py-0.5 text-[10px] text-[#2E8B57]">
                                پیش‌فرض
                              </span>
                            )}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteAddress(a.id)}
                            className="text-rose-500 hover:text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="text-[#5A4A50] leading-6">
                          {a.province}، {a.city} — {a.fullAddress}
                        </p>
                        <p className="text-[#75646B]">
                          گیرنده: {a.receiverName} | تماس:{" "}
                          {toPersianDigits(a.phone)}
                          {a.postalCode
                            ? ` | کد پستی: ${toPersianDigits(a.postalCode)}`
                            : ""}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {dashTab === "wishlist" && (
              <div className="rounded-[24px] bg-[#FFF9F9] p-6 sm:p-8 shadow-narmi border border-[#FBDDE5] space-y-5">
                <h2 className="text-lg font-bold text-[#7A3550]">
                  محصولات مورد علاقه من
                </h2>

                {wishlistProducts.length === 0 ? (
                  <div className="rounded-2xl bg-[#FFF1F3]/60 p-10 text-center text-xs text-[#75646B] space-y-3">
                    <p>لیست علاقه‌مندی‌های شما خالی است.</p>
                    <Link
                      href="/products"
                      className="inline-block rounded-xl bg-[#EF7FA3] px-5 py-2.5 font-bold text-white"
                    >
                      مشاهده محصولات
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
                    {wishlistProducts.map((p) => {
                      const v0 =
                        p.variants.find((v) => v.stock > 0) || p.variants[0];
                      return (
                        <div
                          key={p.id}
                          className="rounded-2xl bg-white p-2.5 sm:p-3.5 border border-[#FBDDE5] space-y-2 sm:space-y-2.5"
                        >
                          <Link
                            href={`/product/${p.slug}`}
                            className="block aspect-[4/5] overflow-hidden rounded-xl bg-[#FFF1F3]"
                          >
                            <img
                              src={p.images[0] || "/images/logo.png"}
                              alt={p.title}
                              className="h-full w-full object-cover"
                            />
                          </Link>
                          <Link
                            href={`/product/${p.slug}`}
                            className="block text-xs font-bold text-[#7A3550] truncate"
                          >
                            {p.title}
                          </Link>
                          <p className="text-xs font-bold text-[#5A4A50]">
                            {formatPrice(v0?.price || 0)}
                          </p>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => v0 && addToCart(p, v0.id, 1)}
                              className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-[#EF7FA3] py-2 text-[11px] font-bold text-white cursor-pointer"
                            >
                              <ShoppingBag className="h-3.5 w-3.5" />
                              افزودن
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleWishlist(p.id)}
                              className="rounded-xl bg-rose-50 px-3 py-2 text-rose-500 cursor-pointer"
                              title="حذف از علاقه‌مندی"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>

        {/* مودال جزئیات کامل سفارش */}
        {selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              onClick={() => setSelectedOrder(null)}
              className="fixed inset-0 bg-[#5A4A50]/45 backdrop-blur-xs"
            />
            <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[24px] bg-[#FFF9F9] p-6 shadow-2xl border border-[#FBDDE5] space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-[#FBDDE5] pb-4">
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-[#7A3550]">
                    جزئیات سفارش {selectedOrder.orderNumber}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#75646B]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-[#EF7FA3]" />
                      {formatPersianDate(selectedOrder.createdAt)}
                    </span>
                    <span className="rounded-full bg-[#FFF1F3] px-3 py-0.5 font-bold text-[#7A3550] border border-[#FBDDE5]">
                      {ORDER_STATUS_LABEL[selectedOrder.status] ||
                        selectedOrder.status}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  aria-label="بستن جزئیات سفارش"
                  className="rounded-xl bg-[#FFF1F3] p-2 text-[#7A3550] hover:bg-[#FBDDE5] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* کد رهگیری در صورت وجود */}
              {selectedOrder.trackingCode && (
                <div className="flex items-center gap-2 rounded-2xl bg-[#E3F4E8] px-4 py-3 text-xs font-bold text-[#2E8B57]">
                  <Truck className="h-4 w-4 shrink-0" />
                  <span>
                    کد رهگیری پستی: {selectedOrder.trackingCode}
                  </span>
                </div>
              )}

              {/* مشخصات تحویل‌گیرنده و آدرس */}
              <div className="rounded-2xl bg-white p-4 border border-[#FBDDE5] space-y-1.5 text-xs">
                <p className="font-bold text-[#7A3550] flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-[#EF7FA3]" />
                  <span>اطلاعات ارسال و تحویل‌گیرنده</span>
                </p>
                <p className="text-[#5A4A50]">
                  تحویل‌گیرنده: <strong>{selectedOrder.customerName}</strong> |{" "}
                  شماره تماس:{" "}
                  <strong dir="ltr">
                    {toPersianDigits(selectedOrder.phone)}
                  </strong>
                </p>
                <p className="text-[#5A4A50] leading-6">
                  نشانی: {selectedOrder.province}، {selectedOrder.city} —{" "}
                  {selectedOrder.address}
                </p>
                {selectedOrder.postalCode && (
                  <p className="text-[#75646B]">
                    کد پستی: {toPersianDigits(selectedOrder.postalCode)}
                  </p>
                )}
              </div>

              {/* محصولات سفارش‌داده‌شده */}
              <div className="space-y-2.5">
                <p className="text-xs font-bold text-[#7A3550]">
                  محصولات این سفارش:
                </p>
                {!selectedOrder.items || selectedOrder.items.length === 0 ? (
                  <p className="text-xs text-[#75646B]">
                    اطلاعات اقلام این سفارش در دسترس نیست.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {selectedOrder.items.map((item) => {
                      const prod = item.variant?.product;
                      const imgUrl =
                        prod?.images?.[0]?.url || "/images/logo.png";
                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-3 rounded-2xl bg-white p-3 border border-[#FBDDE5] text-xs"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={imgUrl}
                              alt={prod?.title || "محصول"}
                              className="h-14 w-12 shrink-0 rounded-xl object-cover bg-[#FFF1F3]"
                              onError={(e) => {
                                e.currentTarget.src = "/images/logo.png";
                              }}
                            />
                            <div className="min-w-0 space-y-1">
                              {prod?.slug ? (
                                <Link
                                  href={`/product/${prod.slug}`}
                                  onClick={() => setSelectedOrder(null)}
                                  className="block font-bold text-[#7A3550] hover:text-[#EF7FA3] truncate"
                                >
                                  {prod.title}
                                </Link>
                              ) : (
                                <p className="font-bold text-[#7A3550] truncate">
                                  محصول نرمی‌شاپ
                                </p>
                              )}
                              <p className="text-[11px] text-[#75646B]">
                                مدل: {item.variant?.colorName || "-"} | سایز:{" "}
                                {item.variant?.size || "-"}
                              </p>
                              <p className="text-[11px] text-[#5A4A50]">
                                {formatPrice(item.unitPrice)} ×{" "}
                                {toPersianDigits(item.quantity)} عدد
                              </p>
                            </div>
                          </div>
                          <span className="font-bold text-[#7A3550] shrink-0">
                            {formatPrice(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* ریز مالی فاکتور */}
              <div className="rounded-2xl bg-[#FFF1F3] p-4 border border-[#FBDDE5] space-y-2 text-xs">
                <div className="flex justify-between text-[#5A4A50]">
                  <span>جمع کالاها:</span>
                  <span>{formatPrice(selectedOrder.subtotal)}</span>
                </div>
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between text-[#2E8B57] font-semibold">
                    <span>تخفیف:</span>
                    <span>- {formatPrice(selectedOrder.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#5A4A50]">
                  <span>هزینه ارسال:</span>
                  <span>
                    {selectedOrder.shippingCost === 0
                      ? "رایگان 🎉"
                      : formatPrice(selectedOrder.shippingCost)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#FBDDE5] pt-2 text-sm font-bold text-[#7A3550]">
                  <span>مبلغ کل پرداخت‌شده:</span>
                  <span>{formatPrice(selectedOrder.total)}</span>
                </div>
              </div>

              {["registered", "preparing"].includes(selectedOrder.status) && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleCancelOrder(selectedOrder.id)}
                    className="rounded-xl bg-rose-100 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-200 cursor-pointer"
                  >
                    لغو این سفارش
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    );
  }

  return (
    <main className="flex-1 mx-auto w-[94%] max-w-md py-10">
      <div className="rounded-[24px] bg-[#FFF9F9] p-6 sm:p-8 shadow-narmi border border-[#FBDDE5] space-y-6">
        <div className="text-center space-y-1.5">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FBDDE5] text-[#EF7FA3]">
            <Sparkles className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-[#7A3550]">
            {authTab === "login"
              ? "ورود به حساب کاربری"
              : "ساخت حساب کاربری جدید"}
          </h1>
        </div>

        <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[#FFF1F3] p-1.5 border border-[#FBDDE5]">
          <button
            type="button"
            onClick={() => {
              setAuthTab("login");
              setErrorMsg("");
            }}
            className={`rounded-xl py-2.5 text-xs font-bold cursor-pointer ${
              authTab === "login"
                ? "bg-[#EF7FA3] text-white"
                : "text-[#7A3550]"
            }`}
          >
            ورود
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthTab("register");
              setErrorMsg("");
            }}
            className={`rounded-xl py-2.5 text-xs font-bold cursor-pointer ${
              authTab === "register"
                ? "bg-[#EF7FA3] text-white"
                : "text-[#7A3550]"
            }`}
          >
            ثبت‌نام
          </button>
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-bold text-rose-700">
            {errorMsg}
          </div>
        )}

        {authTab === "login" ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="flex items-center rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 border border-[#FBDDE5]">
              <User className="h-4 w-4 text-[#7A3550] ml-2" />
              <input
                type="text"
                dir="ltr"
                value={loginIdentifier}
                onChange={(e) => setLoginIdentifier(e.target.value)}
                placeholder="نام کاربری یا شماره موبایل"
                className="w-full bg-transparent text-xs focus:outline-none text-right"
              />
            </div>

            <div className="flex items-center rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 border border-[#FBDDE5]">
              <Lock className="h-4 w-4 text-[#7A3550] ml-2" />
              <input
                type={showPassword ? "text" : "password"}
                dir="ltr"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="رمز عبور"
                className="w-full bg-transparent text-xs focus:outline-none text-right"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="text-[#75646B] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#EF7FA3] py-3.5 text-sm font-bold text-white cursor-pointer"
            >
              {submitting ? "در حال ورود..." : "ورود به حساب"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3.5">
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="نام و نام خانوادگی *"
              className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
            />
            <div className="space-y-1">
              <input
                type="text"
                dir="ltr"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="username (فقط انگلیسی، بدون فاصله)"
                className={`w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border text-left ${
                  liveUsernameError ? "border-rose-400" : "border-[#FBDDE5]"
                }`}
              />
              <p
                className={`text-[11px] ${
                  liveUsernameError ? "text-rose-600 font-bold" : "text-[#75646B]"
                }`}
              >
                {liveUsernameError ||
                  "قوانین نام کاربری: حداقل ۳ کاراکتر، شروع با حرف انگلیسی، فقط حروف انگلیسی، اعداد، نقطه (.) و زیرخط (_) و بدون فاصله."}
              </p>
            </div>
            <div className="flex items-center rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 border border-[#FBDDE5]">
              <Phone className="h-4 w-4 text-[#7A3550] ml-2" />
              <input
                type="tel"
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09123456789"
                className="w-full bg-transparent text-xs focus:outline-none text-left"
              />
            </div>
            <div className="flex items-center rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 border border-[#FBDDE5]">
              <Lock className="h-4 w-4 text-[#7A3550] ml-2 shrink-0" />
              <input
                type={showRegPassword ? "text" : "password"}
                dir="ltr"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="رمز عبور (حداقل ۶ کاراکتر)"
                className="w-full bg-transparent text-xs focus:outline-none text-right"
              />
              <button
                type="button"
                onClick={() => setShowRegPassword((p) => !p)}
                aria-label={
                  showRegPassword ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"
                }
                className="text-[#75646B] hover:text-[#7A3550] mr-2 shrink-0 cursor-pointer"
              >
                {showRegPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            <div className="flex items-center rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 border border-[#FBDDE5]">
              <Lock className="h-4 w-4 text-[#7A3550] ml-2 shrink-0" />
              <input
                type={showRegPasswordConfirm ? "text" : "password"}
                dir="ltr"
                value={regPasswordConfirm}
                onChange={(e) => setRegPasswordConfirm(e.target.value)}
                placeholder="تکرار رمز عبور"
                className="w-full bg-transparent text-xs focus:outline-none text-right"
              />
              <button
                type="button"
                onClick={() => setShowRegPasswordConfirm((p) => !p)}
                aria-label={
                  showRegPasswordConfirm
                    ? "مخفی کردن تکرار رمز عبور"
                    : "نمایش تکرار رمز عبور"
                }
                className="text-[#75646B] hover:text-[#7A3550] mr-2 shrink-0 cursor-pointer"
              >
                {showRegPasswordConfirm ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#EF7FA3] py-3.5 text-sm font-bold text-white cursor-pointer"
            >
              {submitting ? "در حال ساخت حساب..." : "ثبت‌نام در نرمی‌شاپ"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}

export default function AccountPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <Suspense
        fallback={
          <main className="flex-1 flex items-center justify-center p-16 text-sm text-[#75646B]">
            در حال بارگذاری...
          </main>
        }
      >
        <AccountContent />
      </Suspense>
      <Footer />
    </div>
  );
}
