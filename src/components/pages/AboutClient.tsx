"use client";

import React, { useState } from "react";
import {
  HelpCircle,
  MessageCircle,
  Bug,
  Star,
  ChevronDown,
  Phone,
  Send,
  ShieldCheck,
  RefreshCw,
  Lock,
} from "lucide-react";
import Header from "@/components/layout/Header";
import { Footer } from "@/components/layout/TrustBarAndFooter";
import {
  InstagramIcon,
  TelegramIcon,
  BaleIcon,
} from "@/components/ui/SocialIcons";
import { STORE_CONFIG } from "@/data/mockData";
import { useCart } from "@/context/CartContext";
import { toPersianDigits } from "@/lib/utils";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export default function AboutClient({
  initialFaqs,
}: {
  initialFaqs: FaqItem[];
}) {
  const { showToast, storeSettings } = useCart();

  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactMsg, setContactMsg] = useState("");

  const [bugName, setBugName] = useState("");
  const [bugMsg, setBugMsg] = useState("");

  const [rateName, setRateName] = useState("");
  const [rateStars, setRateStars] = useState(5);
  const [rateMsg, setRateMsg] = useState("");

  const submitTicket = async (
    payload: {
      type: "contact" | "bug" | "rating";
      name: string;
      phone?: string;
      rating?: number;
      message: string;
    },
    onSuccess: () => void,
    successText: string
  ) => {
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        onSuccess();
        showToast(successText);
      } else {
        const d = await res.json().catch(() => null);
        showToast(d?.error || "لطفاً فیلدها را کامل کنید");
      }
    } catch {
      showToast("خطا در ارتباط با سرور");
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 mx-auto w-[94%] max-w-4xl py-10 space-y-8">
        <section className="rounded-[24px] bg-[#FFF9F9] p-6 sm:p-8 shadow-narmi border border-[#FBDDE5] space-y-3">
          <div className="flex items-center gap-2 text-[#7A3550]">
            <ShieldCheck className="h-6 w-6 text-[#EF7FA3]" />
            <h1 className="text-2xl font-bold">درباره نرمی‌شاپ و قوانین</h1>
          </div>
          <p className="text-sm leading-8 text-[#5A4A50]">
            <strong>نرمی‌شاپ</strong> فروشگاه تخصصی لباس‌های راحتی دخترانه و
            زنانه است که با تمرکز بر پارچه‌های لطیف، دوخت باکیفیت و ارسال سریع
            به سراسر کشور، تجربه‌ای آرام و مطمئن از خرید آنلاین لباس راحتی را
            فراهم می‌کند.
          </p>
        </section>

        <section
          id="refund-policy"
          className="rounded-[24px] bg-[#FFF9F9] p-6 sm:p-8 shadow-narmi border border-[#FBDDE5] space-y-4"
        >
          <h2 className="text-lg font-bold text-[#7A3550] flex items-center gap-2">
            <RefreshCw className="h-5 w-5 text-[#EF7FA3]" />
            <span>شرایط تعویض، مرجوعی و بازگشت وجه</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-7 text-[#5A4A50]">
            <div className="rounded-2xl bg-[#FFF1F3] p-4 border border-[#FBDDE5] space-y-1.5">
              <p className="font-bold text-[#7A3550]">
                ۱. مهلت و شرایط پذیرش کالا
              </p>
              <p>
                تا{" "}
                <strong>
                  {toPersianDigits(storeSettings.returnWindowHours)} ساعت
                </strong>{" "}
                پس از تحویل مرسوله، امکان ثبت درخواست تعویض سایز یا مرجوعی وجود
                دارد؛ مشروط بر اینکه کالا استفاده نشده، شسته نشده، بدون عطر یا
                لکه و همراه با اتیکت و بسته‌بندی اولیه باشد.
              </p>
            </div>
            <div className="rounded-2xl bg-[#FFF1F3] p-4 border border-[#FBDDE5] space-y-1.5">
              <p className="font-bold text-[#7A3550]">
                ۲. هزینه ارسال در مرجوعی و تعویض
              </p>
              <p>
                در صورتی که کالا دارای ایراد دوخت، پارگی یا مغایرت رنگ/سایز با
                سفارش ثبت‌شده باشد، تمام هزینه ارسال رفت و برگشت بر عهده
                نرمی‌شاپ است. در تعویض سایز یا انصراف سلیقه‌ای، هزینه پست بر عهده
                خریدار خواهد بود.
              </p>
            </div>
            <div className="md:col-span-2 rounded-2xl bg-[#E3F4E8]/70 p-4 border border-[#2E8B57]/20 space-y-1.5">
              <p className="font-bold text-[#2E8B57]">
                ۳. زمان‌بندی و نحوه بازگشت وجه
              </p>
              <p>
                بلافاصله پس از دریافت مرسوله مرجوعی و تایید سلامت فیزیکی کالا
                توسط واحد کنترل کیفیت، کل مبلغ پرداختی (یا مابه‌التفاوت تعویض)
                ظرف <strong>۲۴ تا ۷۲ ساعت کاری</strong> به شماره کارت یا شبا
                اعلام‌شده توسط خریدار (به نام صاحب سفارش) واریز می‌گردد.
              </p>
            </div>
          </div>
        </section>

        <section
          id="privacy"
          className="rounded-[24px] bg-[#FFF9F9] p-6 sm:p-8 shadow-narmi border border-[#FBDDE5] space-y-3"
        >
          <h2 className="text-lg font-bold text-[#7A3550] flex items-center gap-2">
            <Lock className="h-5 w-5 text-[#EF7FA3]" />
            <span>حریم خصوصی کاربران</span>
          </h2>
          <ul className="space-y-2 text-xs leading-7 text-[#5A4A50] list-disc pr-5">
            <li>
              اطلاعات هویتی و ارتباطی شما (نام، شماره موبایل، نشانی پستی و کد
              پستی) صرفاً برای پردازش سفارش، ارسال مرسوله و پشتیبانی استفاده
              می‌شود.
            </li>
            <li>
              نرمی‌شاپ متعهد است اطلاعات شخصی مشتریان را در اختیار هیچ فرد یا
              نهاد ثالثی (جز شرکت‌های پستی برای تحویل سفارش) قرار ندهد.
            </li>
            <li>
              رمزهای عبور کاربران به‌صورت یک‌طرفه و رمزنگاری‌شده در پایگاه داده
              ذخیره می‌شوند و حتی مدیران سایت امکان مشاهده آن را ندارند.
            </li>
            <li>
              کاربر در هر زمان می‌تواند از طریق پنل کاربری خود نسبت به ویرایش
              مشخصات حساب یا حذف آدرس‌های ثبت‌شده اقدام کند.
            </li>
          </ul>
        </section>

        <section
          id="faq"
          className="rounded-[24px] bg-[#FFF9F9] p-6 sm:p-8 shadow-narmi border border-[#FBDDE5] space-y-4"
        >
          <h2 className="text-lg font-bold text-[#7A3550] flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-[#EF7FA3]" />
            <span>۱. پرسش‌های متداول</span>
          </h2>

          <div className="space-y-2.5">
            {initialFaqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.id}
                  className="rounded-2xl bg-[#FFF1F3] border border-[#FBDDE5] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between px-4 py-3.5 text-right text-sm font-bold text-[#7A3550] cursor-pointer"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform ${
                        isOpen ? "rotate-180 text-[#EF7FA3]" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 text-xs leading-7 text-[#5A4A50] whitespace-pre-line animate-narmi-fade-up">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section
          id="support"
          className="rounded-[24px] bg-[#FFF9F9] p-6 sm:p-8 shadow-narmi border border-[#FBDDE5] space-y-4"
        >
          <h2 className="text-lg font-bold text-[#7A3550] flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-[#EF7FA3]" />
            <span>۲. پشتیبانی و تماس با ما</span>
          </h2>

          <div className="flex flex-wrap gap-3 text-xs">
            <a
              href={`tel:${STORE_CONFIG.supportPhoneTel}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#FFF1F3] px-4 py-2.5 border border-[#FBDDE5] font-bold text-[#7A3550] hover:border-[#EF7FA3] transition-colors"
            >
              <Phone className="h-4 w-4 text-[#EF7FA3]" />
              <span>تلفن پشتیبانی: {STORE_CONFIG.supportPhone}</span>
            </a>
            <a
              href={`https://t.me/${STORE_CONFIG.telegramHandle}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#EFF8FE] px-4 py-2.5 border border-[#229ED9]/20 font-bold text-[#229ED9] hover:bg-[#229ED9] hover:text-white transition-colors"
            >
              <TelegramIcon className="h-4 w-4" />
              <span>تلگرام: @{STORE_CONFIG.telegramHandle}</span>
            </a>
            <a
              href={`https://ble.ir/${STORE_CONFIG.baleChannelHandle}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#E8FAF4] px-4 py-2.5 border border-[#0FA978]/20 font-bold text-[#0FA978] hover:bg-[#0FA978] hover:text-white transition-colors"
            >
              <BaleIcon className="h-4 w-4" />
              <span>کانال بله: @{STORE_CONFIG.baleChannelHandle}</span>
            </a>
            <a
              href={`https://instagram.com/${STORE_CONFIG.instagramHandle}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#FFF1F3] px-4 py-2.5 border border-[#FBDDE5] font-bold text-[#E1306C] hover:bg-[#E1306C] hover:text-white transition-colors"
            >
              <InstagramIcon className="h-4 w-4" />
              <span>اینستاگرام: @{STORE_CONFIG.instagramHandle}</span>
            </a>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitTicket(
                {
                  type: "contact",
                  name: contactName,
                  phone: contactPhone,
                  message: contactMsg,
                },
                () => {
                  setContactName("");
                  setContactPhone("");
                  setContactMsg("");
                },
                "پیام شما با موفقیت ارسال شد؛ به‌زودی پاسخ می‌دهیم 💕"
              );
            }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2"
          >
            <input
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="نام و نام خانوادگی *"
              className="rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
            />
            <input
              type="tel"
              dir="ltr"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="شماره تماس (اختیاری)"
              className="rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5] text-left"
            />
            <textarea
              rows={3}
              value={contactMsg}
              onChange={(e) => setContactMsg(e.target.value)}
              placeholder="پیام یا سوال خود را بنویسید..."
              className="sm:col-span-2 rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
            />
            <button
              type="submit"
              className="sm:col-span-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#EF7FA3] py-3 text-xs font-bold text-white cursor-pointer"
            >
              <Send className="h-4 w-4" />
              <span>ارسال پیام به پشتیبانی</span>
            </button>
          </form>
        </section>

        <section
          id="bug-report"
          className="rounded-[24px] bg-[#FFF9F9] p-6 sm:p-8 shadow-narmi border border-[#FBDDE5] space-y-4"
        >
          <h2 className="text-lg font-bold text-[#7A3550] flex items-center gap-2">
            <Bug className="h-5 w-5 text-[#EF7FA3]" />
            <span>۳. گزارش خطا</span>
          </h2>
          <p className="text-xs text-[#75646B]">
            اگر در هر بخش از سایت با مشکل نمایشی یا خطای فنی روبه‌رو شدید، اینجا
            بنویسید تا سریع بررسی و برطرف شود.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitTicket(
                { type: "bug", name: bugName || "کاربر سایت", message: bugMsg },
                () => {
                  setBugName("");
                  setBugMsg("");
                },
                "ممنون از گزارش شما! تیم فنی بررسی خواهد کرد ✅"
              );
            }}
            className="space-y-3"
          >
            <input
              type="text"
              value={bugName}
              onChange={(e) => setBugName(e.target.value)}
              placeholder="نام شما (اختیاری)"
              className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
            />
            <textarea
              rows={3}
              value={bugMsg}
              onChange={(e) => setBugMsg(e.target.value)}
              placeholder="توضیح خطا (در کدام صفحه رخ داده و چه اتفاقی افتاد)..."
              className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#7A3550] px-6 py-2.5 text-xs font-bold text-white cursor-pointer"
            >
              <Bug className="h-4 w-4" />
              <span>ثبت گزارش خطا</span>
            </button>
          </form>
        </section>

        <section
          id="rate-us"
          className="rounded-[24px] bg-[#FFF9F9] p-6 sm:p-8 shadow-narmi border border-[#FBDDE5] space-y-4"
        >
          <h2 className="text-lg font-bold text-[#7A3550] flex items-center gap-2">
            <Star className="h-5 w-5 text-[#F2B84B] fill-[#F2B84B]" />
            <span>۴. امتیاز به نرمی‌شاپ</span>
          </h2>
          <p className="text-xs text-[#75646B]">
            تجربه کلی خود از خرید یا کار با سایت نرمی‌شاپ را با ما در میان
            بگذارید.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitTicket(
                {
                  type: "rating",
                  name: rateName || "مشتری نرمی‌شاپ",
                  rating: rateStars,
                  message: rateMsg || "امتیاز ثبت‌شده از صفحه درباره ما",
                },
                () => {
                  setRateName("");
                  setRateStars(5);
                  setRateMsg("");
                },
                "ممنون از امتیاز و نظر ارزشمند شما 🌸"
              );
            }}
            className="space-y-4"
          >
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setRateStars(s)}
                  className="cursor-pointer transition-transform hover:scale-110"
                >
                  <Star
                    className={`h-8 w-8 ${
                      s <= rateStars
                        ? "fill-[#F2B84B] text-[#F2B84B]"
                        : "text-gray-300"
                    }`}
                  />
                </button>
              ))}
              <span className="text-xs font-bold text-[#7A3550] mr-2">
                {toPersianDigits(rateStars)} از ۵
              </span>
            </div>

            <input
              type="text"
              value={rateName}
              onChange={(e) => setRateName(e.target.value)}
              placeholder="نام شما"
              className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
            />
            <textarea
              rows={3}
              value={rateMsg}
              onChange={(e) => setRateMsg(e.target.value)}
              placeholder="نظر یا پیشنهاد شما برای بهتر شدن نرمی‌شاپ..."
              className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#EF7FA3] px-6 py-3 text-xs font-bold text-white cursor-pointer"
            >
              <Star className="h-4 w-4" />
              <span>ثبت امتیاز</span>
            </button>
          </form>
        </section>
      </main>

      <Footer />
    </div>
  );
}
