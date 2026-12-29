"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  ExternalLink,
  Upload,
  Sparkles,
  Search,
  Star,
  Clock,
  Check,
  Heading2,
  Heading3,
  List,
  Quote,
  Link2,
} from "lucide-react";
import { ProductItem } from "@/data/mockData";
import { BlogPostItem, parseStringArray } from "@/lib/home-types";
import { formatPersianDate, toPersianDigits } from "@/lib/utils";

interface AdminBlogPanelProps {
  products: ProductItem[];
  showToast: (msg: string) => void;
}

const BLOG_CATEGORIES = [
  "راهنمای خرید",
  "پارچه‌شناسی",
  "راهنمای سایزبندی",
  "شستشو و نگهداری",
  "استایل خانگی",
];

export default function AdminBlogPanel({
  products,
  showToast,
}: AdminBlogPanelProps) {
  const [posts, setPosts] = useState<BlogPostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [subTab, setSubTab] = useState<"list" | "form">("list");
  const [searchQuery, setSearchQuery] = useState("");

  // فرم مقاله
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("راهنمای خرید");
  const [readingTime, setReadingTime] = useState("4");
  const [authorName, setAuthorName] = useState("تحریریه نرمی‌شاپ");
  const [coverImage, setCoverImage] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [relatedProductIds, setRelatedProductIds] = useState<string[]>([]);
  const [productPickerQuery, setProductPickerQuery] = useState("");
  const [insertLinkProductSlug, setInsertLinkProductSlug] = useState("");
  const [isPublished, setIsPublished] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [uploadingCover, setUploadingCover] = useState(false);
  const [saving, setSaving] = useState(false);

  const contentRef = useRef<HTMLTextAreaElement | null>(null);

  const loadPosts = async () => {
    try {
      const res = await fetch("/api/blog");
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) setPosts(data);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setCategory("راهنمای خرید");
    setReadingTime("4");
    setAuthorName("تحریریه نرمی‌شاپ");
    setCoverImage("");
    setExcerpt("");
    setContent("");
    setTagsText("");
    setRelatedProductIds([]);
    setIsPublished(true);
    setIsFeatured(false);
    setMetaTitle("");
    setMetaDescription("");
  };

  const handleStartEdit = (post: BlogPostItem) => {
    setEditingId(post.id);
    setTitle(post.title);
    setSlug(post.slug);
    setCategory(post.category || "راهنمای خرید");
    setReadingTime(String(post.readingTime || 4));
    setAuthorName(post.authorName || "تحریریه نرمی‌شاپ");
    setCoverImage(post.coverImage || "");
    setExcerpt(post.excerpt || "");
    setContent(post.content || "");
    setTagsText(parseStringArray(post.tags).join("، "));
    setRelatedProductIds(parseStringArray(post.relatedProductIds));
    setIsPublished(post.isPublished);
    setIsFeatured(post.isFeatured);
    setMetaTitle(post.metaTitle || "");
    setMetaDescription(post.metaDescription || "");
    setSubTab("form");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleUploadCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (res.ok && data.url) {
        setCoverImage(data.url);
        showToast("تصویر کاور مقاله بارگذاری شد 📸");
      } else {
        showToast(data.error || "خطا در آپلود تصویر");
      }
    } catch {
      showToast("خطا در آپلود تصویر");
    } finally {
      setUploadingCover(false);
    }
  };

  const insertSnippet = (snippet: string) => {
    const el = contentRef.current;
    if (!el) {
      setContent((prev) => (prev ? `${prev}\n${snippet}` : snippet));
      return;
    }
    const start = el.selectionStart ?? content.length;
    const end = el.selectionEnd ?? content.length;
    const next =
      content.slice(0, start) +
      (start > 0 && content[start - 1] !== "\n" ? "\n" : "") +
      snippet +
      content.slice(end);
    setContent(next);
    requestAnimationFrame(() => {
      el.focus();
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      showToast("عنوان و متن مقاله الزامی است");
      return;
    }

    setSaving(true);
    try {
      const tags = tagsText
        .split(/[،,]/)
        .map((t) => t.trim())
        .filter(Boolean);

      const payload = {
        ...(editingId ? { id: editingId } : {}),
        title: title.trim(),
        slug: slug.trim(),
        excerpt: excerpt.trim(),
        content: content.trim(),
        coverImage: coverImage.trim() || null,
        category: category.trim() || "راهنمای خرید",
        readingTime: Math.max(1, Number(readingTime) || 4),
        authorName: authorName.trim() || "تحریریه نرمی‌شاپ",
        tags,
        relatedProductIds,
        isPublished,
        isFeatured,
        metaTitle: metaTitle.trim(),
        metaDescription: metaDescription.trim(),
      };

      const res = await fetch("/api/blog", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "خطا در ذخیره مقاله");
        return;
      }

      showToast(editingId ? "مقاله ویرایش شد ✅" : "مقاله جدید منتشر شد ✨");
      resetForm();
      setSubTab("list");
      await loadPosts();
    } catch {
      showToast("خطا در ارتباط با سرور");
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (post: BlogPostItem) => {
    const res = await fetch("/api/blog", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: post.id, isPublished: !post.isPublished }),
    });
    if (res.ok) {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === post.id ? { ...p, isPublished: !p.isPublished } : p
        )
      );
      showToast(
        !post.isPublished ? "مقاله منتشر شد ✨" : "مقاله به پیش‌نویس منتقل شد"
      );
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("آیا از حذف دائمی این مقاله مطمئن هستید؟")) return;
    const res = await fetch(`/api/blog?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      if (editingId === id) resetForm();
      setPosts((prev) => prev.filter((p) => p.id !== id));
      showToast("مقاله حذف شد");
    }
  };

  const filteredPosts = posts.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return `${p.title} ${p.category} ${p.excerpt}`.toLowerCase().includes(q);
  });

  const seoTitlePreview = metaTitle.trim() || title.trim() || "عنوان مقاله";
  const seoDescPreview =
    metaDescription.trim() ||
    excerpt.trim() ||
    content.replace(/^[#>\-\s]+/gm, "").slice(0, 155) ||
    "توضیح متای مقاله برای نمایش در گوگل...";
  const seoSlugPreview = slug.trim() || "article-slug";

  const filteredProducts = products.filter((p) => {
    const q = productPickerQuery.trim().toLowerCase();
    if (!q) return true;
    return `${p.title} ${p.categoryName}`.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-5">
      {/* نوار تب‌های مجله */}
      <div className="rounded-[20px] bg-[#FFF9F9] p-2.5 shadow-narmi border border-[#FBDDE5] flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab("list")}
            className={`rounded-xl px-4 py-2.5 cursor-pointer transition-colors ${
              subTab === "list"
                ? "bg-[#EF7FA3] text-white"
                : "text-[#7A3550] hover:bg-[#FFF1F3]"
            }`}
          >
            لیست مقالات ({toPersianDigits(posts.length)})
          </button>
          <button
            type="button"
            onClick={() => {
              if (subTab !== "form") resetForm();
              setSubTab("form");
            }}
            className={`inline-flex items-center gap-1 rounded-xl px-4 py-2.5 cursor-pointer transition-colors ${
              subTab === "form"
                ? "bg-[#EF7FA3] text-white"
                : "text-[#7A3550] hover:bg-[#FFF1F3]"
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{editingId ? "ویرایش مقاله" : "نوشتن مقاله جدید"}</span>
          </button>
        </div>

        <a
          href="/blog"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF1F3] px-3.5 py-2 text-[#7A3550] border border-[#FBDDE5] hover:border-[#EF7FA3]"
        >
          <span>مشاهده مجله در سایت</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {subTab === "form" && (
        <form
          onSubmit={handleSave}
          className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-5 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#FBDDE5] pb-3">
            <h2 className="text-base font-bold text-[#7A3550] flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-[#EF7FA3]" />
              <span>{editingId ? "ویرایش مقاله مجله" : "انتشار مقاله جدید سئو"}</span>
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setSubTab("list");
                }}
                className="font-bold text-rose-600 cursor-pointer"
              >
                انصراف
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-bold text-[#7A3550] mb-1">
                عنوان مقاله * (شامل کلمه کلیدی اصلی)
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثلاً: پارچه اسپان چیست و چه فرقی با نخ‌پنبه دارد؟"
                className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 border border-[#FBDDE5]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#7A3550] mb-1">
                دسته‌بندی موضوعی
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 border border-[#FBDDE5]"
              >
                {BLOG_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-[#7A3550] mb-1">
                زمان مطالعه (دقیقه)
              </label>
              <input
                type="number"
                min={1}
                max={30}
                value={readingTime}
                onChange={(e) => setReadingTime(e.target.value)}
                className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 border border-[#FBDDE5]"
              />
            </div>
          </div>

          {/* کاور مقاله و نویسنده */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-[#FFF1F3]/60 p-3 border border-[#FBDDE5]">
              {coverImage && (
                <img
                  src={coverImage}
                  alt="کاور مقاله"
                  className="h-16 w-24 rounded-xl object-cover border border-[#FBDDE5]"
                />
              )}
              <div className="space-y-1.5">
                <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#FBDDE5] px-3.5 py-2 font-bold text-[#7A3550] cursor-pointer">
                  <Upload className="h-4 w-4" />
                  <span>
                    {uploadingCover
                      ? "در حال آپلود..."
                      : coverImage
                      ? "تغییر تصویر کاور"
                      : "آپلود تصویر کاور (۱۶:۹)"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadCover}
                    className="hidden"
                  />
                </label>
                {coverImage && (
                  <button
                    type="button"
                    onClick={() => setCoverImage("")}
                    className="block text-[11px] font-bold text-rose-600 cursor-pointer"
                  >
                    حذف تصویر
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-[#7A3550] mb-1">
                  نام نویسنده
                </label>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 border border-[#FBDDE5]"
                />
              </div>
              <div>
                <label className="block font-bold text-[#7A3550] mb-1">
                  برچسب‌ها (با کاما جدا کنید)
                </label>
                <input
                  type="text"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="اسپان، نخ پنبه، ست راحتی"
                  className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 border border-[#FBDDE5]"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block font-bold text-[#7A3550] mb-1">
              چکیده یا خلاصه مقاله (برای کارت مقاله و لید ابتدایی)
            </label>
            <textarea
              rows={2}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="۲ تا ۳ خط خلاصه جذاب از محتوای مقاله..."
              className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 border border-[#FBDDE5]"
            />
          </div>

          {/* نوار ابزار ساختاردهی متن سئو */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="font-bold text-[#7A3550]">
                متن کامل مقاله *
              </label>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => insertSnippet("## عنوان بخش جدید\n")}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#FFF1F3] px-2.5 py-1.5 font-bold text-[#7A3550] border border-[#FBDDE5] hover:border-[#EF7FA3] cursor-pointer"
                >
                  <Heading2 className="h-3.5 w-3.5 text-[#EF7FA3]" />
                  <span>تیتر اصلی (H2)</span>
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet("### زیرتیتر\n")}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#FFF1F3] px-2.5 py-1.5 font-bold text-[#7A3550] border border-[#FBDDE5] hover:border-[#EF7FA3] cursor-pointer"
                >
                  <Heading3 className="h-3.5 w-3.5 text-[#EF7FA3]" />
                  <span>زیرتیتر (H3)</span>
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet("- مورد اول\n- مورد دوم\n")}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#FFF1F3] px-2.5 py-1.5 font-bold text-[#7A3550] border border-[#FBDDE5] hover:border-[#EF7FA3] cursor-pointer"
                >
                  <List className="h-3.5 w-3.5 text-[#EF7FA3]" />
                  <span>لیست نقطه‌ای</span>
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet("> نکته طلایی نرمی‌شاپ: \n")}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#FFF1F3] px-2.5 py-1.5 font-bold text-[#7A3550] border border-[#FBDDE5] hover:border-[#EF7FA3] cursor-pointer"
                >
                  <Quote className="h-3.5 w-3.5 text-[#EF7FA3]" />
                  <span>باکس نکته</span>
                </button>
              </div>
            </div>

            {/* ابزار درج لینک داخلی محصول وسط متن */}
            {products.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 rounded-xl bg-white p-2.5 border border-[#FBDDE5]">
                <Link2 className="h-4 w-4 text-[#EF7FA3] shrink-0" />
                <span className="text-[11px] font-bold text-[#7A3550]">
                  درج لینک محصول داخل متن:
                </span>
                <select
                  value={insertLinkProductSlug}
                  onChange={(e) => setInsertLinkProductSlug(e.target.value)}
                  className="flex-1 min-w-[180px] rounded-lg bg-[#FFF1F3] px-2.5 py-1.5 text-[11px] border border-[#FBDDE5]"
                >
                  <option value="">انتخاب محصول...</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.slug}>
                      {p.title}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    const target = products.find(
                      (p) => p.slug === insertLinkProductSlug
                    );
                    if (!target) return;
                    insertSnippet(`[${target.title}](/product/${target.slug}) `);
                    setInsertLinkProductSlug("");
                  }}
                  className="rounded-lg bg-[#FBDDE5] px-3 py-1.5 text-[11px] font-bold text-[#7A3550] cursor-pointer"
                >
                  افزودن به متن
                </button>
              </div>
            )}

            <textarea
              ref={contentRef}
              rows={10}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={`## چرا پارچه اسپان برای تابستان عالی است؟\nتوضیحات کامل خود را اینجا بنویسید...\n\n- خنک و ضدحساسیت\n- دوام عالی پس از شستشو\n\n> نکته: برای مشاهده مدل‌های جدید به [صفحه محصولات](/products) سر بزنید.`}
              className="w-full rounded-xl bg-[#FFF1F3] p-4 leading-7 border border-[#FBDDE5]"
            />
          </div>

          {/* اتصال محصولات مرتبط پایین مقاله */}
          {products.length > 0 && (
            <div className="rounded-2xl bg-white p-4 border border-[#FBDDE5] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-[#7A3550] flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-[#EF7FA3]" />
                    <span>
                      محصولات پیشنهادی مرتبط با این مقاله ({toPersianDigits(relatedProductIds.length)} انتخاب)
                    </span>
                  </p>
                  <p className="text-[11px] text-[#75646B]">
                    این محصولات با کارت خرید مستقیم در انتهای مقاله به خواننده
                    پیشنهاد داده می‌شوند.
                  </p>
                </div>
                <input
                  type="text"
                  value={productPickerQuery}
                  onChange={(e) => setProductPickerQuery(e.target.value)}
                  placeholder="فیلتر محصولات..."
                  className="rounded-xl bg-[#FFF1F3] px-3 py-1.5 text-[11px] border border-[#FBDDE5]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-48 overflow-y-auto p-1">
                {filteredProducts.map((prod) => {
                  const selected = relatedProductIds.includes(prod.id);
                  return (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() =>
                        setRelatedProductIds((prev) =>
                          selected
                            ? prev.filter((id) => id !== prod.id)
                            : [...prev, prod.id]
                        )
                      }
                      className={`flex items-center gap-2 rounded-xl p-2 text-right border transition-colors cursor-pointer ${
                        selected
                          ? "bg-[#FFF1F3] border-[#EF7FA3] text-[#7A3550]"
                          : "bg-white border-[#FBDDE5]/80 text-[#5A4A50] hover:border-[#EF7FA3]/50"
                      }`}
                    >
                      <img
                        src={prod.images[0] || "/images/logo.png"}
                        alt={prod.title}
                        className="h-9 w-8 rounded-lg object-cover shrink-0"
                      />
                      <span className="flex-1 text-[11px] font-bold line-clamp-2">
                        {prod.title}
                      </span>
                      {selected && (
                        <Check className="h-4 w-4 text-[#EF7FA3] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* تنظیمات سئو و پیش‌نمایش گوگل */}
          <div className="rounded-2xl bg-[#FFF1F3]/60 p-4 border border-[#FBDDE5] space-y-4">
            <p className="font-bold text-[#7A3550]">
              تنظیمات سئو مقاله و پیش‌نمایش در گوگل
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[#7A3550] mb-1">
                  آدرس لینک مقاله / Slug (اختیاری - انگلیسی)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="what-is-span-fabric"
                  className="w-full rounded-xl bg-white px-3.5 py-2 border border-[#FBDDE5] text-left"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-bold text-[#7A3550]">
                    عنوان سئو / Meta Title (بهترین: ۴۵ تا ۶۰ کاراکتر)
                  </label>
                  <span
                    className={`text-[10px] font-bold ${
                      seoTitlePreview.length > 60
                        ? "text-amber-600"
                        : "text-[#2E8B57]"
                    }`}
                  >
                    {toPersianDigits(seoTitlePreview.length)} / ۶۰
                  </span>
                </div>
                <input
                  type="text"
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                  placeholder="بدون نیاز به نوشتن | نرمی‌شاپ در انتها"
                  className="w-full rounded-xl bg-white px-3.5 py-2 border border-[#FBDDE5]"
                />
              </div>
              <div className="sm:col-span-2">
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-bold text-[#7A3550]">
                    توضیحات سئو / Meta Description (بهترین: ۱۲۰ تا ۱۵۵ کاراکتر)
                  </label>
                  <span
                    className={`text-[10px] font-bold ${
                      seoDescPreview.length > 160
                        ? "text-amber-600"
                        : "text-[#2E8B57]"
                    }`}
                  >
                    {toPersianDigits(seoDescPreview.length)} / ۱۵۵
                  </span>
                </div>
                <textarea
                  rows={2}
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  placeholder="توضیح جذاب بدون ایموجی برای کلیک کاربران در گوگل..."
                  className="w-full rounded-xl bg-white px-3.5 py-2 border border-[#FBDDE5]"
                />
              </div>
            </div>

            {/* باکس پیش‌نمایش نتیجه در گوگل */}
            <div className="rounded-xl bg-white p-3.5 border border-[#FBDDE5] space-y-1">
              <span className="text-[10px] font-bold text-[#75646B]">
                پیش‌نمایش تقریبی در گوگل:
              </span>
              <p className="text-[11px] text-[#2E8B57] truncate" dir="ltr">
                https://narmishop.ir/blog/{seoSlugPreview}
              </p>
              <p className="text-sm font-bold text-blue-700 truncate">
                {seoTitlePreview} | نرمی شاپ
              </p>
              <p className="text-xs text-[#5A4A50] line-clamp-2">
                {seoDescPreview}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-1.5 font-bold text-[#7A3550] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="accent-[#EF7FA3]"
                />
                <span>انتشار عمومی در سایت</span>
              </label>
              <label className="inline-flex items-center gap-1.5 font-bold text-[#7A3550] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="accent-[#EF7FA3]"
                />
                <span>نمایش به عنوان مقاله ویژه</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#EF7FA3] px-6 py-3 font-bold text-white shadow-narmi hover:bg-[#D9648A] disabled:opacity-60 cursor-pointer"
            >
              {saving
                ? "در حال ذخیره..."
                : editingId
                ? "ذخیره تغییرات مقاله ✅"
                : "ثبت و انتشار مقاله ✨"}
            </button>
          </div>
        </form>
      )}

      {subTab === "list" && (
        <div className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-[#7A3550]">
              مقالات مجله و سئو ({toPersianDigits(posts.length)})
            </h2>
            <div className="flex items-center rounded-xl bg-[#FFF1F3] px-3 py-1.5 border border-[#FBDDE5] w-full sm:w-64">
              <Search className="h-4 w-4 text-[#75646B] ml-2 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجو در مقالات..."
                className="w-full bg-transparent text-xs focus:outline-none"
              />
            </div>
          </div>

          {loading ? (
            <p className="py-8 text-center text-xs text-[#75646B]">
              در حال بارگذاری مقالات...
            </p>
          ) : filteredPosts.length === 0 ? (
            <div className="rounded-2xl bg-[#FFF1F3]/60 p-8 text-center space-y-3 border border-[#FBDDE5]">
              <BookOpen className="h-8 w-8 mx-auto text-[#EF7FA3]" />
              <p className="text-xs font-bold text-[#7A3550]">
                هنوز هیچ مقاله‌ای در مجله ثبت نشده است.
              </p>
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setSubTab("form");
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF7FA3] px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>نوشتن اولین مقاله سئو</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredPosts.map((post) => {
                const relCount = parseStringArray(post.relatedProductIds).length;
                return (
                  <div
                    key={post.id}
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3.5 border text-xs ${
                      post.isPublished
                        ? "bg-white border-[#FBDDE5]"
                        : "bg-gray-50 border-gray-200 opacity-75"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={post.coverImage || "/images/hero.jpg"}
                        alt={post.title}
                        className="h-14 w-20 rounded-xl object-cover bg-[#FFF1F3] shrink-0"
                        onError={(e) => {
                          e.currentTarget.src = "/images/logo.png";
                        }}
                      />
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-[#7A3550] truncate">
                            {post.title}
                          </span>
                          {post.isFeatured && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#FFF1F3] px-2 py-0.5 text-[10px] font-bold text-[#EF7FA3]">
                              <Star className="h-3 w-3 fill-[#EF7FA3]" />
                              ویژه
                            </span>
                          )}
                          <span className="rounded-full bg-[#FFF1F3] px-2 py-0.5 text-[10px] font-semibold text-[#7A3550]">
                            {post.category}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#75646B]">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {toPersianDigits(post.readingTime)} دقیقه
                          </span>
                          <span>•</span>
                          <span>
                            {toPersianDigits(relCount)} محصول متصل
                          </span>
                          <span>•</span>
                          <span>{formatPersianDate(post.createdAt)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <a
                        href={`/blog/${encodeURIComponent(post.slug)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg bg-[#FFF1F3] p-2 text-[#7A3550]"
                        title="مشاهده در سایت"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(post)}
                        className={`rounded-lg p-2 cursor-pointer ${
                          post.isPublished
                            ? "bg-[#E3F4E8] text-[#2E8B57]"
                            : "bg-amber-100 text-amber-800"
                        }`}
                        title={
                          post.isPublished ? "تبدیل به پیش‌نویس" : "انتشار"
                        }
                      >
                        {post.isPublished ? (
                          <Eye className="h-3.5 w-3.5" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStartEdit(post)}
                        className="rounded-lg bg-[#FFF1F3] p-2 text-blue-600 cursor-pointer"
                        title="ویرایش"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(post.id)}
                        className="rounded-lg bg-[#FFF1F3] p-2 text-rose-500 cursor-pointer"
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
    </div>
  );
}
