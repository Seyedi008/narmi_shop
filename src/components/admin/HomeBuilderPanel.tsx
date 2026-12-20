"use client";

import React, { useState, useEffect } from "react";
import {
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Pencil,
  Trash2,
  Upload,
  Plus,
  Sparkles,
  Image as ImageIcon,
  RotateCcw,
  Save,
  Layers,
} from "lucide-react";
import { CategoryItem } from "@/data/mockData";
import {
  HOME_SECTION_TYPE_LABELS,
  HeroSlideItem,
  HomeSectionConfig,
  HomeSectionItem,
  HomeSectionType,
  PromoBannerItem,
  parseSectionConfig,
} from "@/lib/home-types";
import { toPersianDigits } from "@/lib/utils";

interface HomeBuilderPanelProps {
  categories: CategoryItem[];
  showToast: (msg: string) => void;
}

const createEmptyBanner = (): PromoBannerItem => ({
  image: "",
  title: "",
  subtitle: "",
  ctaText: "مشاهده و خرید",
  link: "/products",
});

export default function HomeBuilderPanel({
  categories,
  showToast,
}: HomeBuilderPanelProps) {
  const [loading, setLoading] = useState(true);
  const [slides, setSlides] = useState<HeroSlideItem[]>([]);
  const [sections, setSections] = useState<HomeSectionItem[]>([]);
  const [showHero, setShowHero] = useState(true);
  const [autoplaySec, setAutoplaySec] = useState("5");

  // فرم اسلاید
  const [editingSlideId, setEditingSlideId] = useState<string | null>(null);
  const [slideBadge, setSlideBadge] = useState("");
  const [slideTitle, setSlideTitle] = useState("");
  const [slideSubtitle, setSlideSubtitle] = useState("");
  const [slideImage, setSlideImage] = useState("");
  const [slideCtaText, setSlideCtaText] = useState("مشاهده و خرید کلکسیون");
  const [slideCtaLink, setSlideCtaLink] = useState("/products");
  const [uploadingSlideImg, setUploadingSlideImg] = useState(false);

  // فرم بخش صفحه اصلی
  const [editingSecId, setEditingSecId] = useState<string | null>(null);
  const [secType, setSecType] = useState<HomeSectionType>("promo_banners");
  const [secTitle, setSecTitle] = useState("");
  const [secSubtitle, setSecSubtitle] = useState("");
  const [secLimit, setSecLimit] = useState("4");
  const [secCategorySlug, setSecCategorySlug] = useState(
    categories[0]?.slug || ""
  );
  const [secTheme, setSecTheme] = useState<
    "rose" | "dark" | "lavender" | "cream"
  >("rose");
  const [secLink, setSecLink] = useState("");
  const [secLayout, setSecLayout] = useState<"1" | "2" | "3">("2");
  const [secBanners, setSecBanners] = useState<PromoBannerItem[]>([
    createEmptyBanner(),
    createEmptyBanner(),
  ]);
  const [uploadingBannerIdx, setUploadingBannerIdx] = useState<number | null>(
    null
  );

  const loadData = async () => {
    try {
      const res = await fetch("/api/home-builder?init=1");
      if (res.ok) {
        const data = await res.json();
        setSlides(data.slides || []);
        setSections(data.sections || []);
        setShowHero(data.showHero ?? true);
        setAutoplaySec(
          String(Math.round((data.heroAutoplayMs || 5000) / 1000))
        );
      }
    } catch {
      showToast("خطا در بارگذاری چیدمان صفحه اصلی");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!secCategorySlug && categories[0]?.slug) {
      setSecCategorySlug(categories[0].slug);
    }
  }, [categories, secCategorySlug]);

  const uploadImage = async (file: File): Promise<string | null> => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.url) return data.url;
    showToast(data?.error || "خطا در آپلود تصویر");
    return null;
  };

  // --- اسلایدر ---
  const handleSaveHeroSettings = async () => {
    const ms = Math.max(2, Math.min(30, Number(autoplaySec) || 5)) * 1000;
    const res = await fetch("/api/home-builder", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity: "hero_settings",
        showHero,
        heroAutoplayMs: ms,
      }),
    });
    if (res.ok) {
      showToast("تنظیمات اسلایدر ذخیره شد ✅");
    } else {
      showToast("خطا در ذخیره تنظیمات اسلایدر");
    }
  };

  const resetSlideForm = () => {
    setEditingSlideId(null);
    setSlideBadge("");
    setSlideTitle("");
    setSlideSubtitle("");
    setSlideImage("");
    setSlideCtaText("مشاهده و خرید کلکسیون");
    setSlideCtaLink("/products");
  };

  const handleSaveSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slideTitle.trim() || !slideImage.trim()) {
      showToast("لطفاً عنوان و تصویر اسلاید را مشخص کنید");
      return;
    }

    const isEditing = Boolean(editingSlideId);
    const res = await fetch("/api/home-builder", {
      method: isEditing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity: "slide",
        ...(isEditing ? { id: editingSlideId } : {}),
        badge: slideBadge,
        title: slideTitle,
        subtitle: slideSubtitle,
        image: slideImage,
        ctaText: slideCtaText,
        ctaLink: slideCtaLink,
      }),
    });

    if (res.ok) {
      resetSlideForm();
      await loadData();
      showToast(isEditing ? "اسلاید ویرایش شد ✅" : "اسلاید جدید اضافه شد 🎉");
    } else {
      const d = await res.json().catch(() => null);
      showToast(d?.error || "خطا در ذخیره اسلاید");
    }
  };

  const handleToggleSlide = async (slide: HeroSlideItem) => {
    const res = await fetch("/api/home-builder", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity: "slide",
        id: slide.id,
        isActive: !slide.isActive,
      }),
    });
    if (res.ok) {
      setSlides((prev) =>
        prev.map((s) =>
          s.id === slide.id ? { ...s, isActive: !slide.isActive } : s
        )
      );
    }
  };

  const handleMoveSlide = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= slides.length) return;
    const copy = [...slides];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    setSlides(copy);

    await fetch("/api/home-builder", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity: "slide",
        action: "reorder",
        orderedIds: copy.map((s) => s.id),
      }),
    });
  };

  const handleDeleteSlide = async (id: string) => {
    if (!window.confirm("آیا از حذف این اسلاید مطمئن هستید؟")) return;
    const res = await fetch(`/api/home-builder?entity=slide&id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      if (editingSlideId === id) resetSlideForm();
      setSlides((prev) => prev.filter((s) => s.id !== id));
      showToast("اسلاید حذف شد");
    }
  };

  // --- بخش‌های صفحه اصلی ---
  const handleBannerLayoutChange = (layout: "1" | "2" | "3") => {
    setSecLayout(layout);
    const needed = Number(layout);
    setSecBanners((prev) => {
      if (needed > prev.length) {
        return [
          ...prev,
          ...Array.from({ length: needed - prev.length }, () =>
            createEmptyBanner()
          ),
        ];
      }
      return prev.slice(0, needed);
    });
  };

  const resetSectionForm = () => {
    setEditingSecId(null);
    setSecType("promo_banners");
    setSecTitle("");
    setSecSubtitle("");
    setSecLimit("4");
    setSecCategorySlug(categories[0]?.slug || "");
    setSecTheme("rose");
    setSecLink("");
    setSecLayout("2");
    setSecBanners([createEmptyBanner(), createEmptyBanner()]);
  };

  const handleStartEditSection = (sec: HomeSectionItem) => {
    const cfg = parseSectionConfig(sec.config);
    setEditingSecId(sec.id);
    setSecType(sec.type as HomeSectionType);
    setSecTitle(sec.title);
    setSecSubtitle(sec.subtitle || "");
    setSecLimit(String(cfg.limit || 4));
    setSecCategorySlug(cfg.categorySlug || categories[0]?.slug || "");
    setSecTheme(cfg.theme || "rose");
    setSecLink(cfg.link || "");
    const layout = cfg.layout || "2";
    setSecLayout(layout);
    const needed = Number(layout);
    const loadedBanners = Array.isArray(cfg.banners) ? cfg.banners : [];
    setSecBanners(
      Array.from({ length: needed }, (_, i) => ({
        ...createEmptyBanner(),
        ...(loadedBanners[i] || {}),
      }))
    );
    window.scrollTo({ top: 380, behavior: "smooth" });
  };

  const handleSaveSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!secTitle.trim()) {
      showToast("لطفاً عنوان بخش را وارد کنید");
      return;
    }

    let config: HomeSectionConfig = {};
    if (
      secType === "products_newest" ||
      secType === "products_discount" ||
      secType === "products_popular" ||
      secType === "reviews"
    ) {
      config = { limit: Math.max(1, Number(secLimit) || 4) };
    } else if (secType === "products_category") {
      config = {
        categorySlug: secCategorySlug,
        limit: Math.max(1, Number(secLimit) || 4),
      };
    } else if (secType === "announcement_strip") {
      config = { theme: secTheme, link: secLink.trim() || undefined };
    } else if (secType === "promo_banners") {
      const validBanners = secBanners.filter((b) => b.image.trim());
      if (validBanners.length === 0) {
        showToast("لطفاً حداقل یک تصویر پوستر آپلود کنید");
        return;
      }
      config = {
        layout: secLayout,
        banners: secBanners,
      };
    }

    const isEditing = Boolean(editingSecId);
    const res = await fetch("/api/home-builder", {
      method: isEditing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity: "section",
        ...(isEditing ? { id: editingSecId } : {}),
        type: secType,
        title: secTitle.trim(),
        subtitle: secSubtitle.trim() || null,
        config,
      }),
    });

    if (res.ok) {
      resetSectionForm();
      await loadData();
      showToast(isEditing ? "بخش ویرایش شد ✅" : "بخش جدید به صفحه اصلی اضافه شد 🌸");
    } else {
      const d = await res.json().catch(() => null);
      showToast(d?.error || "خطا در ذخیره بخش");
    }
  };

  const handleToggleSection = async (sec: HomeSectionItem) => {
    const res = await fetch("/api/home-builder", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity: "section",
        id: sec.id,
        isActive: !sec.isActive,
      }),
    });
    if (res.ok) {
      setSections((prev) =>
        prev.map((s) =>
          s.id === sec.id ? { ...s, isActive: !sec.isActive } : s
        )
      );
    }
  };

  const handleMoveSection = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    setSections(copy);

    await fetch("/api/home-builder", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity: "section",
        action: "reorder",
        orderedIds: copy.map((s) => s.id),
      }),
    });
  };

  const handleDeleteSection = async (id: string) => {
    if (!window.confirm("آیا از حذف این بخش از صفحه اصلی مطمئن هستید؟"))
      return;
    const res = await fetch(`/api/home-builder?entity=section&id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      if (editingSecId === id) resetSectionForm();
      setSections((prev) => prev.filter((s) => s.id !== id));
      showToast("بخش حذف شد");
    }
  };

  const handleResetDefaults = async () => {
    if (
      !window.confirm(
        "تمام بخش‌های فعلی با چیدمان استاندارد پیش‌فرض جایگزین می‌شوند (اسلایدر حفظ می‌شود). ادامه می‌دهید؟"
      )
    )
      return;
    const res = await fetch("/api/home-builder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reset_defaults" }),
    });
    if (res.ok) {
      const data = await res.json();
      setSections(data.sections || []);
      showToast("چیدمان پیش‌فرض بازیابی شد ✨");
    }
  };

  if (loading) {
    return (
      <div className="rounded-[24px] bg-[#FFF9F9] p-8 text-center text-xs text-[#75646B] border border-[#FBDDE5]">
        در حال بارگذاری ابزار مدیریت صفحه اصلی...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* بخش ۱: مدیریت اسلایدر چنداسلایده صفحه اصلی */}
      <div className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#FBDDE5] pb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#EF7FA3]" />
            <div>
              <h2 className="text-base font-bold text-[#7A3550]">
                اسلایدر بخش اول صفحه اصلی (چندعکسِ ورق‌خور خودکار)
              </h2>
              <p className="text-[11px] text-[#75646B]">
                چند اسلاید بسازید تا به‌صورت خودکار و نرم در بالای سایت نمایش
                داده شوند.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="inline-flex items-center gap-1.5 font-bold text-[#7A3550] cursor-pointer">
              <input
                type="checkbox"
                checked={showHero}
                onChange={(e) => setShowHero(e.target.checked)}
                className="accent-[#EF7FA3]"
              />
              <span>نمایش اسلایدر</span>
            </label>
            <div className="flex items-center gap-1.5">
              <span className="text-[#75646B]">سرعت ورق‌خوردن (ثانیه):</span>
              <input
                type="number"
                min={2}
                max={30}
                value={autoplaySec}
                onChange={(e) => setAutoplaySec(e.target.value)}
                className="w-16 rounded-lg bg-[#FFF1F3] px-2 py-1 text-center border border-[#FBDDE5]"
              />
            </div>
            <button
              type="button"
              onClick={handleSaveHeroSettings}
              className="inline-flex items-center gap-1 rounded-xl bg-[#7A3550] px-3 py-1.5 font-bold text-white cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              <span>ذخیره تنظیمات</span>
            </button>
          </div>
        </div>

        <form
          onSubmit={handleSaveSlide}
          className="rounded-2xl bg-[#FFF1F3]/70 p-4 border border-[#FBDDE5] space-y-3 text-xs"
        >
          <div className="flex items-center justify-between">
            <span className="font-bold text-[#7A3550]">
              {editingSlideId ? "ویرایش اسلاید" : "+ افزودن اسلاید جدید"}
            </span>
            {editingSlideId && (
              <button
                type="button"
                onClick={resetSlideForm}
                className="text-rose-600 font-bold cursor-pointer"
              >
                انصراف
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={slideTitle}
              onChange={(e) => setSlideTitle(e.target.value)}
              placeholder="عنوان اصلی اسلاید *"
              className="rounded-xl bg-white px-3.5 py-2.5 border border-[#FBDDE5]"
            />
            <input
              type="text"
              value={slideBadge}
              onChange={(e) => setSlideBadge(e.target.value)}
              placeholder="برچسب بالای عنوان (مثلاً: کالکسیون بهاره)"
              className="rounded-xl bg-white px-3.5 py-2.5 border border-[#FBDDE5]"
            />
            <input
              type="text"
              value={slideCtaText}
              onChange={(e) => setSlideCtaText(e.target.value)}
              placeholder="متن دکمه (مثلاً: مشاهده و خرید)"
              className="rounded-xl bg-white px-3.5 py-2.5 border border-[#FBDDE5]"
            />
            <div className="space-y-1">
              <input
                type="text"
                dir="ltr"
                value={slideCtaLink}
                onChange={(e) => setSlideCtaLink(e.target.value)}
                placeholder="/products"
                className="w-full rounded-xl bg-white px-3.5 py-2.5 border border-[#FBDDE5] text-left"
              />
              <div className="flex flex-wrap gap-1 text-[10px]">
                <button
                  type="button"
                  onClick={() => setSlideCtaLink("/products")}
                  className="rounded bg-white px-2 py-0.5 border border-[#FBDDE5] cursor-pointer"
                >
                  همه محصولات
                </button>
                <button
                  type="button"
                  onClick={() => setSlideCtaLink("/products?sort=discount")}
                  className="rounded bg-white px-2 py-0.5 border border-[#FBDDE5] cursor-pointer"
                >
                  تخفیف‌دارها
                </button>
                {categories.slice(0, 3).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() =>
                      setSlideCtaLink(`/products?category=${c.slug}`)
                    }
                    className="rounded bg-white px-2 py-0.5 border border-[#FBDDE5] cursor-pointer"
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <textarea
            rows={2}
            value={slideSubtitle}
            onChange={(e) => setSlideSubtitle(e.target.value)}
            placeholder="توضیح کوتاه اسلاید (اختیاری)"
            className="w-full rounded-xl bg-white px-3.5 py-2.5 border border-[#FBDDE5]"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {slideImage && (
                <img
                  src={slideImage}
                  alt="پیش‌نمایش اسلاید"
                  className="h-14 w-24 rounded-xl object-cover border border-[#FBDDE5]"
                />
              )}
              <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#FBDDE5] px-4 py-2 font-bold text-[#7A3550] cursor-pointer">
                <Upload className="h-4 w-4" />
                <span>
                  {uploadingSlideImg
                    ? "در حال آپلود..."
                    : slideImage
                    ? "تغییر تصویر اسلاید"
                    : "آپلود تصویر اسلاید *"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setUploadingSlideImg(true);
                    const url = await uploadImage(f);
                    if (url) setSlideImage(url);
                    setUploadingSlideImg(false);
                  }}
                  className="hidden"
                />
              </label>
            </div>

            <button
              type="submit"
              className="rounded-xl bg-[#EF7FA3] px-5 py-2.5 font-bold text-white cursor-pointer"
            >
              {editingSlideId ? "ذخیره ویرایش اسلاید ✅" : "+ افزودن اسلاید"}
            </button>
          </div>
        </form>

        <div className="space-y-2.5">
          {slides.map((sl, idx) => (
            <div
              key={sl.id}
              className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3 border text-xs ${
                sl.isActive
                  ? "bg-white border-[#FBDDE5]"
                  : "bg-gray-50 border-gray-200 opacity-70"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FFF1F3] font-bold text-[#7A3550]">
                  {toPersianDigits(idx + 1)}
                </span>
                <img
                  src={sl.image}
                  alt={sl.title}
                  className="h-12 w-20 shrink-0 rounded-xl object-cover border border-[#FBDDE5]"
                />
                <div className="min-w-0">
                  <p className="font-bold text-[#7A3550] truncate">
                    {sl.title}
                  </p>
                  <p className="text-[11px] text-[#75646B] truncate">
                    {sl.badge || "بدون برچسب"} | لینک:{" "}
                    <span dir="ltr">{sl.ctaLink}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMoveSlide(idx, -1)}
                  className="rounded-lg bg-[#FFF1F3] p-1.5 text-[#7A3550] disabled:opacity-30 cursor-pointer"
                  title="انتقال به بالا"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === slides.length - 1}
                  onClick={() => handleMoveSlide(idx, 1)}
                  className="rounded-lg bg-[#FFF1F3] p-1.5 text-[#7A3550] disabled:opacity-30 cursor-pointer"
                  title="انتقال به پایین"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleSlide(sl)}
                  className={`rounded-lg p-1.5 cursor-pointer ${
                    sl.isActive
                      ? "bg-[#E3F4E8] text-[#2E8B57]"
                      : "bg-amber-100 text-amber-800"
                  }`}
                  title={sl.isActive ? "مخفی کردن" : "نمایش"}
                >
                  {sl.isActive ? (
                    <Eye className="h-3.5 w-3.5" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingSlideId(sl.id);
                    setSlideBadge(sl.badge || "");
                    setSlideTitle(sl.title);
                    setSlideSubtitle(sl.subtitle || "");
                    setSlideImage(sl.image);
                    setSlideCtaText(sl.ctaText);
                    setSlideCtaLink(sl.ctaLink);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="rounded-lg bg-[#FFF1F3] p-1.5 text-blue-600 cursor-pointer"
                  title="ویرایش"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteSlide(sl.id)}
                  className="rounded-lg bg-[#FFF1F3] p-1.5 text-rose-500 cursor-pointer"
                  title="حذف"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* بخش ۲: چیدمان بخش‌های صفحه اصلی و پوسترها */}
      <div className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#FBDDE5] pb-4">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-[#EF7FA3]" />
            <div>
              <h2 className="text-base font-bold text-[#7A3550]">
                مدیریت بخش‌های صفحه اصلی و پوسترها
              </h2>
              <p className="text-[11px] text-[#75646B]">
                بخش‌های جدید (مثل پوستر تبلیغاتی، ردیف محصول یک دسته‌بندی یا
                نوار اطلاع‌رسانی) اضافه، حذف و جابه‌جا کنید.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FBDDE5] px-3.5 py-2 text-xs font-bold text-[#7A3550] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>بازنشانی چیدمان پیش‌فرض</span>
          </button>
        </div>

        <form
          onSubmit={handleSaveSection}
          className="rounded-2xl bg-[#FFF1F3]/70 p-4 border border-[#FBDDE5] space-y-4 text-xs"
        >
          <div className="flex items-center justify-between">
            <span className="font-bold text-[#7A3550] flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-[#EF7FA3]" />
              {editingSecId
                ? "ویرایش بخش صفحه اصلی"
                : "افزودن بخش یا پوستر جدید به صفحه اصلی"}
            </span>
            {editingSecId && (
              <button
                type="button"
                onClick={resetSectionForm}
                className="text-rose-600 font-bold cursor-pointer"
              >
                انصراف
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-[#7A3550] mb-1">
                نوع بخش *
              </label>
              <select
                value={secType}
                onChange={(e) => setSecType(e.target.value as HomeSectionType)}
                className="w-full rounded-xl bg-white px-3 py-2.5 border border-[#FBDDE5] font-bold"
              >
                {Object.entries(HOME_SECTION_TYPE_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-[#7A3550] mb-1">
                عنوان بخش *
              </label>
              <input
                type="text"
                value={secTitle}
                onChange={(e) => setSecTitle(e.target.value)}
                placeholder="مثلاً: کالکسیون ویژه یا جشنواره تخفیف"
                className="w-full rounded-xl bg-white px-3 py-2.5 border border-[#FBDDE5]"
              />
            </div>
            <div>
              <label className="block font-bold text-[#7A3550] mb-1">
                زیرعنوان (اختیاری)
              </label>
              <input
                type="text"
                value={secSubtitle}
                onChange={(e) => setSecSubtitle(e.target.value)}
                placeholder="توضیح کوتاه زیر عنوان..."
                className="w-full rounded-xl bg-white px-3 py-2.5 border border-[#FBDDE5]"
              />
            </div>
          </div>

          {(secType === "products_newest" ||
            secType === "products_discount" ||
            secType === "products_popular" ||
            secType === "products_category" ||
            secType === "reviews") && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {secType === "products_category" && (
                <div>
                  <label className="block font-bold text-[#7A3550] mb-1">
                    انتخاب دسته‌بندی
                  </label>
                  <select
                    value={secCategorySlug}
                    onChange={(e) => setSecCategorySlug(e.target.value)}
                    className="w-full rounded-xl bg-white px-3 py-2.5 border border-[#FBDDE5]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="block font-bold text-[#7A3550] mb-1">
                  تعداد آیتم قابل نمایش
                </label>
                <input
                  type="number"
                  min={1}
                  max={16}
                  value={secLimit}
                  onChange={(e) => setSecLimit(e.target.value)}
                  className="w-full rounded-xl bg-white px-3 py-2.5 border border-[#FBDDE5]"
                />
              </div>
            </div>
          )}

          {secType === "announcement_strip" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-[#7A3550] mb-1">
                  تم رنگی نوار
                </label>
                <select
                  value={secTheme}
                  onChange={(e) =>
                    setSecTheme(
                      e.target.value as "rose" | "dark" | "lavender" | "cream"
                    )
                  }
                  className="w-full rounded-xl bg-white px-3 py-2.5 border border-[#FBDDE5]"
                >
                  <option value="rose">صورتی نرمی‌شاپ</option>
                  <option value="dark">زرشکی تیره</option>
                  <option value="lavender">یاسی پاستلی</option>
                  <option value="cream">کرمی ملایم</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-[#7A3550] mb-1">
                  لینک مقصد (اختیاری)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={secLink}
                  onChange={(e) => setSecLink(e.target.value)}
                  placeholder="/products?sort=discount"
                  className="w-full rounded-xl bg-white px-3 py-2.5 border border-[#FBDDE5] text-left"
                />
              </div>
            </div>
          )}

          {secType === "promo_banners" && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-bold text-[#7A3550]">
                  چیدمان پوسترها در یک ردیف:
                </span>
                {[
                  { id: "1", label: "۱ پوستر عریض" },
                  { id: "2", label: "۲ پوستر کنار هم" },
                  { id: "3", label: "۳ پوستر کنار هم" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      handleBannerLayoutChange(opt.id as "1" | "2" | "3")
                    }
                    className={`rounded-full px-3.5 py-1.5 font-bold cursor-pointer ${
                      secLayout === opt.id
                        ? "bg-[#EF7FA3] text-white"
                        : "bg-white text-[#7A3550] border border-[#FBDDE5]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                {secBanners.map((b, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl bg-white p-3.5 border border-[#FBDDE5] space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-[#7A3550] flex items-center gap-1.5">
                        <ImageIcon className="h-4 w-4 text-[#EF7FA3]" />
                        پوستر {toPersianDigits(idx + 1)}
                      </span>
                      <div className="flex items-center gap-2">
                        {b.image && (
                          <img
                            src={b.image}
                            alt={`پوستر ${idx + 1}`}
                            className="h-12 w-20 rounded-lg object-cover border border-[#FBDDE5]"
                          />
                        )}
                        <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#FBDDE5] px-3 py-1.5 font-bold text-[#7A3550] cursor-pointer">
                          <Upload className="h-3.5 w-3.5" />
                          <span>
                            {uploadingBannerIdx === idx
                              ? "در حال آپلود..."
                              : b.image
                              ? "تغییر تصویر"
                              : "آپلود تصویر پوستر *"}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={async (e) => {
                              const f = e.target.files?.[0];
                              if (!f) return;
                              setUploadingBannerIdx(idx);
                              const url = await uploadImage(f);
                              if (url) {
                                setSecBanners((prev) =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, image: url } : item
                                  )
                                );
                              }
                              setUploadingBannerIdx(null);
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                      <input
                        type="text"
                        value={b.title || ""}
                        onChange={(e) =>
                          setSecBanners((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, title: e.target.value }
                                : item
                            )
                          )
                        }
                        placeholder="عنوان روی پوستر (اختیاری)"
                        className="rounded-xl bg-[#FFF1F3] px-3 py-2 border border-[#FBDDE5]"
                      />
                      <input
                        type="text"
                        value={b.subtitle || ""}
                        onChange={(e) =>
                          setSecBanners((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, subtitle: e.target.value }
                                : item
                            )
                          )
                        }
                        placeholder="توضیح کوتاه (اختیاری)"
                        className="rounded-xl bg-[#FFF1F3] px-3 py-2 border border-[#FBDDE5]"
                      />
                      <input
                        type="text"
                        value={b.ctaText || ""}
                        onChange={(e) =>
                          setSecBanners((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, ctaText: e.target.value }
                                : item
                            )
                          )
                        }
                        placeholder="متن دکمه (اختیاری)"
                        className="rounded-xl bg-[#FFF1F3] px-3 py-2 border border-[#FBDDE5]"
                      />
                      <input
                        type="text"
                        dir="ltr"
                        value={b.link || ""}
                        onChange={(e) =>
                          setSecBanners((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, link: e.target.value }
                                : item
                            )
                          )
                        }
                        placeholder="/products"
                        className="rounded-xl bg-[#FFF1F3] px-3 py-2 border border-[#FBDDE5] text-left"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            type="submit"
            className="rounded-xl bg-[#EF7FA3] px-6 py-2.5 font-bold text-white cursor-pointer"
          >
            {editingSecId ? "ذخیره تغییرات بخش ✅" : "+ افزودن به صفحه اصلی"}
          </button>
        </form>

        <div className="space-y-2.5">
          {sections.map((sec, idx) => (
            <div
              key={sec.id}
              className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3.5 border text-xs ${
                sec.isActive
                  ? "bg-white border-[#FBDDE5]"
                  : "bg-gray-50 border-gray-200 opacity-70"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFF1F3] font-bold text-[#7A3550]">
                  {toPersianDigits(idx + 1)}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-[#7A3550]">{sec.title}</span>
                    <span className="rounded-full bg-[#FBDDE5]/70 px-2.5 py-0.5 text-[10px] font-bold text-[#7A3550]">
                      {HOME_SECTION_TYPE_LABELS[sec.type] || sec.type}
                    </span>
                  </div>
                  {sec.subtitle && (
                    <p className="text-[11px] text-[#75646B] truncate mt-0.5">
                      {sec.subtitle}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMoveSection(idx, -1)}
                  className="rounded-lg bg-[#FFF1F3] p-1.5 text-[#7A3550] disabled:opacity-30 cursor-pointer"
                  title="انتقال به بالا"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === sections.length - 1}
                  onClick={() => handleMoveSection(idx, 1)}
                  className="rounded-lg bg-[#FFF1F3] p-1.5 text-[#7A3550] disabled:opacity-30 cursor-pointer"
                  title="انتقال به پایین"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleSection(sec)}
                  className={`rounded-lg p-1.5 cursor-pointer ${
                    sec.isActive
                      ? "bg-[#E3F4E8] text-[#2E8B57]"
                      : "bg-amber-100 text-amber-800"
                  }`}
                  title={sec.isActive ? "مخفی در سایت" : "نمایش در سایت"}
                >
                  {sec.isActive ? (
                    <Eye className="h-3.5 w-3.5" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleStartEditSection(sec)}
                  className="rounded-lg bg-[#FFF1F3] p-1.5 text-blue-600 cursor-pointer"
                  title="ویرایش"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteSection(sec.id)}
                  className="rounded-lg bg-[#FFF1F3] p-1.5 text-rose-500 cursor-pointer"
                  title="حذف"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
