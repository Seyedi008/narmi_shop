"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Clock,
  Search,
  Sparkles,
  ChevronLeft,
  Tag,
} from "lucide-react";
import Header from "@/components/layout/Header";
import { Footer, TrustBar } from "@/components/layout/TrustBarAndFooter";
import { BlogPostItem } from "@/lib/home-types";
import { formatPersianDate, toPersianDigits } from "@/lib/utils";

interface BlogListClientProps {
  initialPosts: BlogPostItem[];
}

export default function BlogListClient({ initialPosts }: BlogListClientProps) {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const categories = useMemo(() => {
    const set = new Set<string>();
    initialPosts.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ["all", ...Array.from(set)];
  }, [initialPosts]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return initialPosts.filter((post) => {
      if (selectedCategory !== "all" && post.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return `${post.title} ${post.excerpt} ${post.category}`
        .toLowerCase()
        .includes(q);
    });
  }, [initialPosts, selectedCategory, searchQuery]);

  const featuredPost =
    selectedCategory === "all" && !searchQuery.trim()
      ? filteredPosts.find((p) => p.isFeatured) || filteredPosts[0]
      : null;

  const listPosts = featuredPost
    ? filteredPosts.filter((p) => p.id !== featuredPost.id)
    : filteredPosts;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 mx-auto w-[94%] max-w-[1440px] py-8 space-y-8">
        {/* بنر بالای مجله */}
        <section className="rounded-[24px] bg-gradient-to-l from-[#FFF9F9] via-[#FFF1F3] to-[#FBDDE5]/70 p-6 sm:p-10 shadow-narmi border border-[#FBDDE5]">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-bold text-[#7A3550] shadow-xs border border-[#FBDDE5]">
              <BookOpen className="h-3.5 w-3.5 text-[#EF7FA3]" />
              <span>مجله و راهنمای استایل نرمی‌شاپ</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#7A3550]">
              راهنمای انتخاب پارچه، سایزبندی و مراقبت از لباس راحتی
            </h1>
            <p className="text-sm leading-7 text-[#5A4A50]">
              مقالات کاربردی درباره شناخت جنس‌های نخ‌پنبه، اسپان، کتان و بوگاتی،
              نحوه شستشوی بدون آبرفت و انتخاب ست‌های راحت و شیک برای خانه.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-[#EF7FA3] text-white shadow-narmi"
                      : "bg-white text-[#7A3550] border border-[#FBDDE5] hover:border-[#EF7FA3]"
                  }`}
                >
                  {cat === "all" ? "همه مطالب" : cat}
                </button>
              ))}
            </div>

            <div className="flex items-center rounded-xl bg-white px-3 py-2 border border-[#FBDDE5] w-full sm:w-64">
              <Search className="h-4 w-4 text-[#75646B] ml-2 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجو در مقالات..."
                className="w-full bg-transparent text-xs text-[#5A4A50] focus:outline-none"
              />
            </div>
          </div>
        </section>

        {filteredPosts.length === 0 ? (
          <div className="rounded-[24px] bg-[#FFF9F9] p-12 text-center shadow-narmi border border-[#FBDDE5] space-y-3">
            <Sparkles className="h-8 w-8 mx-auto text-[#EF7FA3]" />
            <h2 className="text-base font-bold text-[#7A3550]">
              هنوز مقاله‌ای در این بخش منتشر نشده است
            </h2>
            <p className="text-xs text-[#75646B]">
              به‌زودی جدیدترین راهنماهای انتخاب پارچه و استایل خانگی اینجا قرار
              می‌گیرند 🌸
            </p>
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF7FA3] px-5 py-2.5 text-xs font-bold text-white shadow-narmi"
            >
              <span>مشاهده محصولات فروشگاه</span>
              <ChevronLeft className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {/* مقاله ویژه */}
            {featuredPost && (
              <Link
                href={`/blog/${featuredPost.slug}`}
                className="group grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-[24px] bg-[#FFF9F9] p-5 sm:p-6 shadow-narmi border border-[#FBDDE5] hover:border-[#EF7FA3] transition-all"
              >
                <div className="lg:col-span-5 aspect-[16/10] lg:aspect-auto overflow-hidden rounded-[18px] bg-[#FFF1F3]">
                  <img
                    src={featuredPost.coverImage || "/images/hero.jpg"}
                    alt={featuredPost.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => {
                      e.currentTarget.src = "/images/logo.png";
                    }}
                  />
                </div>
                <div className="lg:col-span-7 flex flex-col justify-between space-y-4 py-1">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full bg-[#EF7FA3] px-3 py-0.5 font-bold text-white">
                        پیشنهاد ویژه
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF1F3] px-3 py-0.5 font-semibold text-[#7A3550] border border-[#FBDDE5]">
                        <Tag className="h-3 w-3 text-[#EF7FA3]" />
                        {featuredPost.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#75646B]">
                        <Clock className="h-3.5 w-3.5" />
                        {toPersianDigits(featuredPost.readingTime)} دقیقه مطالعه
                      </span>
                    </div>

                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#7A3550] group-hover:text-[#EF7FA3] transition-colors leading-snug">
                      {featuredPost.title}
                    </h2>
                    <p className="text-sm leading-7 text-[#5A4A50] line-clamp-3">
                      {featuredPost.excerpt}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-[#FBDDE5]/70">
                    <span className="text-[#75646B]">
                      {featuredPost.authorName} •{" "}
                      {formatPersianDate(featuredPost.createdAt)}
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold text-[#EF7FA3]">
                      <span>مطالعه مقاله</span>
                      <ChevronLeft className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </Link>
            )}

            {/* گرید سایر مقالات */}
            {listPosts.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {listPosts.map((post) => (
                  <Link
                    key={post.id}
                    href={`/blog/${post.slug}`}
                    className="group flex flex-col justify-between rounded-[22px] bg-[#FFF9F9] p-4 shadow-narmi border border-[#FBDDE5] hover:border-[#EF7FA3] narmi-card-lift hover:-translate-y-1"
                  >
                    <div>
                      <div className="aspect-[16/10] overflow-hidden rounded-[16px] bg-[#FFF1F3]">
                        <img
                          src={post.coverImage || "/images/hero.jpg"}
                          alt={post.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          onError={(e) => {
                            e.currentTarget.src = "/images/logo.png";
                          }}
                        />
                      </div>

                      <div className="mt-3.5 space-y-2">
                        <div className="flex items-center justify-between text-[11px] text-[#75646B]">
                          <span className="rounded-full bg-[#FFF1F3] px-2.5 py-0.5 font-bold text-[#7A3550] border border-[#FBDDE5]">
                            {post.category}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {toPersianDigits(post.readingTime)} دقیقه
                          </span>
                        </div>

                        <h3 className="text-base font-bold text-[#7A3550] group-hover:text-[#EF7FA3] transition-colors line-clamp-2 leading-snug">
                          {post.title}
                        </h3>

                        <p className="text-xs leading-6 text-[#5A4A50] line-clamp-3">
                          {post.excerpt}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#FBDDE5]/70 flex items-center justify-between text-[11px]">
                      <span className="text-[#75646B]">
                        {formatPersianDate(post.createdAt)}
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-[#EF7FA3]">
                        <span>ادامه مطلب</span>
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        <TrustBar />
      </main>

      <Footer />
    </div>
  );
}
