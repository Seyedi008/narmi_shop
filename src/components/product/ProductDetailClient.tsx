"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Star,
  Check,
  ShoppingBag,
  Heart,
  Truck,
  ShieldCheck,
  Store,
  Plus,
  Minus,
  X,
  ChevronRight,
  ChevronLeft,
  Camera,
  ThumbsUp,
  MessageSquare,
  HelpCircle,
  Send,
  CheckCircle2,
} from "lucide-react";
import Header from "@/components/layout/Header";
import { Footer } from "@/components/layout/TrustBarAndFooter";
import { ProductItem } from "@/data/mockData";
import {
  ProductQuestionPublic,
  ProductReviewPublic,
} from "@/lib/store-data";
import { useCart } from "@/context/CartContext";
import { formatPrice, toPersianDigits } from "@/lib/utils";

interface ProductDetailClientProps {
  product: ProductItem | null;
  initialReviews: ProductReviewPublic[];
  initialQuestions: ProductQuestionPublic[];
}

export default function ProductDetailClient({
  product,
  initialReviews,
  initialQuestions,
}: ProductDetailClientProps) {
  const { addToCart, toggleWishlist, wishlist, showToast, storeSettings } =
    useCart();

  const firstInStock = product?.variants.find((v) => v.stock > 0);
  const defaultModel =
    firstInStock?.colorName || product?.variants[0]?.colorName || "";
  const defaultModelVariants =
    product?.variants.filter((v) => v.colorName === defaultModel) || [];
  const defaultSize =
    defaultModelVariants.find((v) => v.stock > 0)?.size ||
    defaultModelVariants[0]?.size ||
    "";

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedModelName, setSelectedModelName] = useState(defaultModel);
  const [selectedSize, setSelectedSize] = useState(defaultSize);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<"desc" | "reviews" | "qa">("desc");
  const [sizeError, setSizeError] = useState(false);

  // نظرات واقعی
  const [reviews, setReviews] = useState<ProductReviewPublic[]>(initialReviews);
  const [revName, setRevName] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState("");
  const [revImageUrl, setRevImageUrl] = useState("");
  const [isUploadingRevImg, setIsUploadingRevImg] = useState(false);
  const [isSubmittingRev, setIsSubmittingRev] = useState(false);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);

  // پرسش و پاسخ واقعی
  const [questions, setQuestions] =
    useState<ProductQuestionPublic[]>(initialQuestions);
  const [qName, setQName] = useState("");
  const [qText, setQText] = useState("");
  const [isSubmittingQ, setIsSubmittingQ] = useState(false);

  const loadFeedback = async (prodId: string) => {
    try {
      const [revRes, qRes] = await Promise.all([
        fetch(`/api/reviews?productId=${encodeURIComponent(prodId)}`),
        fetch(`/api/questions?productId=${encodeURIComponent(prodId)}`),
      ]);
      if (revRes.ok) setReviews(await revRes.json());
      if (qRes.ok) setQuestions(await qRes.json());
    } catch {
      // ignore
    }
  };

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center p-8">
          <div className="rounded-[24px] bg-[#FFF9F9] p-8 text-center shadow-narmi border border-[#FBDDE5] space-y-4 max-w-md w-full">
            <p className="text-base font-bold text-[#7A3550]">
              محصول مورد نظر یافت نشد 🌸
            </p>
            <Link
              href="/products"
              className="inline-block rounded-xl bg-[#EF7FA3] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#D9648A]"
            >
              بازگشت به لیست محصولات
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const handleReviewImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingRevImg(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (res.ok && data.url) {
        setRevImageUrl(data.url);
        showToast("عکس تن‌خور/محصول شما بارگذاری شد 📸");
      } else {
        showToast(data?.error || "خطا در آپلود عکس");
      }
    } catch {
      showToast("خطا در ارتباط با سرور");
    } finally {
      setIsUploadingRevImg(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revComment.trim()) {
      showToast("لطفاً نام و متن نظر خود را بنویسید");
      return;
    }

    setIsSubmittingRev(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          authorName: revName.trim(),
          rating: revRating,
          comment: revComment.trim(),
          imageUrl: revImageUrl || null,
        }),
      });
      if (res.ok) {
        setRevName("");
        setRevRating(5);
        setRevComment("");
        setRevImageUrl("");
        await loadFeedback(product.id);
        showToast(
          "ممنون! نظر شما ثبت شد و پس از تایید مدیر در سایت نمایش داده می‌شود 💕"
        );
      } else {
        showToast("خطا در ثبت نظر");
      }
    } catch {
      showToast("خطا در ارتباط با سرور");
    } finally {
      setIsSubmittingRev(false);
    }
  };

  const handleHelpfulVote = async (reviewId: string) => {
    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId ? { ...r, helpfulCount: r.helpfulCount + 1 } : r
      )
    );
    await fetch("/api/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: reviewId, helpful: true }),
    }).catch(() => {});
  };

  const handleSubmitQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qName.trim() || !qText.trim()) {
      showToast("لطفاً نام و متن پرسش خود را وارد کنید");
      return;
    }

    setIsSubmittingQ(true);
    try {
      const res = await fetch("/api/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          authorName: qName.trim(),
          question: qText.trim(),
        }),
      });
      if (res.ok) {
        setQName("");
        setQText("");
        await loadFeedback(product.id);
        showToast("پرسش شما ثبت شد؛ به‌زودی پاسخ داده می‌شود ✨");
      } else {
        showToast("خطا در ثبت پرسش");
      }
    } catch {
      showToast("خطا در ارتباط با سرور");
    } finally {
      setIsSubmittingQ(false);
    }
  };

  const productImages =
    product.images && product.images.length > 0
      ? product.images
      : ["/images/logo.png"];

  const uniqueModels = Array.from(
    new Map(product.variants.map((v) => [v.colorName, v])).values()
  );

  const activeModelName = selectedModelName || uniqueModels[0]?.colorName || "";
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
  const discountPercent =
    hasDiscount && originalPrice
      ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
      : 0;
  const maxStock = Math.max(1, activeVariant?.stock || 1);
  const safeQuantity = Math.min(maxStock, Math.max(1, quantity));
  const qualifiesFreeShipping =
    currentPrice * safeQuantity >= storeSettings.freeShippingThreshold;

  const avgRating =
    reviews.length > 0
      ? (
          reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        ).toFixed(1)
      : product.rating;

  const handleSelectModel = (modelName: string, modelIdx: number) => {
    setSelectedModelName(modelName);
    setQuantity(1);
    if (productImages[modelIdx]) setActiveImageIdx(modelIdx);
    const nextVariants = product.variants.filter(
      (v) => v.colorName === modelName
    );
    if (
      nextVariants.length > 0 &&
      !nextVariants.some((v) => v.size === selectedSize)
    ) {
      const nextInStock = nextVariants.find((v) => v.stock > 0);
      setSelectedSize(nextInStock?.size || nextVariants[0].size);
    }
  };

  const handleAdd = () => {
    if (!selectedSize) {
      setSizeError(true);
      document
        .getElementById("size-selector-section")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (isOutOfStock) return;
    setSizeError(false);
    addToCart(product, activeVariant.id, safeQuantity);
  };

  const jumpToTab = (tab: "desc" | "reviews" | "qa") => {
    setActiveTab(tab);
    document
      .getElementById("product-details-tabs")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 mx-auto w-[94%] max-w-[1440px] pt-5 pb-20 lg:pb-6">
        <nav className="text-xs text-[#75646B] mb-5 flex flex-wrap items-center gap-1.5">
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

        {/* چیدمان ۳ ستونه الهام‌گرفته از ساختار استاندارد فروشگاه‌های بزرگ (گالری راست + مشخصات و انتخاب وسط + باکس خرید چسبان چپ) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start rounded-[24px] bg-[#FFF9F9] p-4 sm:p-6 lg:p-8 shadow-narmi border border-[#FBDDE5]">
          {/* ستون ۱ (راست در دسکتاپ): گالری تصاویر */}
          <div className="lg:col-span-4 space-y-3.5">
            <div className="relative aspect-[4/5] w-full max-w-md mx-auto overflow-hidden rounded-[20px] bg-gradient-to-br from-[#FFF1F3] to-[#FBDDE5] border border-[#FBDDE5]">
              <img
                key={activeImageIdx}
                src={productImages[activeImageIdx] || productImages[0]}
                alt={`${product.title} - ${activeModelName}`}
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover animate-narmi-fade"
                onError={(e) => {
                  e.currentTarget.src = "/images/logo.png";
                }}
              />

              {hasDiscount && discountPercent > 0 && (
                <span className="absolute top-3 right-3 rounded-full bg-[#EF7FA3] px-3 py-1 text-xs font-bold text-white shadow-sm">
                  {toPersianDigits(discountPercent)}٪ تخفیف
                </span>
              )}

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="افزودن به علاقه‌مندی‌ها"
                title="افزودن به علاقه‌مندی‌ها"
                className="absolute top-3 left-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#7A3550] shadow-sm hover:scale-105 transition-transform cursor-pointer"
              >
                <Heart
                  className={`h-5 w-5 ${
                    isWishlisted ? "fill-[#EF7FA3] text-[#EF7FA3]" : ""
                  }`}
                />
              </button>

              {productImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImageIdx(
                        (prev) =>
                          (prev - 1 + productImages.length) % productImages.length
                      )
                    }
                    aria-label="تصویر قبلی"
                    className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-[#7A3550] shadow-md hover:bg-white hover:scale-110 active:scale-95 transition-all cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImageIdx(
                        (prev) => (prev + 1) % productImages.length
                      )
                    }
                    aria-label="تصویر بعدی"
                    className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-[#7A3550] shadow-md hover:bg-white hover:scale-110 active:scale-95 transition-all cursor-pointer"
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
              <div className="flex items-center justify-center gap-2.5 overflow-x-auto py-1">
                {productImages.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      if (uniqueModels[idx]) {
                        handleSelectModel(uniqueModels[idx].colorName, idx);
                      } else {
                        setActiveImageIdx(idx);
                      }
                    }}
                    className={`h-18 w-14 sm:h-20 sm:w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-all cursor-pointer ${
                      activeImageIdx === idx
                        ? "border-[#EF7FA3] scale-105 shadow-narmi"
                        : "border-transparent opacity-65 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.title} - نمای ${toPersianDigits(idx + 1)}`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ستون ۲ (وسط در دسکتاپ): عنوان، امتیاز، انتخاب مدل و سایز، ویژگی‌های کلیدی */}
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-3 border-b border-[#FBDDE5] pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/products?category=${product.categorySlug}`}
                  className="text-xs font-semibold text-[#EF7FA3] hover:underline"
                >
                  {product.categoryName}
                </Link>
                {product.badge && (
                  <span className="rounded-full bg-[#FBDDE5] px-2.5 py-0.5 text-[11px] font-bold text-[#7A3550]">
                    {product.badge}
                  </span>
                )}
              </div>

              <h1 className="text-xl sm:text-2xl font-bold leading-snug text-[#7A3550]">
                {product.title}
              </h1>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                {reviews.length > 0 && (
                  <div className="inline-flex items-center gap-1 rounded-full bg-[#FFF1F3] px-2.5 py-1 font-bold text-[#5A4A50] border border-[#FBDDE5]">
                    <Star className="h-3.5 w-3.5 fill-[#F2B84B] text-[#F2B84B]" />
                    <span>{toPersianDigits(avgRating)}</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => jumpToTab("reviews")}
                  className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 font-semibold text-[#75646B] border border-[#FBDDE5] hover:border-[#EF7FA3] hover:text-[#7A3550] transition-colors cursor-pointer"
                >
                  <span>{toPersianDigits(reviews.length)} دیدگاه</span>
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => jumpToTab("qa")}
                  className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 font-semibold text-[#75646B] border border-[#FBDDE5] hover:border-[#EF7FA3] hover:text-[#7A3550] transition-colors cursor-pointer"
                >
                  <span>{toPersianDigits(questions.length)} پرسش</span>
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* انتخاب مدل / طرح */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#7A3550]">
                  مدل / طرح:{" "}
                  <span className="text-[#EF7FA3]">{activeModelName}</span>
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {uniqueModels.map((m, idx) => {
                  const isSelected = m.colorName === activeModelName;
                  const modelHasStock = product.variants.some(
                    (v) => v.colorName === m.colorName && v.stock > 0
                  );
                  return (
                    <button
                      key={m.colorName}
                      type="button"
                      onClick={() => handleSelectModel(m.colorName, idx)}
                      className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold border transition-all cursor-pointer ${
                        isSelected
                          ? "border-[#EF7FA3] bg-[#FFF1F3] text-[#7A3550] shadow-sm"
                          : "border-[#FBDDE5] bg-white text-[#5A4A50] hover:border-[#EF7FA3]"
                      } ${!modelHasStock ? "opacity-65" : ""}`}
                    >
                      {productImages[idx] && (
                        <img
                          src={productImages[idx]}
                          alt={m.colorName}
                          className="h-6 w-6 rounded-full object-cover border border-black/10"
                        />
                      )}
                      <span>
                        {m.colorName}
                        {!modelHasStock ? " (ناموجود)" : ""}
                      </span>
                      {isSelected && (
                        <Check className="h-3.5 w-3.5 text-[#EF7FA3]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* انتخاب سایز */}
            <div id="size-selector-section" className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#7A3550]">
                  انتخاب سایز:{" "}
                  {selectedSize && (
                    <span className="text-[#EF7FA3]">{selectedSize}</span>
                  )}
                </span>
                {!isOutOfStock && (
                  <span className="text-[11px] font-semibold text-[#2E8B57]">
                    موجودی: {toPersianDigits(activeVariant.stock)} عدد
                  </span>
                )}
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
                        setQuantity(1);
                        setSizeError(false);
                      }}
                      className={`min-w-12 rounded-xl px-4 py-2 text-xs font-bold border transition-all ${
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
                <p className="text-xs font-bold text-[#D9648A]">
                  لطفاً سایز مورد نظر خود را انتخاب کنید ✨
                </p>
              )}
            </div>

            {/* ویژگی‌ها و مشخصات کلیدی کالا */}
            <div className="space-y-2.5 pt-2 border-t border-[#FBDDE5]">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#7A3550]">
                  ویژگی‌های محصول
                </h2>
                <button
                  type="button"
                  onClick={() => jumpToTab("desc")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#EF7FA3] hover:text-[#D9648A] cursor-pointer"
                >
                  <span>مشاهده توضیحات کامل</span>
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {product.material && (
                  <div className="rounded-2xl bg-white p-3 border border-[#FBDDE5]">
                    <span className="block text-[11px] text-[#75646B] mb-0.5">
                      جنس پارچه
                    </span>
                    <strong className="text-[#7A3550]">
                      {product.material}
                    </strong>
                  </div>
                )}
                {product.washCare && (
                  <div className="rounded-2xl bg-white p-3 border border-[#FBDDE5]">
                    <span className="block text-[11px] text-[#75646B] mb-0.5">
                      نحوه شستشو
                    </span>
                    <strong className="text-[#7A3550]">
                      {product.washCare}
                    </strong>
                  </div>
                )}
              </div>

              <p className="text-xs sm:text-[13px] leading-7 text-[#5A4A50] line-clamp-3">
                {product.shortDesc || product.description}
              </p>
            </div>
          </div>

          {/* ستون ۳ (چپ در دسکتاپ - باکس خرید چسبان مشابه دیجی‌کالا) */}
          <aside className="lg:col-span-3 lg:sticky lg:top-24">
            <div className="rounded-[20px] bg-white border border-[#FBDDE5] p-5 shadow-narmi space-y-4">
              {/* هدر فروشنده / فروشگاه */}
              <div className="flex items-center justify-between border-b border-[#FBDDE5] pb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF1F3] text-[#EF7FA3] border border-[#FBDDE5]">
                    <Store className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#7A3550]">نرمی‌شاپ</p>
                    <p className="text-[11px] text-[#2E8B57] font-semibold">
                      تضمین کیفیت و اصالت کالا
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#E3F4E8] px-2.5 py-0.5 text-[10px] font-bold text-[#2E8B57]">
                  رسمی
                </span>
              </div>

              {/* خلاصه انتخاب فعلی و وضعیت انبار */}
              <div className="rounded-2xl bg-[#FFF9F9] p-3 border border-[#FBDDE5]/80 space-y-1.5 text-xs">
                <div className="flex items-center justify-between text-[#5A4A50]">
                  <span>مدل و سایز:</span>
                  <strong className="text-[#7A3550]">
                    {activeModelName} / {selectedSize || "—"}
                  </strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5A4A50]">وضعیت:</span>
                  {!isOutOfStock ? (
                    <span className="font-bold text-[#2E8B57]">
                      موجود ({toPersianDigits(activeVariant.stock)} عدد)
                    </span>
                  ) : (
                    <span className="font-bold text-rose-600">ناموجود</span>
                  )}
                </div>
              </div>

              {/* قیمت و درصد تخفیف */}
              <div className="space-y-1.5 pt-1">
                {hasDiscount && (
                  <div className="flex items-center justify-between">
                    {discountPercent > 0 ? (
                      <span className="rounded-full bg-[#EF7FA3] px-2.5 py-0.5 text-[11px] font-bold text-white">
                        {toPersianDigits(discountPercent)}٪
                      </span>
                    ) : (
                      <span className="rounded-full bg-[#EF7FA3] px-2.5 py-0.5 text-[11px] font-bold text-white">
                        {formatPrice(discountValue)} تخفیف
                      </span>
                    )}
                    <span className="text-xs text-[#75646B] line-through">
                      {formatPrice((originalPrice as number) * safeQuantity)}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#75646B]">
                    قیمت نهایی:
                  </span>
                  <span className="text-xl font-extrabold text-[#7A3550]">
                    {formatPrice(currentPrice * safeQuantity)}
                  </span>
                </div>
              </div>

              {/* انتخاب تعداد + دکمه افزودن به سبد خرید */}
              {!isOutOfStock && (
                <div className="flex items-center justify-between rounded-xl border border-[#FBDDE5] bg-[#FFF9F9] px-3 py-2 text-xs">
                  <span className="font-bold text-[#7A3550]">تعداد:</span>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.max(1, q - 1))
                      }
                      disabled={safeQuantity <= 1}
                      aria-label="کاهش تعداد"
                      className="flex h-7 w-7 items-center justify-center rounded-lg bg-white border border-[#FBDDE5] text-[#7A3550] hover:border-[#EF7FA3] disabled:opacity-40 cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-5 text-center font-bold text-[#7A3550]">
                      {toPersianDigits(safeQuantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.min(maxStock, q + 1))
                      }
                      disabled={safeQuantity >= maxStock}
                      aria-label="افزایش تعداد"
                      className="flex h-7 w-7 items-center justify-center rounded-lg bg-white border border-[#FBDDE5] text-[#7A3550] hover:border-[#EF7FA3] disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleAdd}
                disabled={isOutOfStock}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#EF7FA3] py-3.5 text-sm font-bold text-white shadow-narmi hover:bg-[#D9648A] disabled:bg-gray-300 transition-all narmi-btn-press cursor-pointer"
              >
                <ShoppingBag className="h-5 w-5" />
                <span>
                  {isOutOfStock ? "ناموجود در انبار" : "افزودن به سبد خرید"}
                </span>
              </button>

              {/* ردیف‌های اعتماد و ارسال در پایین باکس خرید */}
              <div className="space-y-2.5 border-t border-[#FBDDE5] pt-3.5 text-xs text-[#5A4A50]">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#2E8B57]" />
                  <span>
                    ضمانت{" "}
                    {toPersianDigits(storeSettings.returnWindowHours)} ساعته
                    تعویض سایز
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 shrink-0 text-[#EF7FA3]" />
                  <span>
                    {qualifiesFreeShipping
                      ? "ارسال رایگان برای این سفارش فعال است ✨"
                      : "ارسال سریع با پست پیشتاز و تیپاکس"}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* تب‌های توضیحات، نظرات و پرسش‌وپاسخ */}
        <div
          id="product-details-tabs"
          className="mt-8 rounded-[24px] bg-[#FFF9F9] p-6 sm:p-8 shadow-narmi border border-[#FBDDE5]"
        >
          <div className="flex flex-wrap gap-5 border-b border-[#FBDDE5] pb-3 text-sm font-bold">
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
              onClick={() => setActiveTab("reviews")}
              className={`inline-flex items-center gap-1.5 pb-2 cursor-pointer ${
                activeTab === "reviews"
                  ? "border-b-2 border-[#EF7FA3] text-[#7A3550]"
                  : "text-[#75646B]"
              }`}
            >
              <MessageSquare className="h-4 w-4" />
              <span>نظرات کاربران ({toPersianDigits(reviews.length)})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("qa")}
              className={`inline-flex items-center gap-1.5 pb-2 cursor-pointer ${
                activeTab === "qa"
                  ? "border-b-2 border-[#EF7FA3] text-[#7A3550]"
                  : "text-[#75646B]"
              }`}
            >
              <HelpCircle className="h-4 w-4" />
              <span>پرسش و پاسخ ({toPersianDigits(questions.length)})</span>
            </button>
          </div>

          <div className="pt-6">
            {activeTab === "desc" && (
              <div className="space-y-4">
                <p className="text-sm leading-8 text-[#5A4A50] whitespace-pre-line">
                  {product.description}
                </p>
                {(product.material || product.washCare) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
                    {product.material && (
                      <div className="rounded-2xl bg-[#FFF1F3] p-4 border border-[#FBDDE5]">
                        <span className="font-bold text-[#7A3550] block mb-1">
                          جنس و الیاف:
                        </span>
                        <span className="text-[#5A4A50]">
                          {product.material}
                        </span>
                      </div>
                    )}
                    {product.washCare && (
                      <div className="rounded-2xl bg-[#FFF1F3] p-4 border border-[#FBDDE5]">
                        <span className="font-bold text-[#7A3550] block mb-1">
                          نحوه شستشو و نگهداری:
                        </span>
                        <span className="text-[#5A4A50]">
                          {product.washCare}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === "reviews" && (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <form
                  onSubmit={handleSubmitReview}
                  className="lg:col-span-5 rounded-2xl bg-[#FFF1F3] p-5 border border-[#FBDDE5] space-y-4 h-fit"
                >
                  <h3 className="text-base font-bold text-[#7A3550]">
                    نظر و امتیاز خود را ثبت کنید
                  </h3>

                  <div>
                    <span className="block text-xs font-bold text-[#7A3550] mb-1.5">
                      امتیاز شما به این محصول:
                    </span>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRevRating(star)}
                          className="cursor-pointer transition-transform hover:scale-110"
                        >
                          <Star
                            className={`h-7 w-7 ${
                              star <= revRating
                                ? "fill-[#F2B84B] text-[#F2B84B]"
                                : "text-gray-300"
                            }`}
                          />
                        </button>
                      ))}
                      <span className="mr-2 text-xs font-bold text-[#7A3550]">
                        ({toPersianDigits(revRating)} از ۵)
                      </span>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={revName}
                    onChange={(e) => setRevName(e.target.value)}
                    placeholder="نام شما (فقط همین نام نمایش داده می‌شود)"
                    className="w-full rounded-xl bg-white px-3.5 py-2.5 text-xs border border-[#FBDDE5] focus:border-[#EF7FA3] focus:outline-none"
                  />

                  <textarea
                    rows={4}
                    value={revComment}
                    onChange={(e) => setRevComment(e.target.value)}
                    placeholder="تجربه خود از کیفیت، لطافت و سایزبندی محصول را بنویسید..."
                    className="w-full rounded-xl bg-white px-3.5 py-2.5 text-xs border border-[#FBDDE5] focus:border-[#EF7FA3] focus:outline-none"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#FBDDE5] px-3.5 py-2 text-xs font-bold text-[#7A3550] hover:bg-[#EF7FA3] hover:text-white cursor-pointer">
                      <Camera className="h-4 w-4" />
                      <span>
                        {isUploadingRevImg
                          ? "در حال آپلود..."
                          : revImageUrl
                          ? "عکس اضافه شد ✅"
                          : "آپلود عکس تن‌خور / محصول"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleReviewImageUpload}
                        className="hidden"
                      />
                    </label>

                    {revImageUrl && (
                      <div className="relative h-12 w-12 overflow-hidden rounded-lg border border-[#FBDDE5]">
                        <img
                          src={revImageUrl}
                          alt="پیش‌نمایش"
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setRevImageUrl("")}
                          className="absolute top-0 right-0 bg-rose-500 text-white p-0.5 rounded-bl cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>

                  <p className="text-[11px] text-[#75646B]">
                    نظرات پس از بررسی و تایید مدیر در سایت نمایش داده می‌شوند.
                  </p>

                  <button
                    type="submit"
                    disabled={isSubmittingRev}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#EF7FA3] py-3 text-xs font-bold text-white hover:bg-[#D9648A] disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    <span>
                      {isSubmittingRev ? "در حال ثبت..." : "ثبت نظر و امتیاز"}
                    </span>
                  </button>
                </form>

                <div className="lg:col-span-7 space-y-4">
                  {reviews.length === 0 ? (
                    <div className="rounded-2xl bg-[#FFF1F3]/60 p-8 text-center text-sm text-[#75646B] border border-[#FBDDE5]">
                      هنوز نظر تاییدشده‌ای برای این محصول ثبت نشده است. اولین
                      نفر باشید 💕
                    </div>
                  ) : (
                    reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="rounded-2xl bg-white p-5 border border-[#FBDDE5] space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FBDDE5] text-xs font-bold text-[#7A3550]">
                              {rev.authorName.charAt(0)}
                            </span>
                            <span className="text-sm font-bold text-[#7A3550]">
                              {rev.authorName}
                            </span>
                            {rev.isVerifiedBuyer && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#E3F4E8] px-2.5 py-0.5 text-[10px] font-bold text-[#2E8B57]">
                                <CheckCircle2 className="h-3 w-3" />
                                خریدار محصول
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                className={`h-4 w-4 ${
                                  s <= rev.rating
                                    ? "fill-[#F2B84B] text-[#F2B84B]"
                                    : "text-gray-200"
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        <p className="text-xs leading-7 text-[#5A4A50] whitespace-pre-line">
                          {rev.comment}
                        </p>

                        {rev.imageUrl && (
                          <button
                            type="button"
                            onClick={() => setLightboxImg(rev.imageUrl || null)}
                            className="block h-24 w-24 overflow-hidden rounded-xl border border-[#FBDDE5] cursor-pointer hover:opacity-90"
                          >
                            <img
                              src={rev.imageUrl}
                              alt={`عکس خریدار از ${product.title}`}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover"
                            />
                          </button>
                        )}

                        {rev.adminReply && (
                          <div className="rounded-xl bg-[#FFF1F3] p-3 text-xs border-r-4 border-[#EF7FA3]">
                            <span className="font-bold text-[#7A3550]">
                              پاسخ نرمی‌شاپ:
                            </span>{" "}
                            <span className="text-[#5A4A50]">
                              {rev.adminReply}
                            </span>
                          </div>
                        )}

                        <div className="flex justify-end pt-1">
                          <button
                            type="button"
                            onClick={() => handleHelpfulVote(rev.id)}
                            className="inline-flex items-center gap-1 rounded-full bg-[#FFF1F3] px-3 py-1 text-[11px] font-semibold text-[#7A3550] hover:bg-[#FBDDE5] cursor-pointer"
                          >
                            <ThumbsUp className="h-3.5 w-3.5" />
                            <span>
                              مفید بود ({toPersianDigits(rev.helpfulCount)})
                            </span>
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {activeTab === "qa" && (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <form
                  onSubmit={handleSubmitQuestion}
                  className="lg:col-span-5 rounded-2xl bg-[#FFF1F3] p-5 border border-[#FBDDE5] space-y-4 h-fit"
                >
                  <h3 className="text-base font-bold text-[#7A3550]">
                    پرسش جدید درباره این محصول
                  </h3>
                  <input
                    type="text"
                    value={qName}
                    onChange={(e) => setQName(e.target.value)}
                    placeholder="نام شما"
                    className="w-full rounded-xl bg-white px-3.5 py-2.5 text-xs border border-[#FBDDE5] focus:border-[#EF7FA3] focus:outline-none"
                  />
                  <textarea
                    rows={4}
                    value={qText}
                    onChange={(e) => setQText(e.target.value)}
                    placeholder="سوال خود درباره سایز، رنگ یا ارسال را بپرسید..."
                    className="w-full rounded-xl bg-white px-3.5 py-2.5 text-xs border border-[#FBDDE5] focus:border-[#EF7FA3] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isSubmittingQ}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#EF7FA3] py-3 text-xs font-bold text-white hover:bg-[#D9648A] disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    <span>
                      {isSubmittingQ ? "در حال ثبت..." : "ثبت پرسش"}
                    </span>
                  </button>
                </form>

                <div className="lg:col-span-7 space-y-4">
                  {questions.length === 0 ? (
                    <div className="rounded-2xl bg-[#FFF1F3]/60 p-8 text-center text-sm text-[#75646B] border border-[#FBDDE5]">
                      هنوز پرسشی درباره این محصول ثبت نشده است.
                    </div>
                  ) : (
                    questions.map((q) => (
                      <div
                        key={q.id}
                        className="rounded-2xl bg-white p-5 border border-[#FBDDE5] space-y-3"
                      >
                        <div className="flex items-center gap-2">
                          <HelpCircle className="h-4 w-4 text-[#EF7FA3]" />
                          <span className="text-xs font-bold text-[#7A3550]">
                            {q.authorName} پرسیده:
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-[#5A4A50]">
                          {q.question}
                        </p>

                        {q.answer ? (
                          <div className="rounded-xl bg-[#E3F4E8]/60 p-3.5 text-xs border-r-4 border-[#2E8B57]">
                            <strong className="text-[#2E8B57]">
                              پاسخ نرمی‌شاپ:
                            </strong>{" "}
                            <span className="text-[#5A4A50] leading-6">
                              {q.answer}
                            </span>
                          </div>
                        ) : (
                          <p className="text-[11px] text-[#75646B]">
                            در انتظار پاسخ مدیر فروشگاه...
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {lightboxImg && (
          <div
            onClick={() => setLightboxImg(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 cursor-pointer"
          >
            <img
              src={lightboxImg}
              alt="بزرگ‌نمایی عکس مشتری"
              className="max-h-[85vh] max-w-[90vw] rounded-2xl shadow-2xl"
            />
          </div>
        )}
      </main>

      {/* نوار چسبان خرید در موبایل (درست بالای منوی پایین موبایل برای دسترسی سریع با شست) */}
      <div className="fixed bottom-16 inset-x-0 z-30 lg:hidden border-t border-[#FBDDE5] bg-[#FFF9F9]/95 backdrop-blur-md px-3.5 py-2.5 shadow-[0_-6px_20px_rgba(122,53,80,0.1)]">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div className="flex flex-1 items-center gap-2">
            <button
              type="button"
              onClick={handleAdd}
              disabled={isOutOfStock}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#EF7FA3] px-3 py-2.5 text-xs sm:text-sm font-bold text-white shadow-narmi hover:bg-[#D9648A] disabled:bg-gray-300 transition-all narmi-btn-press cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4 shrink-0" />
              <span>
                {isOutOfStock ? "ناموجود در انبار" : "افزودن به سبد خرید"}
              </span>
            </button>
          </div>

          <div className="shrink-0 text-left">
            {hasDiscount && (
              <div className="flex items-center justify-end gap-1.5">
                {discountPercent > 0 && (
                  <span className="rounded-full bg-[#EF7FA3] px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {toPersianDigits(discountPercent)}٪
                  </span>
                )}
                <span className="text-[11px] text-[#75646B] line-through">
                  {formatPrice((originalPrice as number) * safeQuantity)}
                </span>
              </div>
            )}
            <div className="text-sm font-extrabold text-[#7A3550]">
              {formatPrice(currentPrice * safeQuantity)}
            </div>
            {selectedSize && (
              <div className="text-[10px] text-[#75646B]">
                سایز {selectedSize} • {toPersianDigits(safeQuantity)} عدد
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer extraMobileBottomPadding />
    </div>
  );
}
