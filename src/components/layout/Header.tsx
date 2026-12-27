"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Search,
  Heart,
  ShoppingBag,
  Menu,
  X,
  ChevronDown,
  User,
  Sparkles,
} from "lucide-react";
import {
  InstagramIcon,
  TelegramIcon,
  BaleIcon,
} from "@/components/ui/SocialIcons";
import {
  CATEGORIES,
  STORE_CONFIG,
  CategoryItem,
  ProductItem,
} from "@/data/mockData";
import { useCart } from "@/context/CartContext";
import { formatPrice, toPersianDigits } from "@/lib/utils";

interface AuthUser {
  id: string;
  fullName: string;
  username: string;
  phone: string;
}

export default function Header() {
  const { totalCount, wishlist, openCart } = useCart();

  const [categories, setCategories] = useState<CategoryItem[]>(CATEGORIES);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [showAuthBanner, setShowAuthBanner] = useState(true);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isCatAccordionOpen, setIsCatAccordionOpen] = useState(true);
  const [isDesktopCatOpen, setIsDesktopCatOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [allProducts, setAllProducts] = useState<ProductItem[]>([]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setCategories(data);
      })
      .catch(() => {});

    fetch("/api/auth")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) setUser(data.user);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsDrawerOpen(false);
        setIsDesktopCatOpen(false);
        setIsSearchOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsDesktopCatOpen(false);
      }
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(e.target as Node)
      ) {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const firstName = user?.fullName?.split(" ")[0] || "";

  const ensureProductsLoaded = () => {
    if (allProducts.length > 0) return;
    fetch("/api/products")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data)) setAllProducts(data);
      })
      .catch(() => {});
  };

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const liveResults =
    trimmedQuery.length >= 2
      ? allProducts
          .filter((p) => {
            const hay =
              `${p.title} ${p.categoryName} ${p.shortDesc}`.toLowerCase();
            return hay.includes(trimmedQuery);
          })
          .slice(0, 5)
      : [];

  return (
    <>
      {/* نوار دعوت به ورود / ثبت‌نام برای کاربران مهمان */}
      {!user && showAuthBanner && (
        <div className="w-full bg-[#7A3550] text-white text-[11px] sm:text-xs py-2 px-4">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2">
            <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 flex-1 text-center">
              <Sparkles className="h-3.5 w-3.5 text-[#FBDDE5] shrink-0" />
              <span>هنوز توی نرمی‌شاپ ثبت‌نام نکردی؟</span>
              <Link
                href="/account?tab=register"
                className="font-bold underline decoration-[#FBDDE5] underline-offset-4 hover:text-[#FBDDE5]"
              >
                ثبت‌نام سریع
              </Link>
              <span className="opacity-60">|</span>
              <span>حساب داری؟</span>
              <Link
                href="/account?tab=login"
                className="rounded-full bg-[#EF7FA3] px-2.5 py-0.5 font-bold text-white hover:bg-[#D9648A] transition-colors"
              >
                وارد حسابت شو
              </Link>
            </div>
            <button
              type="button"
              onClick={() => setShowAuthBanner(false)}
              aria-label="بستن نوار"
              className="rounded-full p-0.5 hover:bg-white/15 cursor-pointer shrink-0"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 ${
          isScrolled
            ? "bg-[#FFF9F9]/95 backdrop-blur-md shadow-narmi py-3"
            : "bg-[#FFF9F9]/85 backdrop-blur-sm py-4"
        } border-b border-[#FBDDE5]`}
      >
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* سمت راست: لوگو */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <img
              src="/images/logo.png"
              alt="لوگوی نرمی شاپ"
              className="h-10 w-10 rounded-2xl object-cover shadow-narmi transition-transform duration-300 group-hover:scale-105"
            />
            <span
              style={{ fontFamily: "var(--font-quicksand)" }}
              className="text-lg sm:text-xl font-bold tracking-tight text-[#EF7FA3] whitespace-nowrap"
            >
              Narmi Shop
            </span>
          </Link>

          {/* وسط: ۴ گزینه اصلی منوی سایت */}
          <nav className="hidden lg:flex items-center gap-7 text-[14px] font-semibold text-[#5A4A50] whitespace-nowrap">
            <Link href="/" className="transition-colors hover:text-[#EF7FA3]">
              خانه
            </Link>

            <div
              ref={dropdownRef}
              className="relative"
              onMouseEnter={() => setIsDesktopCatOpen(true)}
              onMouseLeave={() => setIsDesktopCatOpen(false)}
            >
              <button
                type="button"
                onClick={() => setIsDesktopCatOpen((prev) => !prev)}
                className="flex items-center gap-1 transition-colors hover:text-[#EF7FA3] cursor-pointer py-2"
              >
                <span>دسته‌بندی محصولات</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    isDesktopCatOpen ? "rotate-180 text-[#EF7FA3]" : ""
                  }`}
                />
              </button>

              {isDesktopCatOpen && (
                <div className="absolute right-0 top-full pt-1 w-60 z-50 animate-narmi-pop">
                  <div className="rounded-2xl bg-[#FFF9F9] p-2 shadow-xl border border-[#FBDDE5]">
                    <Link
                      href="/products"
                      onClick={() => setIsDesktopCatOpen(false)}
                      className="block rounded-xl px-4 py-2.5 text-xs font-bold text-[#7A3550] hover:bg-[#FFF1F3] transition-colors border-b border-[#FBDDE5]/60 mb-1"
                    >
                      همه محصولات
                    </Link>
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/products?category=${cat.slug}`}
                        onClick={() => setIsDesktopCatOpen(false)}
                        className="flex items-center justify-between rounded-xl px-4 py-2.5 text-xs font-semibold text-[#5A4A50] hover:bg-[#FBDDE5]/60 hover:text-[#7A3550] transition-colors"
                      >
                        <span>{cat.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/size-guide"
              className="transition-colors hover:text-[#EF7FA3]"
            >
              راهنمای سایز
            </Link>

            <Link
              href="/about"
              className="transition-colors hover:text-[#EF7FA3]"
            >
              درباره ما و قوانین
            </Link>
          </nav>

          {/* سمت چپ: جستجو، ورود / ثبت‌نام، علاقه‌مندی و سبد خرید */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div ref={searchBoxRef} className="relative hidden xl:block">
              <form
                action="/products"
                className="flex items-center rounded-xl bg-[#FFF1F3] px-3 py-2 border border-[#FBDDE5] focus-within:border-[#EF7FA3] transition-colors"
              >
                <input
                  type="text"
                  name="q"
                  value={searchQuery}
                  onFocus={() => {
                    ensureProductsLoaded();
                    setIsSearchOpen(true);
                  }}
                  onChange={(e) => {
                    ensureProductsLoaded();
                    setSearchQuery(e.target.value);
                    setIsSearchOpen(true);
                  }}
                  placeholder="جستجو در محصولات..."
                  autoComplete="off"
                  className="w-40 bg-transparent text-xs text-[#5A4A50] placeholder:text-[#75646B] focus:outline-none"
                />
                <button
                  type="submit"
                  title="جستجو"
                  aria-label="جستجو"
                  className="text-[#7A3550] hover:text-[#EF7FA3] transition-colors cursor-pointer"
                >
                  <Search className="h-4 w-4" />
                </button>
              </form>

              {isSearchOpen && trimmedQuery.length >= 2 && (
                <div className="absolute left-0 top-full mt-2 w-80 rounded-2xl bg-[#FFF9F9] p-2.5 shadow-2xl border border-[#FBDDE5] z-50 space-y-1.5 animate-narmi-pop">
                  {liveResults.length === 0 ? (
                    <p className="p-3 text-center text-xs text-[#75646B]">
                      محصولی با این عبارت پیدا نشد 🌸
                    </p>
                  ) : (
                    <>
                      {liveResults.map((item) => (
                        <Link
                          key={item.id}
                          href={`/product/${item.slug}`}
                          onClick={() => setIsSearchOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl p-2 hover:bg-[#FFF1F3] transition-colors"
                        >
                          <img
                            src={item.images[0] || "/images/logo.png"}
                            alt={item.title}
                            className="h-10 w-9 rounded-lg object-cover bg-[#FBDDE5]/40 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-[#7A3550] truncate">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-[#75646B]">
                              {item.categoryName} —{" "}
                              {formatPrice(item.variants[0]?.price || 0)}
                            </p>
                          </div>
                        </Link>
                      ))}
                      <Link
                        href={`/products?q=${encodeURIComponent(searchQuery.trim())}`}
                        onClick={() => setIsSearchOpen(false)}
                        className="block rounded-xl bg-[#FBDDE5]/70 py-2 text-center text-xs font-bold text-[#7A3550] hover:bg-[#EF7FA3] hover:text-white transition-colors"
                      >
                        مشاهده همه نتایج
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* دکمه واضح ورود / ثبت‌نام یا نام کاربر */}
            <Link
              href="/account"
              title={user ? "حساب کاربری من" : "ورود / ثبت‌نام"}
              className="group relative hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[#FBDDE5] bg-[#FFF1F3] px-3 py-2 text-xs font-bold text-[#7A3550] hover:bg-[#FBDDE5] transition-colors whitespace-nowrap"
            >
              <User className="h-4 w-4 text-[#EF7FA3]" />
              <span>{user ? `سلام، ${firstName}` : "ورود / ثبت‌نام"}</span>
            </Link>

            {/* علاقه‌مندی‌ها */}
            <Link
              href="/account?section=wishlist"
              title="علاقه‌مندی‌ها"
              aria-label="علاقه‌مندی‌ها"
              className="group relative flex h-10 w-10 items-center justify-center rounded-xl text-[#7A3550] hover:bg-[#FBDDE5]/60 transition-colors"
            >
              <Heart className="h-5 w-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#EF7FA3] px-1 text-[11px] font-bold text-white">
                  {toPersianDigits(wishlist.length)}
                </span>
              )}
              <span className="pointer-events-none absolute top-full mt-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#7A3550] px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 shadow-md transition-opacity duration-200 group-hover:opacity-100 z-50">
                علاقه‌مندی‌ها
              </span>
            </Link>

            {/* سبد خرید */}
            <button
              type="button"
              onClick={openCart}
              title="سبد خرید"
              aria-label="سبد خرید"
              className="group relative flex h-10 w-10 items-center justify-center rounded-xl text-[#7A3550] hover:bg-[#FBDDE5]/60 transition-colors cursor-pointer"
            >
              <ShoppingBag className="h-5 w-5" />
              <span className="absolute top-1 right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#EF7FA3] px-1 text-xs font-bold text-white">
                {toPersianDigits(totalCount)}
              </span>
              <span className="pointer-events-none absolute top-full mt-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#7A3550] px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 shadow-md transition-opacity duration-200 group-hover:opacity-100 z-50">
                سبد خرید
              </span>
            </button>

            {/* دکمه منوی موبایل */}
            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              title="منو"
              aria-label="باز کردن منو"
              className="flex lg:hidden h-10 items-center gap-1.5 rounded-xl bg-[#FBDDE5]/70 px-3 text-sm font-semibold text-[#7A3550] hover:bg-[#FBDDE5] transition-colors cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* منوی کشویی موبایل */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            onClick={() => setIsDrawerOpen(false)}
            className="fixed inset-0 bg-[#5A4A50]/40 backdrop-blur-xs animate-narmi-fade"
          />

          <aside className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col justify-between bg-[#FFF9F9] p-5 shadow-2xl overflow-y-auto animate-narmi-drawer-right">
            <div>
              <div className="flex items-center justify-between border-b border-[#FBDDE5] pb-4">
                <span className="text-lg font-bold text-[#7A3550]">
                  منوی نرمی‌شاپ
                </span>
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  aria-label="بستن منو"
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF1F3] text-[#7A3550]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form action="/products" className="mt-4">
                <div className="flex items-center rounded-xl bg-[#FFF1F3] px-3 py-2.5 border border-[#FBDDE5]">
                  <input
                    type="text"
                    name="q"
                    placeholder="جستجو در محصولات..."
                    className="w-full bg-transparent text-sm text-[#5A4A50] placeholder:text-[#75646B] focus:outline-none"
                  />
                  <Search className="h-4 w-4 text-[#7A3550]" />
                </div>
              </form>

              <ul className="mt-5 space-y-2 text-[15px] font-semibold">
                <li>
                  <Link
                    href="/"
                    onClick={() => setIsDrawerOpen(false)}
                    className="block rounded-xl px-3 py-2.5 hover:bg-[#FFF1F3] text-[#5A4A50]"
                  >
                    خانه
                  </Link>
                </li>

                <li>
                  <button
                    type="button"
                    onClick={() => setIsCatAccordionOpen(!isCatAccordionOpen)}
                    className="flex w-full items-center justify-between rounded-xl bg-[#FFF1F3] px-3 py-2.5 text-[#7A3550]"
                  >
                    <span>دسته‌بندی محصولات</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        isCatAccordionOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isCatAccordionOpen && (
                    <ul className="mt-1.5 space-y-1 pr-4 border-r-2 border-[#FBDDE5]">
                      <li>
                        <Link
                          href="/products"
                          onClick={() => setIsDrawerOpen(false)}
                          className="block rounded-lg px-3 py-2 text-sm font-bold text-[#7A3550]"
                        >
                          همه محصولات
                        </Link>
                      </li>
                      {categories.map((cat) => (
                        <li key={cat.id}>
                          <Link
                            href={`/products?category=${cat.slug}`}
                            onClick={() => setIsDrawerOpen(false)}
                            className="block rounded-lg px-3 py-2 text-sm font-normal text-[#5A4A50]"
                          >
                            {cat.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>

                <li>
                  <Link
                    href="/size-guide"
                    onClick={() => setIsDrawerOpen(false)}
                    className="block rounded-xl px-3 py-2.5 hover:bg-[#FFF1F3] text-[#5A4A50]"
                  >
                    راهنمای سایز
                  </Link>
                </li>
                <li>
                  <Link
                    href="/about"
                    onClick={() => setIsDrawerOpen(false)}
                    className="block rounded-xl px-3 py-2.5 hover:bg-[#FFF1F3] text-[#5A4A50]"
                  >
                    درباره ما و قوانین
                  </Link>
                </li>
              </ul>
            </div>

            <div className="mt-6 border-t border-[#FBDDE5] pt-4 space-y-3">
              <Link
                href="/account"
                onClick={() => setIsDrawerOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#EF7FA3] py-3 text-sm font-bold text-white shadow-narmi"
              >
                <User className="h-4 w-4" />
                <span>{user ? `حساب من (${firstName})` : "ورود / ثبت‌نام"}</span>
              </Link>

              <div className="flex items-center justify-between text-xs text-[#5A4A50] pt-1">
                <a
                  href={`tel:${STORE_CONFIG.supportPhoneTel}`}
                  className="font-semibold hover:text-[#EF7FA3]"
                >
                  پشتیبانی: {STORE_CONFIG.supportPhone}
                </a>
                <div className="flex items-center gap-2">
                  <a
                    href={`https://t.me/${STORE_CONFIG.telegramHandle}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="تلگرام نرمی‌شاپ"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EFF8FE] text-[#229ED9]"
                  >
                    <TelegramIcon className="h-4 w-4" />
                  </a>
                  <a
                    href={`https://ble.ir/${STORE_CONFIG.baleChannelHandle}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="کانال بله نرمی‌شاپ"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E8FAF4] text-[#0FA978]"
                  >
                    <BaleIcon className="h-4 w-4" />
                  </a>
                  <a
                    href={`https://instagram.com/${STORE_CONFIG.instagramHandle}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="اینستاگرام نرمی‌شاپ"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FBDDE5] text-[#E1306C]"
                  >
                    <InstagramIcon className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}