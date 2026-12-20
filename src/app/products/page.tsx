"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { SlidersHorizontal, X } from "lucide-react";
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
import { toPersianDigits } from "@/lib/utils";

function ProductsContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "all";
  const initialQuery = searchParams.get("q") || "";

  const [allProducts, setAllProducts] = useState<ProductItem[]>(PRODUCTS);
  const [categories, setCategories] = useState<CategoryItem[]>(CATEGORIES);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedSize, setSelectedSize] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("popular");
  const [searchQuery, setSearchQuery] = useState(initialQuery);

  const { addToCart } = useCart();

  useEffect(() => {
    setSelectedCategory(searchParams.get("category") || "all");
    setSearchQuery(searchParams.get("q") || "");
  }, [searchParams]);

  useEffect(() => {
    fetch("/api/products")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setAllProducts(data);
        }
      })
      .catch(() => {});

    fetch("/api/categories")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCategories(data);
        }
      })
      .catch(() => {});
  }, []);

  const currentCatObj = categories.find((c) => c.slug === selectedCategory);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allProducts
      .filter((p) => {
        if (selectedCategory !== "all" && p.categorySlug !== selectedCategory) {
          return false;
        }
        if (
          selectedSize !== "all" &&
          !p.variants.some((v) => v.size === selectedSize && v.stock > 0)
        ) {
          return false;
        }
        if (q !== "") {
          const hay = `${p.title} ${p.shortDesc} ${p.description} ${p.categoryName}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const priceA =
          a.variants.length > 0
            ? Math.min(...a.variants.map((v) => v.price))
            : 0;
        const priceB =
          b.variants.length > 0
            ? Math.min(...b.variants.map((v) => v.price))
            : 0;
        if (sortBy === "cheapest") return priceA - priceB;
        if (sortBy === "expensive") return priceB - priceA;
        return b.rating - a.rating;
      });
  }, [allProducts, selectedCategory, selectedSize, sortBy, searchQuery]);

  const resetFilters = () => {
    setSelectedCategory("all");
    setSelectedSize("all");
    setSearchQuery("");
    setSortBy("popular");
  };

  return (
    <main className="flex-1 mx-auto w-[94%] max-w-[1440px] pt-6">
      <nav className="text-xs text-[#75646B] mb-4 flex items-center gap-1.5">
        <Link href="/" className="hover:text-[#EF7FA3]">
          خانه
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#7A3550]">
          {currentCatObj ? currentCatObj.name : "همه محصولات"}
        </span>
      </nav>

      <div className="rounded-[20px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-[#7A3550]">
          {currentCatObj ? currentCatObj.name : "کلکسیون لباس‌های راحتی نرمی‌شاپ"}
        </h1>
        <p className="mt-1 text-sm text-[#5A4A50]">
          {currentCatObj
            ? currentCatObj.description
            : "انتخابی لطیف و آرامش‌بخش برای تمام لحظه‌های حضور در خانه"}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] bg-[#FFF9F9] p-4 shadow-narmi border border-[#FBDDE5] mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7A3550]">
            <SlidersHorizontal className="h-4 w-4 text-[#EF7FA3]" />
            فیلترها:
          </span>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="rounded-xl bg-[#FFF1F3] px-3 py-2 text-xs font-semibold text-[#5A4A50] border border-[#FBDDE5] focus:outline-none"
          >
            <option value="all">همه دسته‌ها</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={selectedSize}
            onChange={(e) => setSelectedSize(e.target.value)}
            className="rounded-xl bg-[#FFF1F3] px-3 py-2 text-xs font-semibold text-[#5A4A50] border border-[#FBDDE5] focus:outline-none"
          >
            <option value="all">همه سایزها</option>
            <option value="S">سایز S</option>
            <option value="M">سایز M</option>
            <option value="L">سایز L</option>
            <option value="XL">سایز XL</option>
            <option value="فری‌سایز">فری‌سایز</option>
          </select>

          {(selectedCategory !== "all" ||
            selectedSize !== "all" ||
            searchQuery !== "") && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 rounded-full bg-[#FBDDE5] px-3 py-1.5 text-xs font-semibold text-[#7A3550] hover:bg-[#EF7FA3] hover:text-white cursor-pointer"
            >
              <span>پاک کردن فیلترها</span>
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-[#75646B]">
            {toPersianDigits(filteredProducts.length)} محصول
          </span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-xl bg-[#FFF1F3] px-3 py-2 text-xs font-semibold text-[#5A4A50] border border-[#FBDDE5] focus:outline-none"
          >
            <option value="popular">مرتب‌سازی: محبوب‌ترین</option>
            <option value="cheapest">ارزان‌ترین</option>
            <option value="expensive">گران‌ترین</option>
          </select>
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="rounded-[20px] bg-[#FFF9F9] p-12 text-center shadow-narmi border border-[#FBDDE5]">
          <p className="text-base font-bold text-[#7A3550]">
            محصولی با این فیلترها پیدا نشد 🌸
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-xl bg-[#EF7FA3] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#D9648A] cursor-pointer"
          >
            پاک کردن فیلترها
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={addToCart}
            />
          ))}
        </div>
      )}

      <TrustBar />
    </main>
  );
}

export default function ProductsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <Suspense fallback={<div className="p-10 text-center">در حال بارگذاری...</div>}>
        <ProductsContent />
      </Suspense>
      <Footer />
    </div>
  );
}
