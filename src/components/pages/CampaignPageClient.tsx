"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Sparkles,
  CheckCircle2,
  ExternalLink,
  ChevronLeft,
  BarChart3,
  ArrowRight,
  Calendar,
} from "lucide-react";
import Header from "@/components/layout/Header";
import { Footer } from "@/components/layout/TrustBarAndFooter";
import {
  CampaignButton,
  CampaignPageItem,
  CampaignPollOption,
  normalizeHref,
  parseCampaignButtons,
  parsePollOptions,
  parseStringArray,
} from "@/lib/home-types";
import { formatPersianDate, toPersianDigits } from "@/lib/utils";
import { useCart } from "@/context/CartContext";

const BUTTON_STYLES: Record<NonNullable<CampaignButton["style"]>, string> = {
  rose: "bg-[#EF7FA3] text-white hover:bg-[#D9648A] shadow-narmi",
  bale: "bg-[#0FA978] text-white hover:bg-[#0C8C63] shadow-narmi",
  telegram: "bg-[#229ED9] text-white hover:bg-[#1B84B6] shadow-narmi",
  instagram:
    "bg-gradient-to-l from-[#E1306C] to-[#F77737] text-white hover:opacity-95 shadow-narmi",
  outline:
    "bg-[#FFF1F3] text-[#7A3550] border border-[#FBDDE5] hover:bg-[#FBDDE5]",
};

