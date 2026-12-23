"use client";

import React, { useState } from "react";
import { Ruler, Phone, Send } from "lucide-react";
import Header from "@/components/layout/Header";
import { TrustBar, Footer } from "@/components/layout/TrustBarAndFooter";
import {
  InstagramIcon,
  TelegramIcon,
  BaleIcon,
} from "@/components/ui/SocialIcons";
import { STORE_CONFIG } from "@/data/mockData";
import { useCart } from "@/context/CartContext";
import { toPersianDigits } from "@/lib/utils";

type SizeGroup = "sets" | "sleep" | "hoodie";

const SIZE_TABLES: Record<
  SizeGroup,
  {
    headers: string[];
    rows: string[][];
    note: string;
  }
> = {
  sets: {
    headers: ["سایز", "دور سینه", "دور کمر", "دور باسن", "قد لباس", "دور ران"],
    rows: [
      ["S (۳۶-۳۸)", "۸۴-۸۸", "۶۶-۷۰", "۹۰-۹۴", "۶۲", "۵۴"],
      ["M (۴۰-۴۲)", "۹۰-۹۴", "۷۲-۷۶", "۹۶-۱۰۰", "۶۴", "۵۸"],
      ["L (۴۴-۴۶)", "۹۶-۱۰۰", "۷۸-۸۲", "۱۰۲-۱۰۶", "۶۶", "۶۲"],
      ["XL (۴۸-۵۰)", "۱۰۲-۱۰۶", "۸۴-۸۸", "۱۰۸-۱۱۲", "۶۸", "۶۶"],
    ],
    note: "ست‌های راحتی قواره استاندارد و آزاد دارند تا در منزل کاملاً راحت باشید.",
  },
  sleep: {
    headers: ["سایز", "دور سینه", "دور کمر", "دور باسن", "قد پیراهن / تاپ"],
    rows: [
      ["S (۳۶-۳۸)", "۸۲-۸۶", "۶۴-۶۸", "۸۸-۹۲", "۸۵"],
      ["M (۴۰-۴۲)", "۸۸-۹۲", "۷۰-۷۴", "۹۴-۹۸", "۸۷"],
      ["L (۴۴-۴۶)", "۹۴-۹۸", "۷۶-۸۰", "۱۰۰-۱۰۴", "۸۹"],
      ["XL (۴۸-۵۰)", "۱۰۰-۱۰۴", "۸۲-۸۶", "۱۰۶-۱۱۰", "۹۱"],
    ],
    note: "لباس‌های خواب با پارچه‌های سبک و تنفس‌پذیر دوخته شده‌اند.",
  },
  hoodie: {
    headers: ["سایز", "دور سینه (قواره آزاد)", "قد هودی", "قد آستین", "عرض شانه"],
    rows: [
      ["S (۳۶-۳۸)", "۱۰۲-۱۰۶", "۶۴", "۵۸", "۴۶"],
      ["M (۴۰-۴۲)", "۱۰۸-۱۱۲", "۶۶", "۶۰", "۴۸"],
      ["L (۴۴-۴۶)", "۱۱۴-۱۱۸", "۶۸", "۶۱", "۵۰"],
      ["XL (۴۸-۵۰)", "۱۲۰-۱۲۴", "۷۰", "۶۳", "۵۲"],
    ],
    note: "هودی و دورس‌ها به‌صورت لش و آزاد (Oversize) طراحی شده‌اند.",
  },
};

