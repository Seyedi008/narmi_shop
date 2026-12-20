"use client";

import React from "react";
import Link from "next/link";
import { Sparkles, ChevronLeft, Tag, Star, CheckCircle2 } from "lucide-react";
import Header from "@/components/layout/Header";
import { TrustBar, Footer } from "@/components/layout/TrustBarAndFooter";
import ProductCard from "@/components/product/ProductCard";
import { CategoryItem, ProductItem } from "@/data/mockData";
import { StoreSettingsData, ProductReviewPublic } from "@/lib/store-data";
import { useCart } from "@/context/CartContext";
import { formatPrice, toPersianDigits } from "@/lib/utils";

interface HomeClientProps {
  products: ProductItem[];
  categories: CategoryItem[];
  settings: StoreSettingsData;
  featuredReviews: Array<
    ProductReviewPublic & { productTitle: string; productSlug: string }
  >;
}

export default function HomeClient({
  products,
  categories,
  settings,
  featuredReviews,
}: HomeClientProps) {
  const { addToCart } = useCart();

  // پرفروش‌ترین / محبوب‌ترین
  const popularProducts = [...products]
    .sort((a, b) => b.rating * 10 + b.reviewCount - (a.rating * 10 + a.reviewCount))
    .slice(0, 4);

  // محصولات تخفیف‌دار
  const discountedProducts = products
    .filter((p) =>
      p.variants.some((v) => v.originalPrice && v.originalPrice > v.price && v.stock > 0)
    )
    .slice(0, 4);

  // جدیدترین‌ها (ترتیب پیش‌فرض از جدیدترین createdAt در سرور است)
  const newestProducts = products.slice(0, 4);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        {/* بخش ۱: هیرو داینامیک */}
        <section className="mx-auto w-[94%] max-w-[1440px] pt-6">
          <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-l from-[#FFF9F9] via-[#FFF1F3] to-[#FBDDE5] p-6 sm:p-10 lg:p-14 shadow-narmi border border-[#FBDDE5]">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2">
              <div className="space-y-5 text-right">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBDDE5] px-3.5 py-1.5 text-xs font-bold text-[#7A3550]">
                  <Sparkles className="h-3.5 w-3.5 text-[#EF7FA3]" />
                  {settings.heroBadge}
                </span>
                <h1 className="text-2xl sm:text-4xl font-bold leading-tight text-[#7A3550]">
                  {settings.heroTitle}
                </h1>
                <p className="text-[15px] leading-7 text-[#5A4A50] max-w-md">
                  {settings.heroSubtitle}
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
                    {toPersianDigits(settings.firstOrderDiscountPct)}٪ تخفیف
                    خرید اول
                  </span>
                  <span className="rounded-full bg-[#FFF9F9] px-3.5 py-1.5 text-xs font-semibold text-[#7A3550] border border-[#FBDDE5]">
                    ارسال رایگان بالای{" "}
                    {formatPrice(settings.freeShippingThreshold)}
                  </span>
                </div>
              </div>

              <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
                <div className="aspect-[16/10] overflow-hidden rounded-[20px] bg-gradient-to-tr from-[#FBDDE5] to-[#FFF9F9] shadow-narmi border border-[#FBDDE5]">
                  <img
                    src={settings.heroImage || "/images/hero.jpg"}
                    alt={settings.heroTitle}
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
        {categories.length > 0 && (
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
        )}

        {/* بخش ۳: جدیدترین محصولات */}
        {newestProducts.length > 0 && (
          <section className="mx-auto w-[94%] max-w-[1440px] mt-14">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-bold text-[#7A3550]">
                جدیدترین‌های نرمی‌شاپ
              </h2>
              <Link
                href="/products?sort=newest"
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#EF7FA3] hover:text-[#D9648A]"
              >
                <span>مشاهده همه</span>
                <ChevronLeft className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {newestProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={addToCart}
                />
              ))}
            </div>
          </section>
        )}

        {/* بخش ۴: پیشنهادهای شگفت‌انگیز و تخفیف‌دار */}
        {discountedProducts.length > 0 && (
          <section className="mx-auto w-[94%] max-w-[1440px] mt-14">
            <div className="rounded-[24px] bg-gradient-to-l from-[#FFF9F9] to-[#FBDDE5]/60 p-6 sm:p-8 border border-[#FBDDE5] shadow-narmi">
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Tag className="h-5 w-5 text-[#EF7FA3]" />
                  <h2 className="text-xl sm:text-2xl font-bold text-[#7A3550]">
                    تخفیف‌های ویژه
                  </h2>
                </div>
                <Link
                  href="/products?sort=discount"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#EF7FA3] hover:text-[#D9648A]"
                >
                  <span>مشاهده همه</span>
                  <ChevronLeft className="h-4 w-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {discountedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={addToCart}
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* بخش ۵: محبوب‌ترین‌ها */}
        {popularProducts.length > 0 && (
          <section className="mx-auto w-[94%] max-w-[1440px] mt-14">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-bold text-[#7A3550]">
                محبوب‌ترین‌های این هفته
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
              {popularProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={addToCart}
                />
              ))}
            </div>
          </section>
        )}

        {/* بخش ۶: تجربه و نظرات مشتریان */}
        {featuredReviews.length > 0 && (
          <section className="mx-auto w-[94%] max-w-[1440px] mt-14">
            <h2 className="text-xl sm:text-2xl font-bold text-[#7A3550] mb-6">
              تجربه مشتریان نرمی‌شاپ 💕
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featuredReviews.map((rev) => (
                <Link
                  key={rev.id}
                  href={`/product/${rev.productSlug}`}
                  className="rounded-[20px] bg-[#FFF9F9] p-5 shadow-narmi border border-[#FBDDE5] hover:border-[#EF7FA3] transition-all flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#7A3550]">
                          {rev.authorName}
                        </span>
                        {rev.isVerifiedBuyer && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#E3F4E8] px-2 py-0.5 text-[10px] font-bold text-[#2E8B57]">
                            <CheckCircle2 className="h-3 w-3" />
                            خریدار محصول
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`h-3.5 w-3.5 ${
                              s <= rev.rating
                                ? "fill-[#F2B84B] text-[#F2B84B]"
                                : "text-gray-200"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs leading-6 text-[#5A4A50] line-clamp-3">
                      {rev.comment}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#FBDDE5]/60 text-[11px] text-[#75646B]">
                    <span className="truncate font-semibold text-[#7A3550]">
                      {rev.productTitle}
                    </span>
                    <span className="text-[#EF7FA3] shrink-0">مشاهده محصول</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <TrustBar />
      </main>

      <Footer />
    </div>
  );
}