export default function CampaignPageClient({
  page,
}: {
  page: CampaignPageItem | null;
}) {
  const { showToast } = useCart();

  const highlights = page ? parseStringArray(page.highlights) : [];
  const buttons = page ? parseCampaignButtons(page.buttons) : [];
  const [pollOptions, setPollOptions] = useState<CampaignPollOption[]>(() =>
    page ? parsePollOptions(page.pollOptions) : []
  );
  const [selectedOptionId, setSelectedOptionId] = useState<string>("");
  const [votedOptionId, setVotedOptionId] = useState<string | null>(null);
  const [isVoting, setIsVoting] = useState(false);

  useEffect(() => {
    if (!page) return;
    setPollOptions(parsePollOptions(page.pollOptions));
    try {
      const saved = localStorage.getItem(`narmi_poll_${page.id}`);
      if (saved) setVotedOptionId(saved);
    } catch {
      // ignore storage errors
    }
  }, [page]);

  if (!page) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 mx-auto w-[94%] max-w-2xl py-20 text-center space-y-5">
          <div className="rounded-[24px] bg-[#FFF9F9] p-10 shadow-narmi border border-[#FBDDE5] space-y-4">
            <h1 className="text-xl font-bold text-[#7A3550]">
              این صفحه در دسترس نیست یا حذف شده است
            </h1>
            <p className="text-xs text-[#75646B]">
              می‌توانید به صفحه اصلی برگردید یا جدیدترین محصولات نرمی‌شاپ را
              ببینید.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href="/"
                className="rounded-xl bg-[#EF7FA3] px-5 py-2.5 text-xs font-bold text-white"
              >
                بازگشت به خانه
              </Link>
              <Link
                href="/products"
                className="rounded-xl bg-[#FFF1F3] px-5 py-2.5 text-xs font-bold text-[#7A3550] border border-[#FBDDE5]"
              >
                مشاهده محصولات
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const totalVotes = pollOptions.reduce((sum, o) => sum + o.votes, 0);

  const handleVote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOptionId) {
      showToast("لطفاً یکی از گزینه‌ها را انتخاب کنید");
      return;
    }
    setIsVoting(true);
    try {
      const res = await fetch("/api/pages", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "vote",
          pageId: page.id,
          optionId: selectedOptionId,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && Array.isArray(data?.pollOptions)) {
        setPollOptions(data.pollOptions);
        setVotedOptionId(selectedOptionId);
        try {
          localStorage.setItem(`narmi_poll_${page.id}`, selectedOptionId);
        } catch {
          // ignore
        }
        showToast("رای شما با موفقیت ثبت شد 🌸");
      } else {
        showToast(data?.error || "خطا در ثبت رای");
      }
    } finally {
      setIsVoting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 mx-auto w-[94%] max-w-4xl py-8 space-y-6">
        <div className="flex items-center justify-between text-xs text-[#75646B]">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-semibold text-[#7A3550] hover:text-[#EF7FA3]"
          >
            <ArrowRight className="h-4 w-4" />
            <span>بازگشت به صفحه اصلی</span>
          </Link>
          {page.createdAt && (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#EF7FA3]" />
              <span>{formatPersianDate(page.createdAt)}</span>
            </span>
          )}
        </div>

        <article className="overflow-hidden rounded-[24px] bg-[#FFF9F9] shadow-narmi border border-[#FBDDE5]">
          {page.coverImage && (
            <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full bg-[#FFF1F3] overflow-hidden">
              <img
                src={page.coverImage}
                alt={page.title}
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div className="p-6 sm:p-10 space-y-6">
            <div className="space-y-3">
              {page.badge && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBDDE5] px-3.5 py-1 text-xs font-bold text-[#7A3550]">
                  <Sparkles className="h-3.5 w-3.5 text-[#EF7FA3]" />
                  {page.badge}
                </span>
              )}
              <h1 className="text-2xl sm:text-3xl font-bold leading-snug text-[#7A3550]">
                {page.title}
              </h1>
            </div>

            <div className="text-sm sm:text-[15px] leading-8 text-[#5A4A50] whitespace-pre-line">
              {page.content}
            </div>

            {highlights.length > 0 && (
              <div className="rounded-2xl bg-[#FFF1F3]/80 p-5 border border-[#FBDDE5] space-y-2.5">
                {highlights.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-[#5A4A50]"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0FA978] mt-1" />
                    <span className="leading-6">{item}</span>
                  </div>
                ))}
              </div>
            )}

            {page.pollQuestion && pollOptions.length > 0 && (
              <form
                onSubmit={handleVote}
                className="rounded-2xl bg-white p-5 sm:p-6 border border-[#FBDDE5] space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm sm:text-base font-bold text-[#7A3550] flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-[#EF7FA3]" />
                    <span>{page.pollQuestion}</span>
                  </h2>
                  {votedOptionId && (
                    <span className="text-[11px] font-semibold text-[#75646B]">
                      مجموع آرا: {toPersianDigits(totalVotes)}
                    </span>
                  )}
                </div>

                <div className="space-y-2.5">
                  {pollOptions.map((opt) => {
                    const pct =
                      totalVotes > 0
                        ? Math.round((opt.votes / totalVotes) * 100)
                        : 0;
                    const isMine = votedOptionId === opt.id;

                    if (votedOptionId) {
                      return (
                        <div
                          key={opt.id}
                          className={`relative overflow-hidden rounded-xl border p-3 text-xs ${
                            isMine
                              ? "border-[#EF7FA3] bg-[#FFF1F3]/60 font-bold text-[#7A3550]"
                              : "border-[#FBDDE5] bg-[#FFF9F9] text-[#5A4A50]"
                          }`}
                        >
                          <div
                            className="absolute inset-y-0 right-0 bg-[#FBDDE5]/60 transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                          <div className="relative flex items-center justify-between gap-3">
                            <span>
                              {opt.label}
                              {isMine ? " (رای شما)" : ""}
                            </span>
                            <span className="font-bold text-[#7A3550] shrink-0">
                              {toPersianDigits(pct)}٪ (
                              {toPersianDigits(opt.votes)})
                            </span>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <label
                        key={opt.id}
                        className={`flex items-center gap-3 rounded-xl border p-3 text-xs sm:text-sm cursor-pointer transition-colors ${
                          selectedOptionId === opt.id
                            ? "border-[#EF7FA3] bg-[#FFF1F3] font-bold text-[#7A3550]"
                            : "border-[#FBDDE5] bg-[#FFF9F9] text-[#5A4A50] hover:bg-[#FFF1F3]/50"
                        }`}
                      >
                        <input
                          type="radio"
                          name={`poll-${page.id}`}
                          checked={selectedOptionId === opt.id}
                          onChange={() => setSelectedOptionId(opt.id)}
                          className="accent-[#EF7FA3]"
                        />
                        <span>{opt.label}</span>
                      </label>
                    );
                  })}
                </div>

                {!votedOptionId && (
                  <button
                    type="submit"
                    disabled={isVoting}
                    className="rounded-xl bg-[#EF7FA3] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#D9648A] disabled:opacity-60 cursor-pointer"
                  >
                    {isVoting ? "در حال ثبت رای..." : "ثبت رای در نظرسنجی"}
                  </button>
                )}
              </form>
            )}

            {buttons.length > 0 && (
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {buttons.map((btn, idx) => {
                  const { href, isExternal } = normalizeHref(btn.url);
                  const openNewTab = Boolean(btn.newTab) || isExternal;
                  const cls = `inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold transition-all hover:-translate-y-0.5 ${
                    BUTTON_STYLES[btn.style || "rose"]
                  }`;

                  if (openNewTab) {
                    return (
                      <a
                        key={idx}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cls}
                      >
                        <span>{btn.label}</span>
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    );
                  }

                  return (
                    <Link key={idx} href={href} className={cls}>
                      <span>{btn.label}</span>
                      <ChevronLeft className="h-4 w-4" />
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
