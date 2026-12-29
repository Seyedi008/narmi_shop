"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  Clock,
  Share2,
  Tag,
  ChevronLeft,
  BookOpen,
  Sparkles,
  User,
} from "lucide-react";
import Header from "@/components/layout/Header";
import { Footer } from "@/components/layout/TrustBarAndFooter";
import ProductCard from "@/components/product/ProductCard";
import { ProductItem } from "@/data/mockData";
import { BlogPostItem, parseStringArray } from "@/lib/home-types";
import { useCart } from "@/context/CartContext";
import { formatPersianDate, toPersianDigits } from "@/lib/utils";

interface BlogDetailClientProps {
  post: BlogPostItem | null;
  relatedProducts: ProductItem[];
  morePosts: BlogPostItem[];
}

function renderInlineLinks(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const regex = new RegExp("\\[([^\\]]+)\\]\\(([^)]+)\\)", "g");
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyCounter = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const label = match[1];
    const href = match[2].trim();
    const isInternal = href.startsWith("/");
    if (isInternal) {
      parts.push(
        <Link
          key={`lnk-${keyCounter++}`}
          href={href}
          className="font-bold text-[#EF7FA3] underline underline-offset-4 hover:text-[#D9648A]"
        >
          {label}
        </Link>
      );
    } else if (href.toLowerCase().startsWith("https://")) {
      parts.push(
        <a
          key={`ext-${keyCounter++}`}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-[#EF7FA3] underline underline-offset-4 hover:text-[#D9648A]"
        >
          {label}
        </a>
      );
    } else {
      parts.push(label);
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

export default function BlogDetailClient({
  post,
  relatedProducts,
  morePosts,
}: BlogDetailClientProps) {
  const { addToCart, showToast } = useCart();

  const parsedBlocks = useMemo(() => {
    if (!post) return { toc: [], elements: [] };

    const lines = post.content.split(/\r?\n/);
    const toc: Array<{ id: string; title: string }> = [];
    const elements: React.ReactNode[] = [];
    let bulletBuffer: string[] = [];
    let headingCounter = 0;

    const flushBullets = (keyPrefix: string) => {
      if (bulletBuffer.length === 0) return;
      elements.push(
        <ul
          key={`ul-${keyPrefix}`}
          className="space-y-2 rounded-2xl bg-[#FFF1F3]/50 p-4 border border-[#FBDDE5] list-disc list-inside text-sm leading-7 text-[#5A4A50]"
        >
          {bulletBuffer.map((item, i) => (
            <li key={i}>{renderInlineLinks(item)}</li>
          ))}
        </ul>
      );
      bulletBuffer = [];
    };

    lines.forEach((rawLine, idx) => {
      const line = rawLine.trim();
      if (!line) {
        flushBullets(`empty-${idx}`);
        return;
      }

      if (line.startsWith("## ")) {
        flushBullets(`h2-${idx}`);
        const title = line.slice(3).trim();
        const anchorId = `article-sec-${++headingCounter}`;
        toc.push({ id: anchorId, title });
        elements.push(
          <h2
            key={`h2-${idx}`}
            id={anchorId}
            className="scroll-mt-24 pt-4 text-lg sm:text-xl font-extrabold text-[#7A3550] border-r-4 border-[#EF7FA3] pr-3"
          >
            {title}
          </h2>
        );
        return;
      }

      if (line.startsWith("### ")) {
        flushBullets(`h3-${idx}`);
        elements.push(
          <h3
            key={`h3-${idx}`}
            className="pt-2 text-base sm:text-lg font-bold text-[#7A3550]"
          >
            {line.slice(4).trim()}
          </h3>
        );
        return;
      }

      if (line.startsWith("> ")) {
        flushBullets(`quote-${idx}`);
        elements.push(
          <div
            key={`quote-${idx}`}
            className="rounded-2xl bg-[#FFF1F3] p-4 border-r-4 border-[#EF7FA3] text-sm font-medium leading-7 text-[#7A3550]"
          >
            {renderInlineLinks(line.slice(2).trim())}
          </div>
        );
        return;
      }

      if (line.startsWith("- ") || line.startsWith("* ")) {
        bulletBuffer.push(line.slice(2).trim());
        return;
      }

      flushBullets(`p-${idx}`);
      elements.push(
        <p
          key={`p-${idx}`}
          className="text-sm sm:text-[15px] leading-8 text-[#5A4A50]"
        >
          {renderInlineLinks(line)}
        </p>
      );
    });

    flushBullets("end");
    return { toc, elements };
  }, [post]);

  if (!post) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 mx-auto w-[94%] max-w-2xl py-16 text-center">
          <div className="rounded-[24px] bg-[#FFF9F9] p-10 shadow-narmi border border-[#FBDDE5] space-y-4">
            <h1 className="text-xl font-bold text-[#7A3550]">
              مقاله مورد نظر پیدا نشد 🌸
            </h1>
            <Link
              href="/blog"
              className="inline-block rounded-xl bg-[#EF7FA3] px-6 py-2.5 text-xs font-bold text-white"
            >
              بازگشت به مجله نرمی‌شاپ
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const tags = parseStringArray(post.tags);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: post.title, url });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast("لینک مقاله کپی شد ✨");
    } catch {
      showToast("امکان کپی خودکار نبود");
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 mx-auto w-[94%] max-w-[1200px] py-6 space-y-8">
        <nav className="text-xs text-[#75646B] flex flex-wrap items-center gap-1.5">
          <Link href="/" className="hover:text-[#EF7FA3]">
            خانه
          </Link>
          <span>/</span>
          <Link href="/blog" className="hover:text-[#EF7FA3]">
            مجله نرمی‌شاپ
          </Link>
          <span>/</span>
          <span className="font-semibold text-[#7A3550]">{post.title}</span>
        </nav>

        <article className="rounded-[24px] bg-[#FFF9F9] p-5 sm:p-8 lg:p-10 shadow-narmi border border-[#FBDDE5] space-y-6">
          <header className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF1F3] px-3 py-1 font-bold text-[#7A3550] border border-[#FBDDE5]">
                  <Tag className="h-3.5 w-3.5 text-[#EF7FA3]" />
                  {post.category}
                </span>
                <span className="inline-flex items-center gap-1 text-[#75646B]">
                  <Clock className="h-3.5 w-3.5" />
                  زمان مطالعه: {toPersianDigits(post.readingTime)} دقیقه
                </span>
                <span className="inline-flex items-center gap-1 text-[#75646B]">
                  <User className="h-3.5 w-3.5" />
                  {post.authorName}
                </span>
                <span className="text-[#75646B]">
                  • {formatPersianDate(post.createdAt)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF1F3] px-3 py-1.5 text-xs font-bold text-[#7A3550] border border-[#FBDDE5] hover:border-[#EF7FA3] cursor-pointer"
              >
                <Share2 className="h-3.5 w-3.5 text-[#EF7FA3]" />
                <span>اشتراک‌گذاری</span>
              </button>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#7A3550] leading-snug">
              {post.title}
            </h1>

            {post.excerpt && (
              <p className="text-sm leading-7 text-[#75646B] rounded-2xl bg-[#FFF1F3]/60 p-4 border border-[#FBDDE5]">
                {post.excerpt}
              </p>
            )}
          </header>

          {post.coverImage && (
            <div className="aspect-[16/9] max-h-[460px] w-full overflow-hidden rounded-[20px] bg-[#FFF1F3] border border-[#FBDDE5]">
              <img
                src={post.coverImage}
                alt={post.title}
                fetchPriority="high"
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = "/images/logo.png";
                }}
              />
            </div>
          )}

          {/* فهرست مطالب برای مقاله‌های دارای چند سرفصل */}
          {parsedBlocks.toc.length >= 2 && (
            <div className="rounded-2xl bg-white p-4 border border-[#FBDDE5] space-y-2">
              <p className="text-xs font-bold text-[#7A3550] flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-[#EF7FA3]" />
                <span>آنچه در این مقاله می‌خوانید:</span>
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#5A4A50]">
                {parsedBlocks.toc.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="inline-flex items-center gap-1 hover:text-[#EF7FA3] font-semibold"
                    >
                      <span className="text-[#EF7FA3]">•</span>
                      <span>{item.title}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* متن اصلی مقاله */}
          <div className="space-y-4">{parsedBlocks.elements}</div>

          {tags.length > 0 && (
            <div className="pt-4 border-t border-[#FBDDE5] flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold text-[#7A3550]">برچسب‌ها:</span>
              {tags.map((t, i) => (
                <Link
                  key={i}
                  href={`/products?q=${encodeURIComponent(t)}`}
                  className="rounded-full bg-[#FFF1F3] px-3 py-1 text-[11px] font-semibold text-[#7A3550] border border-[#FBDDE5] hover:border-[#EF7FA3]"
                >
                  #{t}
                </Link>
              ))}
            </div>
          )}
        </article>

        {/* محصولات معرفی‌شده داخل این مقاله */}
        {relatedProducts.length > 0 && (
          <section className="rounded-[24px] bg-[#FFF9F9] p-5 sm:p-7 shadow-narmi border border-[#FBDDE5] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg sm:text-xl font-bold text-[#7A3550] flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#EF7FA3]" />
                <span>محصولات پیشنهادی مرتبط با این راهنما</span>
              </h2>
              <Link
                href="/products"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#EF7FA3] hover:underline"
              >
                <span>مشاهده همه محصولات</span>
                <ChevronLeft className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {relatedProducts.map((prod) => (
                <ProductCard
                  key={prod.id}
                  product={prod}
                  onAddToCart={addToCart}
                />
              ))}
            </div>
          </section>
        )}

        {/* سایر مقالات */}
        {morePosts.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#7A3550]">
                مطالب مرتبط در مجله نرمی‌شاپ
              </h2>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#EF7FA3]"
              >
                <span>همه مقالات</span>
                <ChevronLeft className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {morePosts.map((mp) => (
                <Link
                  key={mp.id}
                  href={`/blog/${mp.slug}`}
                  className="group rounded-[20px] bg-[#FFF9F9] p-4 shadow-narmi border border-[#FBDDE5] hover:border-[#EF7FA3] transition-all space-y-2.5"
                >
                  <div className="aspect-[16/10] overflow-hidden rounded-xl bg-[#FFF1F3]">
                    <img
                      src={mp.coverImage || "/images/hero.jpg"}
                      alt={mp.title}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        e.currentTarget.src = "/images/logo.png";
                      }}
                    />
                  </div>
                  <span className="inline-block rounded-full bg-[#FFF1F3] px-2.5 py-0.5 text-[10px] font-bold text-[#7A3550]">
                    {mp.category}
                  </span>
                  <h3 className="text-sm font-bold text-[#7A3550] group-hover:text-[#EF7FA3] line-clamp-2">
                    {mp.title}
                  </h3>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
