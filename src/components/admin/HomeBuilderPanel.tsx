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
  FileText,
  ExternalLink,
  BarChart3,
  X,
} from "lucide-react";
import { CategoryItem, ProductItem, STORE_CONFIG } from "@/data/mockData";
import {
  CampaignButton,
  CampaignPageItem,
  CampaignPollOption,
  HOME_SECTION_TYPE_LABELS,
  HeroSlideConfig,
  HeroSlideItem,
  HeroSlideLayout,
  HeroSlideTheme,
  HomeSectionConfig,
  HomeSectionItem,
  HomeSectionType,
  PromoBannerItem,
  parseCampaignButtons,
  parseHeroSlideConfig,
  parsePollOptions,
  parseSectionConfig,
  parseStringArray,
} from "@/lib/home-types";
import { toPersianDigits } from "@/lib/utils";

interface HomeBuilderPanelProps {
  categories: CategoryItem[];
  products?: ProductItem[];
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
  products = [],
  showToast,
}: HomeBuilderPanelProps) {
  const [loading, setLoading] = useState(true);
  const [builderTab, setBuilderTab] = useState<"slides" | "sections" | "pages">(
    "slides"
  );
  const [slides, setSlides] = useState<HeroSlideItem[]>([]);
  const [sections, setSections] = useState<HomeSectionItem[]>([]);
  const [pages, setPages] = useState<CampaignPageItem[]>([]);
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
  const [slideLayoutMode, setSlideLayoutMode] =
    useState<HeroSlideLayout>("split");
  const [slideTheme, setSlideTheme] = useState<HeroSlideTheme>("rose");
  const [slideShowStorePerks, setSlideShowStorePerks] = useState(false);
  const [slideCustomTagsText, setSlideCustomTagsText] = useState("");
  const [slideShowCta, setSlideShowCta] = useState(true);
  const [slideOpenInNewTab, setSlideOpenInNewTab] = useState(false);
  const [slideClickableImage, setSlideClickableImage] = useState(false);
  const [slidePosterTextVisible, setSlidePosterTextVisible] = useState(true);
  const [slidePosterOverlay, setSlidePosterOverlay] = useState<
    "none" | "soft" | "dark"
  >("soft");
  const [showSecondaryCta, setShowSecondaryCta] = useState(false);
  const [slideSecondaryCtaText, setSlideSecondaryCtaText] = useState("");
  const [slideSecondaryCtaLink, setSlideSecondaryCtaLink] = useState("");
  const [slideSecondaryNewTab, setSlideSecondaryNewTab] = useState(false);
  const [uploadingSlideImg, setUploadingSlideImg] = useState(false);

  // فرم صفحات اختصاصی (خبر، معرفی کانال، کمپین، نظرسنجی)
  const [editingPageId, setEditingPageId] = useState<string | null>(null);
  const [pageTitle, setPageTitle] = useState("");
  const [pageSlug, setPageSlug] = useState("");
  const [pageBadge, setPageBadge] = useState("");
  const [pageCoverImage, setPageCoverImage] = useState("");
  const [uploadingPageImg, setUploadingPageImg] = useState(false);
  const [pageContent, setPageContent] = useState("");
  const [pageHighlightsText, setPageHighlightsText] = useState("");
  const [pageButtons, setPageButtons] = useState<CampaignButton[]>([]);
  const [hasPagePoll, setHasPagePoll] = useState(false);
  const [pagePollQuestion, setPagePollQuestion] = useState("");
  const [pagePollOptions, setPagePollOptions] = useState<CampaignPollOption[]>([
    { id: "opt-1", label: "", votes: 0 },
    { id: "opt-2", label: "", votes: 0 },
  ]);
  const [pageMetaTitle, setPageMetaTitle] = useState("");
  const [pageMetaDescription, setPageMetaDescription] = useState("");

  // فرم بخش صفحه اصلی
  const [editingSecId, setEditingSecId] = useState<string | null>(null);
  const [secType, setSecType] = useState<HomeSectionType>("promo_banners");
  const [secTitle, setSecTitle] = useState("");
  const [secSubtitle, setSecSubtitle] = useState("");
  const [secLimit, setSecLimit] = useState("4");
  const [secCategorySlug, setSecCategorySlug] = useState(
    categories[0]?.slug || ""
  );
  const [secTheme, setSecTheme] = useState<HeroSlideTheme>("rose");
  const [secAutoplaySec, setSecAutoplaySec] = useState("5");
  const [secSelectionMode, setSecSelectionMode] = useState<"auto" | "manual">(
    "auto"
  );
  const [secProductIds, setSecProductIds] = useState<string[]>([]);
  const [secProductSearch, setSecProductSearch] = useState("");
  const [secShowViewAll, setSecShowViewAll] = useState(true);
  const [secViewAllText, setSecViewAllText] = useState("مشاهده همه");
  const [secViewAllLink, setSecViewAllLink] = useState("");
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
      const [hbRes, pagesRes] = await Promise.all([
        fetch("/api/home-builder?init=1"),
        fetch("/api/pages"),
      ]);
      if (hbRes.ok) {
        const data = await hbRes.json();
        setSlides(data.slides || []);
        setSections(data.sections || []);
        setShowHero(data.showHero ?? true);
        setAutoplaySec(
          String(Math.round((data.heroAutoplayMs || 5000) / 1000))
        );
      }
      if (pagesRes.ok) {
        const pagesData = await pagesRes.json();
        if (Array.isArray(pagesData)) setPages(pagesData);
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
    setSlideLayoutMode("split");
    setSlideTheme("rose");
    setSlideShowStorePerks(false);
    setSlideCustomTagsText("");
    setSlideShowCta(true);
    setSlideOpenInNewTab(false);
    setSlideClickableImage(false);
    setSlidePosterTextVisible(true);
    setSlidePosterOverlay("soft");
    setShowSecondaryCta(false);
    setSlideSecondaryCtaText("");
    setSlideSecondaryCtaLink("");
    setSlideSecondaryNewTab(false);
  };

  const handleSaveSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slideTitle.trim() || !slideImage.trim()) {
      showToast("لطفاً عنوان و تصویر اسلاید را مشخص کنید");
      return;
    }

    const customTags = slideCustomTagsText
      .split(/[،,]/)
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 6);

    const slideConfig: HeroSlideConfig = {
      layoutMode: slideLayoutMode,
      theme: slideTheme,
      showStorePerks: slideShowStorePerks,
      customTags,
      showCta: slideShowCta,
      openInNewTab: slideOpenInNewTab,
      clickableImage: slideClickableImage,
      posterOverlay: slidePosterOverlay,
      posterTextVisible: slidePosterTextVisible,
      ...(showSecondaryCta &&
      slideSecondaryCtaText.trim() &&
      slideSecondaryCtaLink.trim()
        ? {
            secondaryCtaText: slideSecondaryCtaText.trim(),
            secondaryCtaLink: slideSecondaryCtaLink.trim(),
            secondaryOpenInNewTab: slideSecondaryNewTab,
          }
        : {}),
    };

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
        config: slideConfig,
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

  // --- صفحات اختصاصی (خبر، معرفی کانال، کمپین، نظرسنجی) ---
  const resetPageForm = () => {
    setEditingPageId(null);
    setPageTitle("");
    setPageSlug("");
    setPageBadge("");
    setPageCoverImage("");
    setPageContent("");
    setPageHighlightsText("");
    setPageButtons([]);
    setHasPagePoll(false);
    setPagePollQuestion("");
    setPagePollOptions([
      { id: "opt-1", label: "", votes: 0 },
      { id: "opt-2", label: "", votes: 0 },
    ]);
    setPageMetaTitle("");
    setPageMetaDescription("");
  };

  const handleStartEditPage = (p: CampaignPageItem) => {
    setEditingPageId(p.id);
    setPageTitle(p.title);
    setPageSlug(p.slug);
    setPageBadge(p.badge || "");
    setPageCoverImage(p.coverImage || "");
    setPageContent(p.content);
    setPageHighlightsText(parseStringArray(p.highlights).join("\n"));
    setPageButtons(parseCampaignButtons(p.buttons));
    const parsedOpts = parsePollOptions(p.pollOptions);
    const pollActive = Boolean(p.pollQuestion && parsedOpts.length > 0);
    setHasPagePoll(pollActive);
    setPagePollQuestion(p.pollQuestion || "");
    setPagePollOptions(
      parsedOpts.length >= 2
        ? parsedOpts
        : [
            { id: "opt-1", label: "", votes: 0 },
            { id: "opt-2", label: "", votes: 0 },
          ]
    );
    setPageMetaTitle(p.metaTitle || "");
    setPageMetaDescription(p.metaDescription || "");
    document
      .getElementById("campaign-pages-builder")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSavePage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pageTitle.trim() || !pageContent.trim()) {
      showToast("لطفاً عنوان و متن صفحه را وارد کنید");
      return;
    }

    const highlights = pageHighlightsText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    const validButtons = pageButtons.filter(
      (b) => b.label.trim() && b.url.trim()
    );

    const validPollOpts = hasPagePoll
      ? pagePollOptions.filter((o) => o.label.trim())
      : [];

    if (hasPagePoll && (!pagePollQuestion.trim() || validPollOpts.length < 2)) {
      showToast("برای نظرسنجی، سوال و حداقل ۲ گزینه وارد کنید");
      return;
    }

    const isEditing = Boolean(editingPageId);
    const res = await fetch("/api/pages", {
      method: isEditing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(isEditing ? { id: editingPageId } : {}),
        title: pageTitle.trim(),
        slug: pageSlug.trim(),
        badge: pageBadge.trim(),
        coverImage: pageCoverImage.trim(),
        content: pageContent.trim(),
        highlights,
        buttons: validButtons,
        pollQuestion: hasPagePoll ? pagePollQuestion.trim() : "",
        pollOptions: validPollOpts,
        metaTitle: pageMetaTitle.trim(),
        metaDescription: pageMetaDescription.trim(),
      }),
    });

    const data = await res.json().catch(() => null);
    if (res.ok) {
      resetPageForm();
      await loadData();
      showToast(
        isEditing
          ? "صفحه اختصاصی ویرایش شد ✅"
          : `صفحه /p/${data?.slug || ""} ساخته شد ✨`
      );
    } else {
      showToast(data?.error || "خطا در ذخیره صفحه");
    }
  };

  const handleTogglePage = async (p: CampaignPageItem) => {
    const res = await fetch("/api/pages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: p.id, isActive: !p.isActive }),
    });
    if (res.ok) {
      setPages((prev) =>
        prev.map((item) =>
          item.id === p.id ? { ...item, isActive: !p.isActive } : item
        )
      );
    }
  };

  const handleDeletePage = async (id: string) => {
    if (!window.confirm("آیا از حذف این صفحه اختصاصی مطمئن هستید؟")) return;
    const res = await fetch(`/api/pages?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      if (editingPageId === id) resetPageForm();
      setPages((prev) => prev.filter((p) => p.id !== id));
      showToast("صفحه حذف شد");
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
    setSecLimit("8");
    setSecCategorySlug(categories[0]?.slug || "");
    setSecTheme("rose");
    setSecAutoplaySec("5");
    setSecSelectionMode("auto");
    setSecProductIds([]);
    setSecProductSearch("");
    setSecShowViewAll(true);
    setSecViewAllText("مشاهده همه");
    setSecViewAllLink("");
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
    setSecLimit(String(cfg.limit || 8));
    setSecCategorySlug(cfg.categorySlug || categories[0]?.slug || "");
    setSecTheme((cfg.theme as HeroSlideTheme) || "rose");
    setSecAutoplaySec(
      cfg.autoplaySec !== undefined ? String(cfg.autoplaySec) : "5"
    );
    const loadedProdIds = Array.isArray(cfg.productIds) ? cfg.productIds : [];
    setSecSelectionMode(loadedProdIds.length > 0 ? "manual" : "auto");
    setSecProductIds(loadedProdIds);
    setSecProductSearch("");
    setSecShowViewAll(cfg.showViewAll !== false);
    setSecViewAllText(cfg.viewAllText || "مشاهده همه");
    setSecViewAllLink(cfg.viewAllLink || "");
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
    document
      .getElementById("home-sections-builder")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSaveSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!secTitle.trim()) {
      showToast("لطفاً عنوان بخش را وارد کنید");
      return;
    }

    const isShowcase =
      secType === "products_discount" ||
      secType === "products_popular" ||
      secType === "showcase_carousel";

    let config: HomeSectionConfig = {};
    if (isShowcase) {
      if (secSelectionMode === "manual" && secProductIds.length === 0) {
        showToast("لطفاً حداقل یک محصول برای نمایش در اسلایدر انتخاب کنید");
        return;
      }
      config = {
        limit: Math.max(1, Number(secLimit) || 8),
        theme: secTheme,
        autoplaySec: Math.max(0, Math.min(30, Number(secAutoplaySec) || 0)),
        productIds: secSelectionMode === "manual" ? secProductIds : [],
        showViewAll: secShowViewAll,
        viewAllText: secViewAllText.trim() || "مشاهده همه",
        viewAllLink: secViewAllLink.trim() || undefined,
        ...(secType === "showcase_carousel" && secCategorySlug
          ? { categorySlug: secCategorySlug }
          : {}),
      };
    } else if (secType === "products_newest" || secType === "reviews") {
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
    <div className="space-y-6">
      {/* نوار زیرتب‌های منظم برای جلوگیری از شلوغی */}
      <div className="rounded-[20px] bg-[#FFF9F9] p-2.5 shadow-narmi border border-[#FBDDE5] flex flex-wrap items-center gap-2 text-xs font-bold">
        <button
          type="button"
          onClick={() => setBuilderTab("slides")}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 cursor-pointer transition-colors ${
            builderTab === "slides"
              ? "bg-[#EF7FA3] text-white"
              : "text-[#7A3550] hover:bg-[#FFF1F3]"
          }`}
        >
          <Sparkles className="h-4 w-4" />
          <span>اسلایدر بالای صفحه ({toPersianDigits(slides.length)})</span>
        </button>
        <button
          type="button"
          onClick={() => setBuilderTab("sections")}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 cursor-pointer transition-colors ${
            builderTab === "sections"
              ? "bg-[#EF7FA3] text-white"
              : "text-[#7A3550] hover:bg-[#FFF1F3]"
          }`}
        >
          <Layers className="h-4 w-4" />
          <span>بخش‌های صفحه اصلی ({toPersianDigits(sections.length)})</span>
        </button>
        <button
          type="button"
          onClick={() => setBuilderTab("pages")}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 cursor-pointer transition-colors ${
            builderTab === "pages"
              ? "bg-[#EF7FA3] text-white"
              : "text-[#7A3550] hover:bg-[#FFF1F3]"
          }`}
        >
          <FileText className="h-4 w-4" />
          <span>صفحات کمپین و نظرسنجی ({toPersianDigits(pages.length)})</span>
        </button>
      </div>

      {/* بخش ۱: مدیریت اسلایدر چنداسلایده صفحه اصلی */}
      {builderTab === "slides" && (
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
          className="rounded-2xl bg-[#FFF1F3]/70 p-4 border border-[#FBDDE5] space-y-4 text-xs"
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

          {/* انتخاب حالت نمایش و تم رنگی اسلاید */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-xl bg-white p-3 border border-[#FBDDE5] space-y-2">
              <p className="font-bold text-[#7A3550] text-[11px]">
                حالت نمایش اسلاید:
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSlideLayoutMode("split")}
                  className={`rounded-xl px-3 py-2 font-bold border cursor-pointer transition-colors ${
                    slideLayoutMode === "split"
                      ? "bg-[#EF7FA3] text-white border-[#EF7FA3]"
                      : "bg-[#FFF9F9] text-[#5A4A50] border-[#FBDDE5]"
                  }`}
                >
                  متن + عکس کنار هم
                </button>
                <button
                  type="button"
                  onClick={() => setSlideLayoutMode("poster")}
                  className={`rounded-xl px-3 py-2 font-bold border cursor-pointer transition-colors ${
                    slideLayoutMode === "poster"
                      ? "bg-[#EF7FA3] text-white border-[#EF7FA3]"
                      : "bg-[#FFF9F9] text-[#5A4A50] border-[#FBDDE5]"
                  }`}
                >
                  پوستر تمام‌عرض گرافیکی
                </button>
              </div>
            </div>

            <div className="rounded-xl bg-white p-3 border border-[#FBDDE5] space-y-2">
              <p className="font-bold text-[#7A3550] text-[11px]">
                تم رنگی اسلاید و دکمه:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "rose", label: "صورتی نرمی", dot: "bg-[#EF7FA3]" },
                  { id: "bale", label: "سبز بله", dot: "bg-[#0FA978]" },
                  { id: "telegram", label: "آبی تلگرام", dot: "bg-[#229ED9]" },
                  { id: "lavender", label: "یاسی", dot: "bg-[#8B5CF6]" },
                  { id: "cream", label: "کرم گرم", dot: "bg-[#B86B35]" },
                  { id: "dark", label: "تیره شیک", dot: "bg-[#3D1E2E]" },
                ].map((th) => (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => setSlideTheme(th.id as HeroSlideTheme)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold border cursor-pointer ${
                      slideTheme === th.id
                        ? "bg-[#7A3550] text-white border-[#7A3550]"
                        : "bg-[#FFF9F9] text-[#5A4A50] border-[#FBDDE5]"
                    }`}
                  >
                    <span className={`h-2.5 w-2.5 rounded-full ${th.dot}`} />
                    <span>{th.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {slideLayoutMode === "poster" && (
            <div className="rounded-xl bg-white p-3 border border-[#FBDDE5] flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 font-bold text-[#7A3550] cursor-pointer">
                <input
                  type="checkbox"
                  checked={slidePosterTextVisible}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setSlidePosterTextVisible(checked);
                    if (!checked) setSlideClickableImage(true);
                  }}
                  className="accent-[#EF7FA3]"
                />
                <span>
                  نمایش متن و دکمه روی پوستر (برای پوستر آماده دارای متن، تیک
                  را بردارید)
                </span>
              </label>

              {slidePosterTextVisible && (
                <select
                  value={slidePosterOverlay}
                  onChange={(e) =>
                    setSlidePosterOverlay(
                      e.target.value as "none" | "soft" | "dark"
                    )
                  }
                  className="rounded-lg bg-[#FFF1F3] px-2.5 py-1.5 border border-[#FBDDE5] text-[11px] font-bold text-[#7A3550]"
                >
                  <option value="soft">سایه ملایم برای خوانایی متن</option>
                  <option value="dark">سایه تیره‌تر</option>
                  <option value="none">بدون سایه اضافی</option>
                </select>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={slideTitle}
              onChange={(e) => setSlideTitle(e.target.value)}
              placeholder="عنوان اصلی اسلاید (برای سئو و جایگزین عکس هم استفاده می‌شود) *"
              className="rounded-xl bg-white px-3.5 py-2.5 border border-[#FBDDE5]"
            />
            <input
              type="text"
              value={slideBadge}
              onChange={(e) => setSlideBadge(e.target.value)}
              placeholder="برچسب بالای عنوان (اختیاری - مثلاً: کانال رسمی بله)"
              className="rounded-xl bg-white px-3.5 py-2.5 border border-[#FBDDE5]"
            />
          </div>

          <textarea
            rows={2}
            value={slideSubtitle}
            onChange={(e) => setSlideSubtitle(e.target.value)}
            placeholder="توضیح کوتاه اسلاید (اختیاری)"
            className="w-full rounded-xl bg-white px-3.5 py-2.5 border border-[#FBDDE5]"
          />

          {/* دکمه اصلی و انتخاب مقصد */}
          <div className="rounded-xl bg-white p-3.5 border border-[#FBDDE5] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex items-center gap-1.5 font-bold text-[#7A3550] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={slideShowCta}
                    onChange={(e) => setSlideShowCta(e.target.checked)}
                    className="accent-[#EF7FA3]"
                  />
                  <span>نمایش دکمه اصلی</span>
                </label>
                <label className="inline-flex items-center gap-1.5 font-bold text-[#7A3550] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={slideClickableImage}
                    onChange={(e) => setSlideClickableImage(e.target.checked)}
                    className="accent-[#EF7FA3]"
                  />
                  <span>کلیک روی تصویر هم لینک را باز کند</span>
                </label>
                <label className="inline-flex items-center gap-1.5 font-bold text-[#7A3550] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={slideOpenInNewTab}
                    onChange={(e) => setSlideOpenInNewTab(e.target.checked)}
                    className="accent-[#EF7FA3]"
                  />
                  <span>باز شدن در تب جدید</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {slideShowCta && (
                <input
                  type="text"
                  value={slideCtaText}
                  onChange={(e) => setSlideCtaText(e.target.value)}
                  placeholder="متن دکمه (مثلاً: عضویت در کانال بله)"
                  className="rounded-xl bg-[#FFF9F9] px-3.5 py-2.5 border border-[#FBDDE5]"
                />
              )}
              <input
                type="text"
                dir="ltr"
                value={slideCtaLink}
                onChange={(e) => setSlideCtaLink(e.target.value)}
                placeholder="/products یا https://ble.ir/Narmishop_ir"
                className={`rounded-xl bg-[#FFF9F9] px-3.5 py-2.5 border border-[#FBDDE5] text-left ${
                  !slideShowCta ? "sm:col-span-2" : ""
                }`}
              />
            </div>

            <div className="space-y-2 pt-1">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="text-[#75646B] font-semibold">
                  مقصد سریع:
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSlideCtaLink("/products");
                    setSlideOpenInNewTab(false);
                  }}
                  className="rounded-lg bg-[#FFF1F3] px-2.5 py-1 border border-[#FBDDE5] font-semibold text-[#7A3550] cursor-pointer"
                >
                  همه محصولات
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSlideCtaLink("/products?sort=discount");
                    setSlideOpenInNewTab(false);
                  }}
                  className="rounded-lg bg-[#FFF1F3] px-2.5 py-1 border border-[#FBDDE5] font-semibold text-[#7A3550] cursor-pointer"
                >
                  تخفیف‌دارها
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSlideCtaLink(
                      `https://ble.ir/${STORE_CONFIG.baleChannelHandle}`
                    );
                    setSlideOpenInNewTab(true);
                  }}
                  className="rounded-lg bg-[#E8FAF4] px-2.5 py-1 border border-[#0FA978]/30 font-bold text-[#0FA978] cursor-pointer"
                >
                  کانال بله مستقیم
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSlideCtaLink(
                      `https://t.me/${STORE_CONFIG.telegramHandle}`
                    );
                    setSlideOpenInNewTab(true);
                  }}
                  className="rounded-lg bg-[#EFF8FE] px-2.5 py-1 border border-[#229ED9]/30 font-bold text-[#229ED9] cursor-pointer"
                >
                  تلگرام مستقیم
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSlideCtaLink(
                      `https://instagram.com/${STORE_CONFIG.instagramHandle}`
                    );
                    setSlideOpenInNewTab(true);
                  }}
                  className="rounded-lg bg-[#FFF1F3] px-2.5 py-1 border border-[#E1306C]/30 font-bold text-[#E1306C] cursor-pointer"
                >
                  اینستاگرام
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  value=""
                  onChange={(e) => {
                    if (!e.target.value) return;
                    setSlideCtaLink(`/products?category=${e.target.value}`);
                    setSlideOpenInNewTab(false);
                  }}
                  className="rounded-lg bg-[#FFF9F9] px-2.5 py-1.5 border border-[#FBDDE5] text-[11px] text-[#7A3550]"
                >
                  <option value="">انتخاب یک دسته‌بندی...</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      دسته: {c.name}
                    </option>
                  ))}
                </select>

                <select
                  value=""
                  onChange={(e) => {
                    if (!e.target.value) return;
                    setSlideCtaLink(`/product/${encodeURIComponent(e.target.value)}`);
                    setSlideOpenInNewTab(false);
                  }}
                  className="rounded-lg bg-[#FFF9F9] px-2.5 py-1.5 border border-[#FBDDE5] text-[11px] text-[#7A3550]"
                >
                  <option value="">لینک به یک محصول خاص...</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.slug}>
                      محصول: {p.title}
                    </option>
                  ))}
                </select>

                <div className="flex gap-1.5">
                  <select
                    value=""
                    onChange={(e) => {
                      if (!e.target.value) return;
                      setSlideCtaLink(`/p/${encodeURIComponent(e.target.value)}`);
                      setSlideOpenInNewTab(false);
                    }}
                    className="flex-1 rounded-lg bg-[#FFF9F9] px-2.5 py-1.5 border border-[#FBDDE5] text-[11px] text-[#7A3550]"
                  >
                    <option value="">انتخاب صفحه اختصاصی...</option>
                    {pages.map((pg) => (
                      <option key={pg.id} value={pg.slug}>
                        صفحه: {pg.title}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      document
                        .getElementById("campaign-pages-builder")
                        ?.scrollIntoView({ behavior: "smooth" })
                    }
                    className="rounded-lg bg-[#FBDDE5] px-2 py-1 text-[10px] font-bold text-[#7A3550] shrink-0 cursor-pointer"
                    title="ساخت صفحه اختصاصی جدید"
                  >
                    + صفحه جدید
                  </button>
                </div>
              </div>
            </div>

            <div className="border-t border-[#FBDDE5] pt-2.5 space-y-2">
              <label className="inline-flex items-center gap-1.5 font-bold text-[#7A3550] cursor-pointer">
                <input
                  type="checkbox"
                  checked={showSecondaryCta}
                  onChange={(e) => setShowSecondaryCta(e.target.checked)}
                  className="accent-[#EF7FA3]"
                />
                <span>افزودن دکمه دوم (اختیاری)</span>
              </label>

              {showSecondaryCta && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={slideSecondaryCtaText}
                    onChange={(e) => setSlideSecondaryCtaText(e.target.value)}
                    placeholder="متن دکمه دوم"
                    className="rounded-xl bg-[#FFF9F9] px-3 py-2 border border-[#FBDDE5]"
                  />
                  <input
                    type="text"
                    dir="ltr"
                    value={slideSecondaryCtaLink}
                    onChange={(e) => setSlideSecondaryCtaLink(e.target.value)}
                    placeholder="لینک دکمه دوم"
                    className="rounded-xl bg-[#FFF9F9] px-3 py-2 border border-[#FBDDE5] text-left"
                  />
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#7A3550] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={slideSecondaryNewTab}
                      onChange={(e) => setSlideSecondaryNewTab(e.target.checked)}
                      className="accent-[#EF7FA3]"
                    />
                    <span>دکمه دوم در تب جدید</span>
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* نشان‌ها و تگ‌های پایین اسلاید */}
          <div className="rounded-xl bg-white p-3.5 border border-[#FBDDE5] space-y-2.5">
            <label className="inline-flex items-center gap-2 font-bold text-[#7A3550] cursor-pointer">
              <input
                type="checkbox"
                checked={slideShowStorePerks}
                onChange={(e) => setSlideShowStorePerks(e.target.checked)}
                className="accent-[#EF7FA3]"
              />
              <span>
                نمایش نشان‌های پیش‌فرض فروشگاه (تخفیف خرید اول و ارسال رایگان)
                روی این اسلاید
              </span>
            </label>

            <div>
              <label className="block text-[11px] font-semibold text-[#75646B] mb-1">
                تگ‌ها / نکات کوتاه دلخواه پایین اسلاید (اختیاری — با ویرگول «،»
                جدا کنید؛ اگر خالی باشد چیزی نشان داده نمی‌شود)
              </label>
              <input
                type="text"
                value={slideCustomTagsText}
                onChange={(e) => setSlideCustomTagsText(e.target.value)}
                placeholder="مثلاً: اطلاع‌رسانی شارژ مدل‌ها، کد تخفیف اختصاصی اعضا"
                className="w-full rounded-xl bg-[#FFF9F9] px-3.5 py-2 border border-[#FBDDE5]"
              />
            </div>
          </div>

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
                    const cfg = parseHeroSlideConfig(sl.config);
                    setEditingSlideId(sl.id);
                    setSlideBadge(sl.badge || "");
                    setSlideTitle(sl.title);
                    setSlideSubtitle(sl.subtitle || "");
                    setSlideImage(sl.image);
                    setSlideCtaText(sl.ctaText);
                    setSlideCtaLink(sl.ctaLink);
                    setSlideLayoutMode(cfg.layoutMode);
                    setSlideTheme(cfg.theme);
                    setSlideShowStorePerks(cfg.showStorePerks);
                    setSlideCustomTagsText(cfg.customTags.join("، "));
                    setSlideShowCta(cfg.showCta);
                    setSlideOpenInNewTab(cfg.openInNewTab);
                    setSlideClickableImage(cfg.clickableImage);
                    setSlidePosterTextVisible(cfg.posterTextVisible);
                    setSlidePosterOverlay(cfg.posterOverlay);
                    const hasSec = Boolean(
                      cfg.secondaryCtaText && cfg.secondaryCtaLink
                    );
                    setShowSecondaryCta(hasSec);
                    setSlideSecondaryCtaText(cfg.secondaryCtaText || "");
                    setSlideSecondaryCtaLink(cfg.secondaryCtaLink || "");
                    setSlideSecondaryNewTab(Boolean(cfg.secondaryOpenInNewTab));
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
      )}

      {/* بخش جدید: مدیریت صفحات اختصاصی (خبر، معرفی کانال، کمپین و نظرسنجی) */}
      {builderTab === "pages" && (
      <div
        id="campaign-pages-builder"
        className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#FBDDE5] pb-4">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-[#EF7FA3]" />
            <div>
              <h2 className="text-base font-bold text-[#7A3550]">
                صفحات اختصاصی (خبر، معرفی کانال بله، کمپین یا نظرسنجی)
              </h2>
              <p className="text-[11px] text-[#75646B]">
                صفحه اختصاصی بسازید و لینک آن را به دکمه‌های اسلایدر یا بنرها
                وصل کنید (آدرس به صورت <code>/p/نام-صفحه</code> ساخته می‌شود).
              </p>
            </div>
          </div>
          {editingPageId && (
            <button
              type="button"
              onClick={resetPageForm}
              className="text-xs font-bold text-rose-600 cursor-pointer"
            >
              انصراف از ویرایش
            </button>
          )}
        </div>

        <form
          onSubmit={handleSavePage}
          className="rounded-2xl bg-[#FFF1F3]/70 p-4 border border-[#FBDDE5] space-y-4 text-xs"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={pageTitle}
              onChange={(e) => setPageTitle(e.target.value)}
              placeholder="عنوان صفحه * (مثلاً: به کانال بله نرمی‌شاپ بپیوندید)"
              className="rounded-xl bg-white px-3.5 py-2.5 border border-[#FBDDE5]"
            />
            <input
              type="text"
              dir="ltr"
              value={pageSlug}
              onChange={(e) => setPageSlug(e.target.value)}
              placeholder="نام آدرس / Slug (اختیاری - مثلاً: bale-channel)"
              className="rounded-xl bg-white px-3.5 py-2.5 border border-[#FBDDE5] text-left"
            />
            <input
              type="text"
              value={pageBadge}
              onChange={(e) => setPageBadge(e.target.value)}
              placeholder="برچسب (مثلاً: اطلاعیه، کانال بله، نظرسنجی)"
              className="rounded-xl bg-white px-3.5 py-2.5 border border-[#FBDDE5]"
            />
          </div>

          <textarea
            rows={4}
            value={pageContent}
            onChange={(e) => setPageContent(e.target.value)}
            placeholder="متن کامل صفحه، خبر، توضیحات کمپین یا دلیل عضویت در کانال..."
            className="w-full rounded-xl bg-white px-3.5 py-2.5 border border-[#FBDDE5]"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <textarea
              rows={3}
              value={pageHighlightsText}
              onChange={(e) => setPageHighlightsText(e.target.value)}
              placeholder="نکات یا مزایا (اختیاری - هر نکته در یک خط جدید)&#10;مثلاً: اطلاع سریع از شارژ مدل‌های جدید&#10;کد تخفیف اختصاصی اعضای کانال"
              className="w-full rounded-xl bg-white px-3.5 py-2.5 border border-[#FBDDE5]"
            />

            <div className="rounded-xl bg-white p-3 border border-[#FBDDE5] flex flex-col justify-between gap-2">
              <p className="font-bold text-[#7A3550] text-[11px]">
                تصویر بنر بالای صفحه (اختیاری):
              </p>
              <div className="flex items-center gap-3">
                {pageCoverImage && (
                  <div className="relative h-14 w-24 shrink-0">
                    <img
                      src={pageCoverImage}
                      alt="کاور صفحه"
                      className="h-full w-full rounded-xl object-cover border border-[#FBDDE5]"
                    />
                    <button
                      type="button"
                      onClick={() => setPageCoverImage("")}
                      className="absolute -top-1.5 -right-1.5 rounded-full bg-rose-500 p-0.5 text-white cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                )}
                <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#FBDDE5] px-3.5 py-2 font-bold text-[#7A3550] cursor-pointer">
                  <Upload className="h-4 w-4" />
                  <span>
                    {uploadingPageImg
                      ? "در حال آپلود..."
                      : pageCoverImage
                      ? "تغییر تصویر"
                      : "آپلود تصویر صفحه"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      setUploadingPageImg(true);
                      const url = await uploadImage(f);
                      if (url) setPageCoverImage(url);
                      setUploadingPageImg(false);
                    }}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* دکمه‌های صفحه */}
          <div className="rounded-xl bg-white p-3.5 border border-[#FBDDE5] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-[#7A3550]">
                دکمه‌های اقدام در صفحه (اختیاری):
              </span>
              <div className="flex flex-wrap gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() =>
                    setPageButtons((prev) => [
                      ...prev,
                      {
                        label: "عضویت در کانال بله نرمی‌شاپ",
                        url: `https://ble.ir/${STORE_CONFIG.baleChannelHandle}`,
                        style: "bale",
                        newTab: true,
                      },
                    ])
                  }
                  className="rounded-lg bg-[#E8FAF4] px-2.5 py-1 font-bold text-[#0FA978] border border-[#0FA978]/30 cursor-pointer"
                >
                  + دکمه کانال بله
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setPageButtons((prev) => [
                      ...prev,
                      {
                        label: "عضویت در تلگرام نرمی‌شاپ",
                        url: `https://t.me/${STORE_CONFIG.telegramHandle}`,
                        style: "telegram",
                        newTab: true,
                      },
                    ])
                  }
                  className="rounded-lg bg-[#EFF8FE] px-2.5 py-1 font-bold text-[#229ED9] border border-[#229ED9]/30 cursor-pointer"
                >
                  + دکمه تلگرام
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setPageButtons((prev) => [
                      ...prev,
                      {
                        label: "مشاهده محصولات فروشگاه",
                        url: "/products",
                        style: "rose",
                        newTab: false,
                      },
                    ])
                  }
                  className="rounded-lg bg-[#FFF1F3] px-2.5 py-1 font-bold text-[#7A3550] border border-[#FBDDE5] cursor-pointer"
                >
                  + دکمه محصولات / دلخواه
                </button>
              </div>
            </div>

            {pageButtons.map((btn, bIdx) => (
              <div
                key={bIdx}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center rounded-xl bg-[#FFF9F9] p-2.5 border border-[#FBDDE5]"
              >
                <input
                  type="text"
                  value={btn.label}
                  onChange={(e) =>
                    setPageButtons((prev) =>
                      prev.map((item, i) =>
                        i === bIdx ? { ...item, label: e.target.value } : item
                      )
                    )
                  }
                  placeholder="متن دکمه"
                  className="sm:col-span-4 rounded-lg bg-white px-2.5 py-1.5 border border-[#FBDDE5]"
                />
                <input
                  type="text"
                  dir="ltr"
                  value={btn.url}
                  onChange={(e) =>
                    setPageButtons((prev) =>
                      prev.map((item, i) =>
                        i === bIdx ? { ...item, url: e.target.value } : item
                      )
                    )
                  }
                  placeholder="https://... یا /products"
                  className="sm:col-span-4 rounded-lg bg-white px-2.5 py-1.5 border border-[#FBDDE5] text-left"
                />
                <select
                  value={btn.style || "rose"}
                  onChange={(e) =>
                    setPageButtons((prev) =>
                      prev.map((item, i) =>
                        i === bIdx
                          ? {
                              ...item,
                              style: e.target.value as CampaignButton["style"],
                            }
                          : item
                      )
                    )
                  }
                  className="sm:col-span-2 rounded-lg bg-white px-2 py-1.5 border border-[#FBDDE5]"
                >
                  <option value="rose">صورتی</option>
                  <option value="bale">سبز بله</option>
                  <option value="telegram">آبی تلگرام</option>
                  <option value="instagram">اینستاگرام</option>
                  <option value="outline">ساده</option>
                </select>
                <div className="sm:col-span-2 flex items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-1 text-[10px] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(btn.newTab)}
                      onChange={(e) =>
                        setPageButtons((prev) =>
                          prev.map((item, i) =>
                            i === bIdx
                              ? { ...item, newTab: e.target.checked }
                              : item
                          )
                        )
                      }
                      className="accent-[#EF7FA3]"
                    />
                    <span>تب جدید</span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setPageButtons((prev) => prev.filter((_, i) => i !== bIdx))
                    }
                    className="rounded-lg bg-rose-50 p-1 text-rose-500 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* نظرسنجی تعاملی اختیاری */}
          <div className="rounded-xl bg-white p-3.5 border border-[#FBDDE5] space-y-3">
            <label className="inline-flex items-center gap-2 font-bold text-[#7A3550] cursor-pointer">
              <input
                type="checkbox"
                checked={hasPagePoll}
                onChange={(e) => setHasPagePoll(e.target.checked)}
                className="accent-[#EF7FA3]"
              />
              <BarChart3 className="h-4 w-4 text-[#EF7FA3]" />
              <span>افزودن نظرسنجی تعاملی به این صفحه</span>
            </label>

            {hasPagePoll && (
              <div className="space-y-2.5 pt-1">
                <input
                  type="text"
                  value={pagePollQuestion}
                  onChange={(e) => setPagePollQuestion(e.target.value)}
                  placeholder="سوال نظرسنجی * (مثلاً: دوست دارید مدل بعدی چه رنگی شارژ شود؟)"
                  className="w-full rounded-xl bg-[#FFF9F9] px-3.5 py-2 border border-[#FBDDE5]"
                />
                <div className="space-y-2">
                  {pagePollOptions.map((opt, oIdx) => (
                    <div key={opt.id} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={opt.label}
                        onChange={(e) =>
                          setPagePollOptions((prev) =>
                            prev.map((item, i) =>
                              i === oIdx
                                ? { ...item, label: e.target.value }
                                : item
                            )
                          )
                        }
                        placeholder={`گزینه ${toPersianDigits(oIdx + 1)}`}
                        className="flex-1 rounded-lg bg-[#FFF9F9] px-3 py-1.5 border border-[#FBDDE5]"
                      />
                      <span className="text-[11px] text-[#75646B] shrink-0">
                        {toPersianDigits(opt.votes)} رای
                      </span>
                      {pagePollOptions.length > 2 && (
                        <button
                          type="button"
                          onClick={() =>
                            setPagePollOptions((prev) =>
                              prev.filter((_, i) => i !== oIdx)
                            )
                          }
                          className="rounded-lg bg-rose-50 p-1 text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setPagePollOptions((prev) => [
                        ...prev,
                        {
                          id: `opt-${Date.now().toString().slice(-4)}`,
                          label: "",
                          votes: 0,
                        },
                      ])
                    }
                    className="rounded-lg bg-[#FFF1F3] px-3 py-1 text-[11px] font-bold text-[#7A3550] border border-[#FBDDE5] cursor-pointer"
                  >
                    + افزودن گزینه نظرسنجی
                  </button>
                </div>
              </div>
            )}
          </div>

          <details className="rounded-xl bg-white/80 p-3 border border-[#FBDDE5]">
            <summary className="text-[11px] font-bold text-[#7A3550] cursor-pointer select-none">
              تنظیمات سئو صفحه (اختیاری)
            </summary>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2.5">
              <input
                type="text"
                value={pageMetaTitle}
                onChange={(e) => setPageMetaTitle(e.target.value)}
                placeholder="Meta Title سئو (اختیاری)"
                className="rounded-xl bg-white px-3 py-2 border border-[#FBDDE5]"
              />
              <input
                type="text"
                value={pageMetaDescription}
                onChange={(e) => setPageMetaDescription(e.target.value)}
                placeholder="Meta Description سئو (اختیاری)"
                className="rounded-xl bg-white px-3 py-2 border border-[#FBDDE5]"
              />
            </div>
          </details>

          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-xl bg-[#EF7FA3] px-5 py-2.5 font-bold text-white cursor-pointer"
            >
              {editingPageId
                ? "ذخیره ویرایش صفحه ✅"
                : "+ ساخت و انتشار صفحه اختصاصی"}
            </button>
          </div>
        </form>

        {pages.length > 0 && (
          <div className="space-y-2">
            {pages.map((p) => {
              const pVotes = parsePollOptions(p.pollOptions).reduce(
                (s, o) => s + o.votes,
                0
              );
              return (
                <div
                  key={p.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3 border text-xs ${
                    p.isActive
                      ? "bg-white border-[#FBDDE5]"
                      : "bg-gray-50 border-gray-200 opacity-70"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[#7A3550]">
                        {p.title}
                      </span>
                      {p.badge && (
                        <span className="rounded-full bg-[#FFF1F3] px-2 py-0.5 text-[10px] font-bold text-[#7A3550]">
                          {p.badge}
                        </span>
                      )}
                      {p.pollQuestion && (
                        <span className="rounded-full bg-[#E8FAF4] px-2 py-0.5 text-[10px] font-bold text-[#0FA978]">
                          نظرسنجی ({toPersianDigits(pVotes)} رای)
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#75646B] mt-0.5" dir="ltr">
                      /p/{p.slug}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSlideCtaLink(`/p/${p.slug}`);
                        setSlideOpenInNewTab(false);
                        setBuilderTab("slides");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                        showToast("لینک صفحه روی فرم اسلایدر قرار گرفت ⬆️");
                      }}
                      className="rounded-lg bg-[#FBDDE5] px-2.5 py-1.5 text-[11px] font-bold text-[#7A3550] cursor-pointer"
                    >
                      اتصال به اسلایدر
                    </button>
                    <a
                      href={`/p/${encodeURIComponent(p.slug)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg bg-[#FFF1F3] p-1.5 text-[#7A3550]"
                      title="مشاهده صفحه در سایت"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleTogglePage(p)}
                      className={`rounded-lg p-1.5 cursor-pointer ${
                        p.isActive
                          ? "bg-[#E3F4E8] text-[#2E8B57]"
                          : "bg-amber-100 text-amber-800"
                      }`}
                      title={p.isActive ? "مخفی کردن" : "انتشار"}
                    >
                      {p.isActive ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStartEditPage(p)}
                      className="rounded-lg bg-[#FFF1F3] p-1.5 text-blue-600 cursor-pointer"
                      title="ویرایش"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePage(p.id)}
                      className="rounded-lg bg-[#FFF1F3] p-1.5 text-rose-500 cursor-pointer"
                      title="حذف"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      )}

      {/* بخش ۲: چیدمان بخش‌های صفحه اصلی و پوسترها */}
      {builderTab === "sections" && (
      <div
        id="home-sections-builder"
        className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-5"
      >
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
            secType === "products_category" ||
            secType === "blog_posts" ||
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

          {(secType === "products_discount" ||
            secType === "products_popular" ||
            secType === "showcase_carousel") && (
            <div className="rounded-xl bg-white p-3.5 border border-[#FBDDE5] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#FBDDE5] pb-2.5">
                <span className="font-bold text-[#7A3550]">
                  تنظیمات باکس اسلایدی ویترینی
                </span>
                <span className="text-[11px] text-[#75646B]">
                  انتخاب رنگ باکس، زمان ورق‌خوردن خودکار و محصولات داخل آن
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-[#7A3550] mb-1">
                    تم رنگی باکس
                  </label>
                  <select
                    value={secTheme}
                    onChange={(e) =>
                      setSecTheme(e.target.value as HeroSlideTheme)
                    }
                    className="w-full rounded-xl bg-[#FFF9F9] px-3 py-2 border border-[#FBDDE5]"
                  >
                    <option value="rose">صورتی نرمی‌شاپ</option>
                    <option value="bale">سبز بله</option>
                    <option value="telegram">آبی تلگرام</option>
                    <option value="lavender">یاسی پاستلی</option>
                    <option value="cream">کرم گرم</option>
                    <option value="dark">تیره لوکس</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#7A3550] mb-1">
                    زمان ورق‌خوردن خودکار (ثانیه)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    value={secAutoplaySec}
                    onChange={(e) => setSecAutoplaySec(e.target.value)}
                    className="w-full rounded-xl bg-[#FFF9F9] px-3 py-2 border border-[#FBDDE5]"
                  />
                  <span className="text-[10px] text-[#75646B]">
                    عدد ۰ = فقط دستی با فلش و کشیدن انگشت
                  </span>
                </div>

                <div>
                  <label className="block font-bold text-[#7A3550] mb-1">
                    نحوه انتخاب محصولات
                  </label>
                  <select
                    value={secSelectionMode}
                    onChange={(e) =>
                      setSecSelectionMode(e.target.value as "auto" | "manual")
                    }
                    className="w-full rounded-xl bg-[#FFF9F9] px-3 py-2 border border-[#FBDDE5]"
                  >
                    <option value="auto">خودکار (تخفیف / محبوب / دسته)</option>
                    <option value="manual">انتخاب دستی محصولات دلخواه</option>
                  </select>
                </div>
              </div>

              {secSelectionMode === "auto" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {secType === "showcase_carousel" && (
                    <div>
                      <label className="block font-bold text-[#7A3550] mb-1">
                        فیلتر دسته‌بندی (اختیاری)
                      </label>
                      <select
                        value={secCategorySlug}
                        onChange={(e) => setSecCategorySlug(e.target.value)}
                        className="w-full rounded-xl bg-[#FFF9F9] px-3 py-2 border border-[#FBDDE5]"
                      >
                        <option value="">همه دسته‌بندی‌ها</option>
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
                      حداکثر تعداد محصول در اسلایدر
                    </label>
                    <input
                      type="number"
                      min={2}
                      max={20}
                      value={secLimit}
                      onChange={(e) => setSecLimit(e.target.value)}
                      className="w-full rounded-xl bg-[#FFF9F9] px-3 py-2 border border-[#FBDDE5]"
                    />
                  </div>
                </div>
              ) : (
                <div className="rounded-xl bg-[#FFF9F9] p-3 border border-[#FBDDE5] space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-[#7A3550] text-[11px]">
                      محصولات انتخاب‌شده ({toPersianDigits(secProductIds.length)}):
                    </span>
                    <input
                      type="text"
                      value={secProductSearch}
                      onChange={(e) => setSecProductSearch(e.target.value)}
                      placeholder="جستجوی محصول برای افزودن..."
                      className="rounded-lg bg-white px-3 py-1.5 border border-[#FBDDE5] text-[11px] w-full sm:w-56"
                    />
                  </div>

                  {secProductIds.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {secProductIds.map((pid, pIdx) => {
                        const pObj = products.find((x) => x.id === pid);
                        if (!pObj) return null;
                        return (
                          <span
                            key={pid}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#FBDDE5] px-2.5 py-1 text-[11px] font-bold text-[#7A3550]"
                          >
                            <span>
                              {toPersianDigits(pIdx + 1)}. {pObj.title}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setSecProductIds((prev) =>
                                  prev.filter((id) => id !== pid)
                                )
                              }
                              className="text-rose-600 cursor-pointer"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        );
                      })}
                    </div>
                  )}

                  <div className="max-h-40 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                    {products
                      .filter((p) =>
                        !secProductSearch.trim()
                          ? true
                          : p.title
                              .toLowerCase()
                              .includes(secProductSearch.trim().toLowerCase())
                      )
                      .map((p) => {
                        const checked = secProductIds.includes(p.id);
                        return (
                          <label
                            key={p.id}
                            className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 border text-[11px] cursor-pointer ${
                              checked
                                ? "bg-[#FFF1F3] border-[#EF7FA3] font-bold text-[#7A3550]"
                                : "bg-white border-[#FBDDE5] text-[#5A4A50]"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSecProductIds((prev) => [...prev, p.id]);
                                } else {
                                  setSecProductIds((prev) =>
                                    prev.filter((id) => id !== p.id)
                                  );
                                }
                              }}
                              className="accent-[#EF7FA3]"
                            />
                            <img
                              src={p.images[0] || "/images/logo.png"}
                              alt={p.title}
                              className="h-7 w-6 rounded object-cover shrink-0"
                            />
                            <span className="truncate">{p.title}</span>
                          </label>
                        );
                      })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end pt-1 border-t border-[#FBDDE5]">
                <label className="inline-flex items-center gap-2 font-bold text-[#7A3550] py-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={secShowViewAll}
                    onChange={(e) => setSecShowViewAll(e.target.checked)}
                    className="accent-[#EF7FA3]"
                  />
                  <span>نمایش دکمه پایین باکس</span>
                </label>

                {secShowViewAll && (
                  <>
                    <input
                      type="text"
                      value={secViewAllText}
                      onChange={(e) => setSecViewAllText(e.target.value)}
                      placeholder="متن دکمه (مثلاً: مشاهده همه)"
                      className="rounded-xl bg-[#FFF9F9] px-3 py-2 border border-[#FBDDE5]"
                    />
                    <input
                      type="text"
                      dir="ltr"
                      value={secViewAllLink}
                      onChange={(e) => setSecViewAllLink(e.target.value)}
                      placeholder="لینک دکمه (اختیاری - پیش‌فرض خودکار)"
                      className="rounded-xl bg-[#FFF9F9] px-3 py-2 border border-[#FBDDE5] text-left"
                    />
                  </>
                )}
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
      )}
    </div>
  );
}