export default function SizeGuideClient() {
  const { showToast, storeSettings } = useCart();
  const [activeGroup, setActiveGroup] = useState<SizeGroup>("sets");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const currentTable = SIZE_TABLES[activeGroup];

  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) {
      showToast("لطفاً تمام فیلدهای فرم پشتیبانی را پر کنید");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "contact",
          name: name.trim(),
          phone: phone.trim(),
          message: message.trim(),
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        showToast(
          "پیام شما با موفقیت ثبت شد؛ کارشناسان ما به زودی پاسخ می‌دهند 💕"
        );
        setName("");
        setPhone("");
        setMessage("");
      } else {
        showToast(data?.error || "خطا در ارسال پیام");
      }
    } catch {
      showToast("خطا در ارتباط با سرور");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 mx-auto w-[94%] max-w-[1440px] pt-8">
        <div className="rounded-[24px] bg-[#FFF9F9] p-6 sm:p-8 text-center shadow-narmi border border-[#FBDDE5] mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#7A3550]">
            راهنمای سایز و ارتباط با پشتیبانی نرمی‌شاپ
          </h1>
          <p className="mt-2 text-sm text-[#5A4A50]">
            انتخاب سایز دقیق و پاسخ به سوالات شما برای تجربه‌ای راحت و مطمئن
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="rounded-[24px] bg-[#FFF9F9] p-6 sm:p-8 shadow-narmi border border-[#FBDDE5] space-y-5">
            <h2 className="text-lg font-bold text-[#7A3550] flex items-center gap-2">
              <Ruler className="h-5 w-5 text-[#EF7FA3]" />
              <span>جدول استاندارد سایز (بر حسب سانتی‌متر)</span>
            </h2>

            <div className="flex flex-wrap gap-2">
              {[
                { id: "sets", label: "ست‌های راحتی و بلوز شلوار" },
                { id: "sleep", label: "لباس خواب و پیراهن" },
                { id: "hoodie", label: "هودی و دورس" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveGroup(tab.id as SizeGroup)}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    activeGroup === tab.id
                      ? "bg-[#EF7FA3] text-white"
                      : "bg-[#FBDDE5]/70 text-[#7A3550]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-center text-xs">
                <thead className="bg-[#FBDDE5] text-[#7A3550]">
                  <tr>
                    {currentTable.headers.map((h, i) => (
                      <th
                        key={h}
                        className={`p-3 ${
                          i === 0
                            ? "rounded-r-xl"
                            : i === currentTable.headers.length - 1
                            ? "rounded-l-xl"
                            : ""
                        }`}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#FBDDE5]">
                  {currentTable.rows.map((row) => (
                    <tr key={row[0]}>
                      {row.map((cell, idx) => (
                        <td
                          key={idx}
                          className={`p-3 ${idx === 0 ? "font-bold" : ""}`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-2xl bg-[#FFF1F3] p-4 text-xs leading-6 text-[#5A4A50] border border-[#FBDDE5]">
              <p className="font-bold text-[#7A3550] mb-1">نکات اندازه‌گیری:</p>
              <p>
                ۱. اندازه‌گیری را از روی یکی از لباس‌های راحتی خودتان انجام دهید نه
                روی بدن خیلی چسبان.
              </p>
              <p>۲. {currentTable.note}</p>
              <p>
                ۳. تا {toPersianDigits(storeSettings.returnWindowHours)} ساعت پس از
                تحویل، دارای ضمانت تعویض سایز هستند.
              </p>
            </div>
          </div>

          <div
            id="support"
            className="rounded-[24px] bg-[#FFF9F9] p-6 sm:p-8 shadow-narmi border border-[#FBDDE5] space-y-5"
          >
            <h2 className="text-lg font-bold text-[#7A3550]">
              ارتباط با ما و پشتیبانی سریع
            </h2>

            <form onSubmit={handleSupportSubmit} className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="نام و نام خانوادگی *"
                  className="rounded-xl bg-[#FFF1F3] px-4 py-3 text-xs border border-[#FBDDE5] focus:outline-none"
                />
                <input
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="شماره موبایل *"
                  className="rounded-xl bg-[#FFF1F3] px-4 py-3 text-xs border border-[#FBDDE5] focus:outline-none text-left"
                />
              </div>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="سوال یا پیام خود را اینجا بنویسید... *"
                className="w-full rounded-xl bg-[#FFF1F3] px-4 py-3 text-xs border border-[#FBDDE5] focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#EF7FA3] py-3 text-sm font-bold text-white shadow-narmi hover:bg-[#D9648A] disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-4 w-4" />
                <span>
                  {submitting ? "در حال ارسال..." : "ارسال پیام به پشتیبانی"}
                </span>
              </button>
            </form>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 pt-2 text-xs">
              <a
                href={`tel:${STORE_CONFIG.supportPhoneTel}`}
                className="flex flex-col items-center justify-center rounded-2xl bg-[#FFF1F3] p-3.5 text-center text-[#7A3550] font-bold border border-[#FBDDE5] hover:border-[#EF7FA3] transition-colors"
              >
                <Phone className="h-5 w-5 mb-1 text-[#EF7FA3]" />
                <span className="text-[11px] text-[#75646B]">تلفن پشتیبانی</span>
                <span>{STORE_CONFIG.supportPhone}</span>
              </a>
              <a
                href={`https://t.me/${STORE_CONFIG.telegramHandle}`}
                target="_blank"
                rel="noreferrer"
                className="flex flex-col items-center justify-center rounded-2xl bg-[#EFF8FE] p-3.5 text-center text-[#229ED9] font-bold border border-[#229ED9]/20 hover:bg-[#229ED9] hover:text-white transition-colors"
              >
                <TelegramIcon className="h-5 w-5 mb-1" />
                <span className="text-[11px] opacity-80">تلگرام</span>
                <span dir="ltr">@{STORE_CONFIG.telegramHandle}</span>
              </a>
              <a
                href={`https://ble.ir/${STORE_CONFIG.baleChannelHandle}`}
                target="_blank"
                rel="noreferrer"
                className="flex flex-col items-center justify-center rounded-2xl bg-[#E8FAF4] p-3.5 text-center text-[#0FA978] font-bold border border-[#0FA978]/20 hover:bg-[#0FA978] hover:text-white transition-colors"
              >
                <BaleIcon className="h-5 w-5 mb-1" />
                <span className="text-[11px] opacity-80">کانال بله</span>
                <span dir="ltr">@{STORE_CONFIG.baleChannelHandle}</span>
              </a>
              <a
                href={`https://instagram.com/${STORE_CONFIG.instagramHandle}`}
                target="_blank"
                rel="noreferrer"
                className="flex flex-col items-center justify-center rounded-2xl bg-[#FFF1F3] p-3.5 text-center text-[#E1306C] font-bold border border-[#FBDDE5] hover:bg-[#E1306C] hover:text-white transition-colors"
              >
                <InstagramIcon className="h-5 w-5 mb-1" />
                <span className="text-[11px] opacity-80">اینستاگرام</span>
                <span dir="ltr">@{STORE_CONFIG.instagramHandle}</span>
              </a>
            </div>
          </div>
        </div>

        <TrustBar />
      </main>

      <Footer />
    </div>
  );
}
