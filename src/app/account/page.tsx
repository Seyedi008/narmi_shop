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
} from "lucide-react";
import Header from "@/components/layout/Header";
import { Footer } from "@/components/layout/TrustBarAndFooter";
import { useCart } from "@/context/CartContext";
import { toPersianDigits } from "@/lib/utils";

interface AuthUser {
  id: string;
  fullName: string;
  username: string;
  phone: string;
}

function AccountContent() {
  const searchParams = useSearchParams();
  const initialTab =
    searchParams.get("tab") === "register" ? "register" : "login";

  const { showToast } = useCart();

  const [checking, setChecking] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [activeTab, setActiveTab] = useState<"login" | "register">(initialTab);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // فیلدهای فرم ورود
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // فیلدهای فرم ثبت‌نام
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regPasswordConfirm, setRegPasswordConfirm] = useState("");

  useEffect(() => {
    setActiveTab(searchParams.get("tab") === "register" ? "register" : "login");
  }, [searchParams]);

  useEffect(() => {
    fetch("/api/auth")
      .then((res) => res.json())
      .then((data) => {
        if (data?.user) setUser(data.user);
      })
      .catch(() => {})
      .finally(() => setChecking(false));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (!loginIdentifier.trim() || !loginPassword) {
      setErrorMsg("لطفاً نام کاربری/شماره موبایل و رمز عبور را وارد کنید");
      return;
    }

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
    } catch {
      setErrorMsg("خطا در ارتباط با سرور");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!fullName.trim() || !username.trim() || !phone.trim() || !regPassword) {
      setErrorMsg("لطفاً تمام فیلدهای ستاره‌دار را تکمیل کنید");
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
          username: username.trim(),
          phone: phone.trim(),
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
    } catch {
      setErrorMsg("خطا در ارتباط با سرور");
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

  if (checking) {
    return (
      <main className="flex-1 flex items-center justify-center p-16 text-sm text-[#75646B]">
        در حال بارگذاری اطلاعات حساب کاربری...
      </main>
    );
  }

  // نمای پروفایل پس از ورود کاربر
  if (user) {
    return (
      <main className="flex-1 mx-auto w-[94%] max-w-3xl py-10">
        <div className="rounded-[24px] bg-[#FFF9F9] p-6 sm:p-8 shadow-narmi border border-[#FBDDE5] space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#FBDDE5] pb-5">
            <div className="flex items-center gap-3.5">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FBDDE5] text-xl font-bold text-[#7A3550]">
                {user.fullName.charAt(0)}
              </div>
              <div>
                <h1 className="text-xl font-bold text-[#7A3550]">
                  سلام، {user.fullName} عزیز
                </h1>
                <p className="text-xs text-[#75646B] mt-0.5 flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#2E8B57]" />
                  <span>حساب کاربری شما فعال است</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-100 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-200 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>خروج از حساب</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="rounded-2xl bg-[#FFF1F3] p-4 border border-[#FBDDE5]">
              <p className="text-xs text-[#75646B]">نام کاربری</p>
              <p className="font-bold text-[#7A3550] mt-1" dir="ltr">
                @{user.username}
              </p>
            </div>
            <div className="rounded-2xl bg-[#FFF1F3] p-4 border border-[#FBDDE5]">
              <p className="text-xs text-[#75646B]">شماره موبایل</p>
              <p className="font-bold text-[#7A3550] mt-1" dir="ltr">
                {toPersianDigits(user.phone)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-[#EF7FA3] px-5 py-3 text-xs font-bold text-white shadow-narmi hover:bg-[#D9648A]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>مشاهده و خرید محصولات</span>
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl bg-[#FBDDE5] px-5 py-3 text-xs font-bold text-[#7A3550] hover:bg-[#EF7FA3] hover:text-white transition-colors"
            >
              بازگشت به صفحه اصلی
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // نمای ورود / ثبت‌نام برای مهمان‌ها
  return (
    <main className="flex-1 mx-auto w-[94%] max-w-md py-10">
      <div className="rounded-[24px] bg-[#FFF9F9] p-6 sm:p-8 shadow-narmi border border-[#FBDDE5] space-y-6">
        <div className="text-center space-y-1.5">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FBDDE5] text-[#EF7FA3]">
            <Sparkles className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-[#7A3550]">
            {activeTab === "login"
              ? "ورود به حساب کاربری"
              : "ساخت حساب کاربری جدید"}
          </h1>
          <p className="text-xs text-[#75646B]">
            {activeTab === "login"
              ? "حساب کاربری دارید؟ با نام کاربری یا شماره موبایل وارد شوید"
              : "هنوز ثبت‌نام نکرده‌اید؟ در چند ثانیه عضو نرمی‌شاپ شوید"}
          </p>
        </div>

        {/* سوییچ بین ورود و ثبت‌نام */}
        <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[#FFF1F3] p-1.5 border border-[#FBDDE5]">
          <button
            type="button"
            onClick={() => {
              setActiveTab("login");
              setErrorMsg("");
            }}
            className={`rounded-xl py-2.5 text-xs font-bold transition-all cursor-pointer ${
              activeTab === "login"
                ? "bg-[#EF7FA3] text-white shadow-sm"
                : "text-[#7A3550] hover:bg-white/60"
            }`}
          >
            ورود
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("register");
              setErrorMsg("");
            }}
            className={`rounded-xl py-2.5 text-xs font-bold transition-all cursor-pointer ${
              activeTab === "register"
                ? "bg-[#EF7FA3] text-white shadow-sm"
                : "text-[#7A3550] hover:bg-white/60"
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

        {/* فرم ورود */}
        {activeTab === "login" ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#7A3550] mb-1.5">
                نام کاربری یا شماره موبایل
              </label>
              <div className="flex items-center rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 border border-[#FBDDE5] focus-within:border-[#EF7FA3]">
                <User className="h-4 w-4 text-[#7A3550] ml-2 shrink-0" />
                <input
                  type="text"
                  dir="ltr"
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  placeholder="username / 09123456789"
                  className="w-full bg-transparent text-xs focus:outline-none text-right placeholder:text-left"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#7A3550] mb-1.5">
                رمز عبور
              </label>
              <div className="flex items-center rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 border border-[#FBDDE5] focus-within:border-[#EF7FA3]">
                <Lock className="h-4 w-4 text-[#7A3550] ml-2 shrink-0" />
                <input
                  type={showPassword ? "text" : "password"}
                  dir="ltr"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent text-xs focus:outline-none text-right placeholder:text-left"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="text-[#75646B] hover:text-[#7A3550] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#EF7FA3] py-3.5 text-sm font-bold text-white shadow-narmi hover:bg-[#D9648A] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? "در حال ورود..." : "ورود به حساب کاربری"}
            </button>

            <p className="text-center text-xs text-[#75646B]">
              هنوز ثبت‌نام نکرده‌اید؟{" "}
              <button
                type="button"
                onClick={() => {
                  setActiveTab("register");
                  setErrorMsg("");
                }}
                className="font-bold text-[#EF7FA3] hover:underline cursor-pointer"
              >
                ساخت حساب جدید
              </button>
            </p>
          </form>
        ) : (
          /* فرم ثبت‌نام */
          <form onSubmit={handleRegister} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-[#7A3550] mb-1">
                نام و نام خانوادگی *
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="مثلاً: سارا احمدی"
                className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5] focus:border-[#EF7FA3] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#7A3550] mb-1">
                نام کاربری (انگلیسی و بدون فاصله) *
              </label>
              <input
                type="text"
                dir="ltr"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="sara_ahmadi"
                className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5] focus:border-[#EF7FA3] focus:outline-none text-left"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#7A3550] mb-1">
                شماره موبایل *
              </label>
              <div className="flex items-center rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 border border-[#FBDDE5] focus-within:border-[#EF7FA3]">
                <Phone className="h-4 w-4 text-[#7A3550] ml-2 shrink-0" />
                <input
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09123456789"
                  className="w-full bg-transparent text-xs focus:outline-none text-left"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#7A3550] mb-1">
                رمز عبور (حداقل ۶ کاراکتر) *
              </label>
              <div className="flex items-center rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 border border-[#FBDDE5] focus-within:border-[#EF7FA3]">
                <Lock className="h-4 w-4 text-[#7A3550] ml-2 shrink-0" />
                <input
                  type={showPassword ? "text" : "password"}
                  dir="ltr"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent text-xs focus:outline-none text-left"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="text-[#75646B] hover:text-[#7A3550] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#7A3550] mb-1">
                تکرار رمز عبور *
              </label>
              <input
                type={showPassword ? "text" : "password"}
                dir="ltr"
                value={regPasswordConfirm}
                onChange={(e) => setRegPasswordConfirm(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5] focus:border-[#EF7FA3] focus:outline-none text-left"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#EF7FA3] py-3.5 text-sm font-bold text-white shadow-narmi hover:bg-[#D9648A] disabled:opacity-60 cursor-pointer mt-2"
            >
              {submitting ? "در حال ساخت حساب..." : "ثبت‌نام در نرمی‌شاپ"}
            </button>

            <p className="text-center text-xs text-[#75646B]">
              قبلاً ثبت‌نام کرده‌اید؟{" "}
              <button
                type="button"
                onClick={() => {
                  setActiveTab("login");
                  setErrorMsg("");
                }}
                className="font-bold text-[#EF7FA3] hover:underline cursor-pointer"
              >
                وارد شوید
              </button>
            </p>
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