"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { SlidersHorizontal, X, ChevronLeft, ChevronRight } from "lucide-react";
import Header from "@/components/layout/Header";
import { TrustBar, Footer } from "@/components/layout/TrustBarAndFooter";
import ProductCard from "@/components/product/ProductCard";
import { CategoryItem, ProductItem } from "@/data/mockData";
import { useCart } from "@/context/CartContext";
import { toPersianDigits } from "@/lib/utils";

interface ProductsClientProps {
  initialProducts: ProductItem[];
  initialCategories: CategoryItem[];
}

const PAGE_SIZE = 12;

export default function ProductsClient({
  initialProducts,
  initialCategories,
}: ProductsClientProps) {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "all";
  const initialQuery = searchParams.get("q") || "";
  const initialSort = searchParams.get("sort") || "popular";

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedSize, setSelectedSize] = useState<string>("all");
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>(initialSort);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [currentPage, setCurrentPage] = useState(1);

  const { addToCart } = useCart();

  useEffect(() => {
    setSelectedCategory(searchParams.get("category") || "all");
    setSearchQuery(searchParams.get("q") || "");
    const sortParam = searchParams.get("sort");
    if (sortParam) setSortBy(sortParam);
    setCurrentPage(1);
  }, [searchParams]);

  const currentCatObj = initialCategories.find(
    (c) => c.slug === selectedCategory
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const minP = minPrice !== "" ? Math.max(0, Number(minPrice) || 0) : null;
    const maxP = maxPrice !== "" ? Math.max(0, Number(maxPrice) || 0) : null;

    return initialProducts
      .filter((p) => {
        if (selectedCategory !== "all" && p.categorySlug !== selectedCategory) {
          return false;
        }
        if (onlyInStock && !p.variants.some((v) => v.stock > 0)) {
          return false;
        }
        if (
          selectedSize !== "all" &&
          !p.variants.some((v) => v.size === selectedSize && v.stock > 0)
        ) {
          return false;
        }
        if (minP !== null || maxP !== null) {
          const prodMin =
            p.variants.length > 0
              ? Math.min(...p.variants.map((v) => v.price))
              : 0;
          if (minP !== null && prodMin < minP) return false;
          if (maxP !== null && prodMin > maxP) return false;
        }
        if (q !== "") {
          const hay =
            `${p.title} ${p.shortDesc} ${p.description} ${p.categoryName} ${p.material}`.toLowerCase();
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

        if (sortBy === "newest") return 0; // سرور به ترتیب جدیدترین مرتب کرده است
        if (sortBy === "cheapest") return priceA - priceB;
        if (sortBy === "expensive") return priceB - priceA;
        if (sortBy === "discount") {
          const maxDiscA = Math.max(
            0,
            ...a.variants.map((v) =>
              v.originalPrice && v.originalPrice > v.price
                ? v.originalPrice - v.price
                : 0
            )
          );
          const maxDiscB = Math.max(
            0,
            ...b.variants.map((v) =>
              v.originalPrice && v.originalPrice > v.price
                ? v.originalPrice - v.price
                : 0
            )
          );
          return maxDiscB - maxDiscA;
        }
        return b.rating - a.rating;
      });
  }, [
    initialProducts,
    selectedCategory,
    selectedSize,
    onlyInStock,
    minPrice,
    maxPrice,
    sortBy,
    searchQuery,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = filteredProducts.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const hasActiveFilters =
    selectedCategory !== "all" ||
    selectedSize !== "all" ||
    onlyInStock ||
    minPrice !== "" ||
    maxPrice !== "" ||
    searchQuery !== "";

  const resetFilters = () => {
    setSelectedCategory("all");
    setSelectedSize("all");
    setOnlyInStock(false);
    setMinPrice("");
    setMaxPrice("");
    setSearchQuery("");
    setSortBy("popular");
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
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
            {currentCatObj
              ? currentCatObj.name
              : "کلکسیون لباس‌های راحتی نرمی‌شاپ"}
          </h1>
          <p className="mt-1 text-sm text-[#5A4A50]">
            {currentCatObj
              ? currentCatObj.description
              : "انتخابی لطیف و آرامش‌بخش برای تمام لحظه‌های حضور در خانه"}
          </p>
        </div>

        <div className="rounded-[20px] bg-[#FFF9F9] p-4 shadow-narmi border border-[#FBDDE5] mb-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7A3550]">
                <SlidersHorizontal className="h-4 w-4 text-[#EF7FA3]" />
                فیلترها:
              </span>

              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-xl bg-[#FFF1F3] px-3 py-2 text-xs font-semibold text-[#5A4A50] border border-[#FBDDE5] focus:outline-none"
              >
                <option value="all">همه دسته‌ها</option>
                {initialCategories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>

              <select
                value={selectedSize}
                onChange={(e) => {
                  setSelectedSize(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-xl bg-[#FFF1F3] px-3 py-2 text-xs font-semibold text-[#5A4A50] border border-[#FBDDE5] focus:outline-none"
              >
                <option value="all">همه سایزها</option>
                <option value="S">سایز S</option>
                <option value="M">سایز M</option>
                <option value="L">سایز L</option>
                <option value="XL">سایز XL</option>
                <option value="فری‌سایز">فری‌سایز</option>
              </select>

              <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF1F3] px-3 py-2 text-xs font-semibold text-[#7A3550] border border-[#FBDDE5] cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyInStock}
                  onChange={(e) => {
                    setOnlyInStock(e.target.checked);
                    setCurrentPage(1);
                  }}
                  className="accent-[#EF7FA3]"
                />
                <span>فقط کالاهای موجود</span>
              </label>

              {hasActiveFilters && (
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
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-xl bg-[#FFF1F3] px-3 py-2 text-xs font-semibold text-[#5A4A50] border border-[#FBDDE5] focus:outline-none"
              >
                <option value="popular">مرتب‌سازی: محبوب‌ترین</option>
                <option value="newest">جدیدترین</option>
                <option value="discount">بیشترین تخفیف</option>
                <option value="cheapest">ارزان‌ترین</option>
                <option value="expensive">گران‌ترین</option>
              </select>
            </div>
          </div>

          {/* ردیف دوم فیلتر: جستجو و بازه قیمت */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-2.5 pt-2 border-t border-[#FBDDE5]/60 text-xs">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="جستجو در عنوان یا توضیحات..."
              className="col-span-2 sm:flex-1 sm:min-w-[200px] rounded-xl bg-[#FFF1F3] px-3 py-2 border border-[#FBDDE5] focus:border-[#EF7FA3] focus:outline-none"
            />
            <input
              type="number"
              min={0}
              value={minPrice}
              onChange={(e) => {
                setMinPrice(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="حداقل قیمت (تومان)"
              className="w-full sm:w-40 rounded-xl bg-[#FFF1F3] px-3 py-2 border border-[#FBDDE5] focus:border-[#EF7FA3] focus:outline-none"
            />
            <input
              type="number"
              min={0}
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="حداکثر قیمت (تومان)"
              className="w-full sm:w-40 rounded-xl bg-[#FFF1F3] px-3 py-2 border border-[#FBDDE5] focus:border-[#EF7FA3] focus:outline-none"
            />
          </div>
        </div>

        {paginatedProducts.length === 0 ? (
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
          <>
            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
              {paginatedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={addToCart}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => {
                    setCurrentPage((p) => Math.max(1, p - 1));
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF9F9] border border-[#FBDDE5] text-[#7A3550] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                {Array.from({ length: totalPages }).map((_, idx) => {
                  const pNum = idx + 1;
                  return (
                    <button
                      key={pNum}
                      type="button"
                      onClick={() => {
                        setCurrentPage(pNum);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className={`h-9 min-w-9 rounded-xl px-3 text-xs font-bold cursor-pointer ${
                        safePage === pNum
                          ? "bg-[#EF7FA3] text-white"
                          : "bg-[#FFF9F9] text-[#7A3550] border border-[#FBDDE5]"
                      }`}
                    >
                      {toPersianDigits(pNum)}
                    </button>
                  );
                })}
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => {
                    setCurrentPage((p) => Math.min(totalPages, p + 1));
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF9F9] border border-[#FBDDE5] text-[#7A3550] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        )}

        <TrustBar />
      </main>
      <Footer initialCategories={initialCategories} />
    </div>
  );
}
