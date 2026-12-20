"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Star,
  Check,
  Ruler,
  ShoppingBag,
  Heart,
  Truck,
  RefreshCw,
  X,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import Header from "@/components/layout/Header";
import { Footer } from "@/components/layout/TrustBarAndFooter";
import { PRODUCTS, STORE_CONFIG, ProductItem } from "@/data/mockData";
import { useCart } from "@/context/CartContext";
import { formatPrice, toPersianDigits } from "@/lib/utils";

function ProductDetailContent() {
  const params = useParams();
  const slugParam = decodeURIComponent((params?.slug as string) || "");

  const [product, setProduct] = useState<ProductItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const { addToCart, toggleWishlist, wishlist } = useCart();

  const [selectedModelName, setSelectedModelName] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [activeTab, setActiveTab] = useState<"desc" | "size" | "reviews">("desc");
  const [isSizeModalOpen, setIsSizeModalOpen] = useState(false);
  const [sizeError, setSizeError] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    fetch("/api/products")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ProductItem[] | null) => {
        const list =
          Array.isArray(data) && data.length > 0 ? data : PRODUCTS;
        const found =
          list.find((p) => p.slug === slugParam || p.id === slugParam) ||
          list[0];

        setProduct(found);
        setActiveImageIdx(0);

        const firstModel = found.variants[0]?.colorName || "";
        setSelectedModelName(firstModel);

        const modelVariants = found.variants.filter(
          (v) => v.colorName === firstModel
        );
        setSelectedSize(
          modelVariants.length > 0 ? modelVariants[0].size : ""
        );
      })
      .catch(() => {
        const fallback =
          PRODUCTS.find((p) => p.slug === slugParam || p.id === slugParam) ||
          PRODUCTS[0];
        setProduct(fallback);
      })
      .finally(() => setIsLoading(false));
  }, [slugParam]);

  if (isLoading || !product) {
    return (
      <main className="flex-1 flex items-center justify-center p-12 text-sm text-[#75646B]">
        در حال بارگذاری اطلاعات محصول...
      </main>
    );
  }

  const productImages =
    product.images && product.images.length > 0
      ? product.images
      : ["/images/logo.png"];

  // استخراج لیست یکتای مدل‌ها/لباس‌ها همراه با اندیس عکس اختصاصی هر مدل
  const uniqueModels = Array.from(
    new Map(product.variants.map((v) => [v.colorName, v])).values()
  );

  const activeModelName =
    selectedModelName || uniqueModels[0]?.colorName || "";
  const variantsForModel = product.variants.filter(
    (v) => v.colorName === activeModelName
  );

  const activeVariant =
    variantsForModel.find((v) => v.size === selectedSize) || variantsForModel[0];
  const isOutOfStock = !activeVariant || activeVariant.stock <= 0;
  const isWishlisted = wishlist.includes(product.id);

  const currentPrice = activeVariant?.price || 0;
  const originalPrice = activeVariant?.originalPrice || null;
  const hasDiscount = Boolean(originalPrice && originalPrice > currentPrice);
  const discountValue = hasDiscount ? (originalPrice as number) - currentPrice : 0;

  const handleSelectModel = (modelName: string, modelIdx: number) => {
    setSelectedModelName(modelName);
    if (productImages[modelIdx]) {
      setActiveImageIdx(modelIdx);
    }
    const nextVariants = product.variants.filter(
      (v) => v.colorName === modelName
    );
    if (
      nextVariants.length > 0 &&
      !nextVariants.some((v) => v.size === selectedSize)
    ) {
      setSelectedSize(nextVariants[0].size);
    }
  };

  const handleNextImage = () => {
    setActiveImageIdx((prev) => (prev + 1) % productImages.length);
  };

  const handlePrevImage = () => {
    setActiveImageIdx(
      (prev) => (prev - 1 + productImages.length) % productImages.length
    );
  };

  const handleAdd = () => {
    if (!selectedSize) {
      setSizeError(true);
      return;
    }
    if (isOutOfStock) return;
    setSizeError(false);
    addToCart(product, activeVariant.id, 1);
  };

  return (
    <main className="flex-1 mx-auto w-[94%] max-w-[1440px] pt-6">
      <nav className="text-xs text-[#75646B] mb-5 flex items-center gap-1.5">
        <Link href="/" className="hover:text-[#EF7FA3]">
          خانه
        </Link>
        <span>/</span>
        <Link
          href={`/products?category=${product.categorySlug}`}
          className="hover:text-[#EF7FA3]"
        >
          {product.categoryName}
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#7A3550]">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 rounded-[24px] bg-[#FFF9F9] p-6 sm:p-8 shadow-narmi border border-[#FBDDE5]">
        {/* گالری تصاویر */}
        <div className="space-y-4">
          <div className="relative aspect-[4/5] w-full max-w-md mx-auto overflow-hidden rounded-[20px] bg-gradient-to-br from-[#FFF1F3] to-[#FBDDE5] border border-[#FBDDE5]">
            <img
              src={productImages[activeImageIdx] || productImages[0]}
              alt={`${product.title} - ${activeModelName}`}
              className="h-full w-full object-cover transition-all duration-300"
              onError={(e) => {
                e.currentTarget.src = "/images/logo.png";
              }}
            />

            {productImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrevImage}
                  aria-label="تصویر قبلی"
                  className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/85 text-[#7A3550] shadow-md hover:bg-white cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNextImage}
                  aria-label="تصویر بعدی"
                  className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/85 text-[#7A3550] shadow-md hover:bg-white cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>

                <span className="absolute bottom-3 left-3 rounded-full bg-black/45 px-3 py-1 text-xs font-bold text-white backdrop-blur-xs">
                  {toPersianDigits(activeImageIdx + 1)} /{" "}
                  {toPersianDigits(productImages.length)}
                </span>
              </>
            )}
          </div>

          {productImages.length > 1 && (
            <div className="flex items-center justify-center gap-3 overflow-x-auto py-1">
              {productImages.map((imgUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setActiveImageIdx(idx);
                    if (uniqueModels[idx]) {
                      setSelectedModelName(uniqueModels[idx].colorName);
                    }
                  }}
                  className={`h-20 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-all cursor-pointer ${
                    activeImageIdx === idx
                      ? "border-[#EF7FA3] scale-105 shadow-narmi"
                      : "border-transparent opacity-65 hover:opacity-100"
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`نمای ${toPersianDigits(idx + 1)}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* اطلاعات خرید */}
        <div className="flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <span className="text-xs font-semibold text-[#75646B]">
              {product.categoryName}
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#7A3550]">
              {product.title}
            </h1>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 text-sm font-bold text-[#5A4A50]">
                <Star className="h-4 w-4 fill-[#F2B84B] text-[#F2B84B]" />
                <span>{toPersianDigits(product.rating)}</span>
                <span className="text-xs font-normal text-[#75646B]">
                  ({toPersianDigits(product.reviewCount)} نظر خریداران)
                </span>
              </div>
              {product.badge && (
                <span className="rounded-full bg-[#FBDDE5] px-3 py-0.5 text-xs font-bold text-[#7A3550]">
                  {product.badge}
                </span>
              )}
              {hasDiscount && (
                <span className="rounded-full bg-[#EF7FA3] px-3 py-0.5 text-xs font-bold text-white">
                  {formatPrice(discountValue)} تخفیف
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {hasDiscount && (
                <span className="text-base text-[#75646B] line-through">
                  {formatPrice(originalPrice as number)}
                </span>
              )}
              <span className="text-2xl font-bold text-[#7A3550]">
                {formatPrice(currentPrice)}
              </span>

              {!isOutOfStock ? (
                <span className="rounded-full bg-[#E3F4E8] px-3 py-1 text-xs font-bold text-[#2E8B57]">
                  موجود در انبار ({toPersianDigits(activeVariant.stock)} عدد)
                </span>
              ) : (
                <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-700">
                  ناموجود
                </span>
              )}
            </div>

            <p className="text-sm leading-7 text-[#5A4A50]">
              {product.shortDesc}
            </p>

            {/* انتخاب مدل / طرح لباس (با کلیک روی هر کدام عکس همان مدل نمایش داده می‌شود) */}
            <div className="pt-2">
              <span className="block text-xs font-bold text-[#7A3550] mb-2">
                انتخاب مدل / طرح لباس:
              </span>
              <div className="flex flex-wrap items-center gap-2.5">
                {uniqueModels.map((m, idx) => {
                  const isSelected = m.colorName === activeModelName;
                  return (
                    <button
                      key={m.colorName}
                      type="button"
                      onClick={() => handleSelectModel(m.colorName, idx)}
                      className={`flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold border transition-all cursor-pointer ${
                        isSelected
                          ? "border-[#EF7FA3] bg-[#FFF1F3] text-[#7A3550] shadow-sm"
                          : "border-[#FBDDE5] bg-white text-[#5A4A50] hover:border-[#EF7FA3]"
                      }`}
                    >
                      {productImages[idx] && (
                        <img
                          src={productImages[idx]}
                          alt={m.colorName}
                          className="h-6 w-6 rounded-full object-cover border border-black/10"
                        />
                      )}
                      <span>{m.colorName}</span>
                      {isSelected && <Check className="h-3.5 w-3.5 text-[#EF7FA3]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* انتخاب سایز */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-[#7A3550]">
                  انتخاب سایز:
                </span>
                <button
                  type="button"
                  onClick={() => setIsSizeModalOpen(true)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#EF7FA3] hover:text-[#D9648A] cursor-pointer"
                >
                  <Ruler className="h-3.5 w-3.5" />
                  <span>راهنمای سایز</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {variantsForModel.map((v) => {
                  const outOfStock = v.stock <= 0;
                  const isSelected = v.size === selectedSize;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      disabled={outOfStock}
                      onClick={() => {
                        setSelectedSize(v.size);
                        setSizeError(false);
                      }}
                      className={`min-w-12 rounded-xl px-4 py-2.5 text-xs font-bold border transition-all ${
                        outOfStock
                          ? "cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400 line-through"
                          : isSelected
                          ? "border-[#EF7FA3] bg-[#EF7FA3] text-white shadow-narmi cursor-pointer"
                          : "border-[#FBDDE5] bg-white text-[#7A3550] hover:border-[#EF7FA3] cursor-pointer"
                      }`}
                    >
                      {v.size}
                    </button>
                  );
                })}
              </div>

              {sizeError && (
                <p className="mt-2 text-xs font-bold text-[#D9648A]">
                  لطفاً سایز مورد نظر خود را انتخاب کنید ✨
                </p>
              )}
            </div>

            <div className="rounded-2xl bg-[#FFF1F3] p-4 text-xs space-y-1.5 border border-[#FBDDE5]">
              <p>
                <strong className="text-[#7A3550]">جنس پارچه:</strong>{" "}
                {product.material}
              </p>
              <p>
                <strong className="text-[#7A3550]">نحوه شستشو:</strong>{" "}
                {product.washCare}
              </p>
              <p>
                <strong className="text-[#7A3550]">ضمانت:</strong>{" "}
                {toPersianDigits(STORE_CONFIG.returnWindowHours)} ساعت ضمانت
                تعویض سایز پس از تحویل
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleAdd}
                disabled={isOutOfStock}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#EF7FA3] py-3.5 text-sm font-bold text-white shadow-narmi hover:bg-[#D9648A] disabled:bg-gray-300 transition-colors cursor-pointer"
              >
                <ShoppingBag className="h-5 w-5" />
                <span>
                  {isOutOfStock ? "ناموجود در انبار" : "افزودن به سبد خرید"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="افزودن به علاقه‌مندی‌ها"
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#FBDDE5] bg-white text-[#7A3550] hover:bg-[#FFF1F3] cursor-pointer"
              >
                <Heart
                  className={`h-5 w-5 ${
                    isWishlisted ? "fill-[#EF7FA3] text-[#EF7FA3]" : ""
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-center gap-4 rounded-xl bg-[#FFF1F3]/70 py-2.5 text-xs text-[#7A3550]">
              <span className="inline-flex items-center gap-1">
                <Truck className="h-4 w-4 text-[#EF7FA3]" />
                ارسال سریع با پست و تیپاکس
              </span>
              <span>|</span>
              <span className="inline-flex items-center gap-1">
                <RefreshCw className="h-4 w-4 text-[#EF7FA3]" />
                ۴۸ ساعت ضمانت تعویض
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5]">
        <div className="flex gap-4 border-b border-[#FBDDE5] pb-3 text-sm font-bold">
          <button
            type="button"
            onClick={() => setActiveTab("desc")}
            className={`pb-2 cursor-pointer ${
              activeTab === "desc"
                ? "border-b-2 border-[#EF7FA3] text-[#7A3550]"
                : "text-[#75646B]"
            }`}
          >
            توضیحات محصول
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("size")}
            className={`pb-2 cursor-pointer ${
              activeTab === "size"
                ? "border-b-2 border-[#EF7FA3] text-[#7A3550]"
                : "text-[#75646B]"
            }`}
          >
            راهنمای سایز و ابعاد
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("reviews")}
            className={`pb-2 cursor-pointer ${
              activeTab === "reviews"
                ? "border-b-2 border-[#EF7FA3] text-[#7A3550]"
                : "text-[#75646B]"
            }`}
          >
            نظرات خریداران ({toPersianDigits(product.reviewCount)})
          </button>
        </div>

        <div className="pt-5 text-sm leading-7 text-[#5A4A50] whitespace-pre-line">
          {activeTab === "desc" && <p>{product.description}</p>}
          {activeTab === "size" && (
            <p>
              لباس‌های راحتی نرمی‌شاپ قواره آزاد و راحت دارند. برای انتخاب دقیق‌تر،
              جدول راهنمای سایز بالای دکمه خرید را بررسی کنید.
            </p>
          )}
          {activeTab === "reviews" && (
            <div className="space-y-3">
              <div className="rounded-2xl bg-[#FFF1F3] p-4">
                <p className="font-bold text-[#7A3550]">سارا احمدی ⭐⭐⭐⭐⭐</p>
                <p className="mt-1 text-xs">
                  پارچه‌اش فوق‌العاده لطیف و خنکه و بعد از شستشو اصلاً تغییر رنگ و
                  آبرفت نداشت.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {isSizeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setIsSizeModalOpen(false)}
            className="fixed inset-0 bg-[#5A4A50]/40 backdrop-blur-xs"
          />
          <div className="relative z-10 w-full max-w-lg rounded-[24px] bg-[#FFF9F9] p-6 shadow-2xl border border-[#FBDDE5]">
            <div className="flex items-center justify-between border-b border-[#FBDDE5] pb-3">
              <h3 className="text-lg font-bold text-[#7A3550]">
                جدول راهنمای سایز (بر حسب سانتی‌متر)
              </h3>
              <button
                type="button"
                onClick={() => setIsSizeModalOpen(false)}
                className="rounded-xl bg-[#FFF1F3] p-1.5 text-[#7A3550] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-center text-xs">
                <thead className="bg-[#FBDDE5] text-[#7A3550]">
                  <tr>
                    <th className="p-2.5 rounded-r-xl">سایز</th>
                    <th className="p-2.5">دور سینه</th>
                    <th className="p-2.5">دور کمر</th>
                    <th className="p-2.5">دور باسن</th>
                    <th className="p-2.5 rounded-l-xl">قد لباس</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#FBDDE5]">
                  <tr>
                    <td className="p-2.5 font-bold">S (۳۶-۳۸)</td>
                    <td className="p-2.5">۸۴-۸۸</td>
                    <td className="p-2.5">۶۶-۷۰</td>
                    <td className="p-2.5">۹۰-۹۴</td>
                    <td className="p-2.5">۶۲</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-bold">M (۴۰-۴۲)</td>
                    <td className="p-2.5">۹۰-۹۴</td>
                    <td className="p-2.5">۷۲-۷۶</td>
                    <td className="p-2.5">۹۶-۱۰۰</td>
                    <td className="p-2.5">۶۴</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-bold">L (۴۴-۴۶)</td>
                    <td className="p-2.5">۹۶-۱۰۰</td>
                    <td className="p-2.5">۷۸-۸۲</td>
                    <td className="p-2.5">۱۰۲-۱۰۶</td>
                    <td className="p-2.5">۶۶</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-bold">XL (۴۸-۵۰)</td>
                    <td className="p-2.5">۱۰۲-۱۰۶</td>
                    <td className="p-2.5">۸۴-۸۸</td>
                    <td className="p-2.5">۱۰۸-۱۱۲</td>
                    <td className="p-2.5">۶۸</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function ProductDetailPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <Suspense
        fallback={
          <main className="flex-1 flex items-center justify-center p-12 text-sm text-[#75646B]">
            در حال بارگذاری اطلاعات محصول...
          </main>
        }
      >
        <ProductDetailContent />
      </Suspense>
      <Footer />
    </div>
  );
}