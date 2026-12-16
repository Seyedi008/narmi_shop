"use client";

import React, { useState } from "react";
import { Ruler, MessageCircle, Phone, Send } from "lucide-react";
import Header from "@/components/layout/Header";
import { TrustBar, Footer } from "@/components/layout/TrustBarAndFooter";
import { InstagramIcon } from "@/components/ui/SocialIcons";
import { STORE_CONFIG } from "@/data/mockData";
import { useCart } from "@/context/CartContext";

export default function SizeGuidePage() {
  const { showToast } = useCart();
  const [activeGroup, setActiveGroup] = useState<"sets" | "sleep" | "hoodie">(
    "sets"
  );
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) {
      showToast("لطفاً تمام فیلدهای فرم پشتیبانی را پر کنید");
      return;
    }
    showToast("پیام شما با موفقیت ثبت شد؛ کارشناسان ما به زودی پاسخ می‌دهند 💕");
    setName("");
    setPhone("");
    setMessage("");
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
          {/* کارت راست: جدول راهنمای سایز */}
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
                  onClick={() => setActiveGroup(tab.id as any)}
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
                    <th className="p-3 rounded-r-xl">سایز</th>
                    <th className="p-3">دور سینه</th>
                    <th className="p-3">دور کمر</th>
                    <th className="p-3">دور باسن</th>
                    <th className="p-3">قد لباس</th>
                    <th className="p-3 rounded-l-xl">دور ران</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#FBDDE5]">
                  <tr>
                    <td className="p-3 font-bold">S (۳۶-۳۸)</td>
                    <td className="p-3">۸۴-۸۸</td>
                    <td className="p-3">۶۶-۷۰</td>
                    <td className="p-3">۹۰-۹۴</td>
                    <td className="p-3">۶۲</td>
                    <td className="p-3">۵۴</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold">M (۴۰-۴۲)</td>
                    <td className="p-3">۹۰-۹۴</td>
                    <td className="p-3">۷۲-۷۶</td>
                    <td className="p-3">۹۶-۱۰۰</td>
                    <td className="p-3">۶۴</td>
                    <td className="p-3">۵۸</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold">L (۴۴-۴۶)</td>
                    <td className="p-3">۹۶-۱۰۰</td>
                    <td className="p-3">۷۸-۸۲</td>
                    <td className="p-3">۱۰۲-۱۰۶</td>
                    <td className="p-3">۶۶</td>
                    <td className="p-3">۶۲</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold">XL (۴۸-۵۰)</td>
                    <td className="p-3">۱۰۲-۱۰۶</td>
                    <td className="p-3">۸۴-۸۸</td>
                    <td className="p-3">۱۰۸-۱۱۲</td>
                    <td className="p-3">۶۸</td>
                    <td className="p-3">۶۶</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="rounded-2xl bg-[#FFF1F3] p-4 text-xs leading-6 text-[#5A4A50] border border-[#FBDDE5]">
              <p className="font-bold text-[#7A3550] mb-1">نکات اندازه‌گیری:</p>
              <p>
                ۱. اندازه‌گیری را از روی یکی از لباس‌های راحتی خودتان انجام دهید نه
                روی بدن خیلی چسبان.
              </p>
              <p>
                ۲. لباس‌های راحتی نرمی‌شاپ قواره آزاد و استاندارد دارند و تا ۴۸
                ساعت پس از تحویل دارای ضمانت تعویض سایز هستند.
              </p>
            </div>
          </div>

          {/* کارت چپ: ارتباط با ما */}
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
                  placeholder="نام و نام خانوادگی"
                  className="rounded-xl bg-[#FFF1F3] px-4 py-3 text-xs border border-[#FBDDE5] focus:outline-none"
                />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="شماره موبایل"
                  className="rounded-xl bg-[#FFF1F3] px-4 py-3 text-xs border border-[#FBDDE5] focus:outline-none"
                />
              </div>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="سوال یا پیام خود را اینجا بنویسید..."
                className="w-full rounded-xl bg-[#FFF1F3] px-4 py-3 text-xs border border-[#FBDDE5] focus:outline-none"
              />
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#EF7FA3] py-3 text-sm font-bold text-white shadow-narmi hover:bg-[#D9648A] cursor-pointer"
              >
                <Send className="h-4 w-4" />
                <span>ارسال پیام به پشتیبانی</span>
              </button>
            </form>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 pt-2 text-xs">
              <a
                href={`https://wa.me/${STORE_CONFIG.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="flex flex-col items-center justify-center rounded-2xl bg-[#E3F4E8] p-3.5 text-center text-[#2E8B57] font-bold"
              >
                <MessageCircle className="h-5 w-5 mb-1" />
                <span>پشتیبانی واتساپ</span>
              </a>
              <a
                href={`tel:${STORE_CONFIG.supportPhone}`}
                className="flex flex-col items-center justify-center rounded-2xl bg-[#FFF1F3] p-3.5 text-center text-[#7A3550] font-bold border border-[#FBDDE5]"
              >
                <Phone className="h-5 w-5 mb-1 text-[#EF7FA3]" />
                <span>{STORE_CONFIG.supportPhone}</span>
              </a>
              <a
                href={`https://instagram.com/${STORE_CONFIG.instagramHandle}`}
                target="_blank"
                rel="noreferrer"
                className="flex flex-col items-center justify-center rounded-2xl bg-[#FFF1F3] p-3.5 text-center text-[#7A3550] font-bold border border-[#FBDDE5]"
              >
                <InstagramIcon className="h-5 w-5 mb-1 text-[#EF7FA3]" />
                <span>@{STORE_CONFIG.instagramHandle}</span>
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