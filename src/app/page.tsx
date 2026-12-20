"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Sparkles, ChevronLeft } from "lucide-react";
import Header from "@/components/layout/Header";
import { TrustBar, Footer } from "@/components/layout/TrustBarAndFooter";
import ProductCard from "@/components/product/ProductCard";
import {
  CATEGORIES,
  PRODUCTS,
  ProductItem,
  CategoryItem,
} from "@/data/mockData";
import { useCart } from "@/context/CartContext";
import { formatPrice, toPersianDigits } from "@/lib/utils";

export default function HomePage() {
  const { addToCart, storeSettings } = useCart();
  const [products, setProducts] = useState<ProductItem[]>(PRODUCTS);
  const [categories, setCategories] = useState<CategoryItem[]>(CATEGORIES);

  useEffect(() => {
    fetch("/api/products")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setProducts(data);
      })
      .catch(() => {});

    fetch("/api/categories")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setCategories(data);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        {/* بخش ۱: هیرو (Hero Section) */}
        <section className="mx-auto w-[94%] max-w-[1440px] pt-6">
          <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-l from-[#FFF9F9] via-[#FFF1F3] to-[#FBDDE5] p-6 sm:p-10 lg:p-14 shadow-narmi border border-[#FBDDE5]">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2">
              <div className="space-y-5 text-right">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBDDE5] px-3.5 py-1.5 text-xs font-bold text-[#7A3550]">
                  <Sparkles className="h-3.5 w-3.5 text-[#EF7FA3]" />
                  کلکسیون جدید نرمی‌شاپ
                </span>
                <h1 className="text-2xl sm:text-4xl font-bold leading-tight text-[#7A3550]">
                  نرمی و راحتی واقعی در خانه
                </h1>
                <p className="text-[15px] leading-7 text-[#5A4A50] max-w-md">
                  لباس‌های راحتی و خواب دخترانه و زنانه با پارچه‌های پنبه‌ای لطیف،
                  طراحی آزاد و رنگ‌های آرامش‌بخش برای روزهای زیبای شما در خانه.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href="/products"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#EF7FA3] px-6 py-3.5 text-sm font-bold text-white shadow-narmi transition-all hover:bg-[#D9648A] hover:-translate-y-0.5"
                  >
                    <span>مشاهده و خرید کلکسیون</span>
                    <ChevronLeft className="h-4 w-4" />
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <span className="rounded-full bg-[#FFF9F9] px-3.5 py-1.5 text-xs font-semibold text-[#7A3550] border border-[#FBDDE5]">
                    {toPersianDigits(storeSettings.firstOrderDiscountPct)}٪ تخفیف
                    خرید اول
                  </span>
                  <span className="rounded-full bg-[#FFF9F9] px-3.5 py-1.5 text-xs font-semibold text-[#7A3550] border border-[#FBDDE5]">
                    ارسال رایگان بالای{" "}
                    {formatPrice(storeSettings.freeShippingThreshold)}
                  </span>
                </div>
              </div>

              {/* تصویر هیرو از پوشه public/images/hero.jpg */}
              <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
                <div className="aspect-[16/10] overflow-hidden rounded-[20px] bg-gradient-to-tr from-[#FBDDE5] to-[#FFF9F9] shadow-narmi border border-[#FBDDE5]">
                  <img
                    src="/images/hero.jpg"
                    alt="نرمی و راحتی واقعی در خانه"
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* بخش ۲: دسته‌بندی‌ها */}
        <section className="mx-auto w-[94%] max-w-[1440px] mt-12">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/products?category=${cat.slug}`}
                className="group flex flex-col items-center rounded-[20px] bg-[#FFF9F9] p-5 text-center shadow-narmi transition-all duration-300 hover:-translate-y-1 hover:shadow-narmi-hover border border-[#FBDDE5]/70"
              >
                <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#FFF1F3] to-[#FBDDE5] p-1 border-2 border-[#FBDDE5] transition-transform duration-300 group-hover:scale-105">
                  <img
                    src={cat.image || "/images/logo.png"}
                    alt={cat.name}
                    className="h-full w-full rounded-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = "/images/logo.png";
                    }}
                  />
                </div>
                <h2 className="mt-3 text-[15px] font-bold text-[#7A3550] group-hover:text-[#EF7FA3] transition-colors">
                  {cat.name}
                </h2>
              </Link>
            ))}
          </div>
        </section>

        {/* بخش ۳: پرفروش‌ترین‌های این هفته */}
        <section className="mx-auto w-[94%] max-w-[1440px] mt-14">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-bold text-[#7A3550]">
              پرفروش‌ترین‌های این هفته
            </h2>
            <Link
              href="/products"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#EF7FA3] hover:text-[#D9648A]"
            >
              <span>مشاهده همه</span>
              <ChevronLeft className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={addToCart}
              />
            ))}
          </div>
        </section>

        <TrustBar />
      </main>

      <Footer />
    </div>
  );
}