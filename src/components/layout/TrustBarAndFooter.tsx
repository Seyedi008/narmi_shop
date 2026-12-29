"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Truck,
  RefreshCw,
  Headphones,
  Phone,
  ShieldCheck,
} from "lucide-react";
import {
  InstagramIcon,
  TelegramIcon,
  BaleIcon,
} from "@/components/ui/SocialIcons";
import { CATEGORIES, STORE_CONFIG, CategoryItem } from "@/data/mockData";
import { useCart } from "@/context/CartContext";
import { toPersianDigits } from "@/lib/utils";

export function TrustBar() {
  const { storeSettings } = useCart();

  const items = [
    {
      icon: Truck,
      title: "ارسال سریع به سراسر کشور",
      desc: "پست پیشتاز و تیپاکس با کد رهگیری",
    },
    {
      icon: RefreshCw,
      title: `${toPersianDigits(storeSettings.returnWindowHours)} ساعت ضمانت تعویض سایز`,
      desc: "تعویض آسان پس از تحویل سفارش",
    },
    {
      icon: Headphones,
      title: "پشتیبانی صمیمی و پاسخگو",
      desc: "همراه شما در تلگرام، بله و تماس تلفنی",
    },
  ];

  return (
    <section className="mx-auto w-[94%] max-w-[1440px] my-10">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 rounded-[20px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5]">
        {items.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              className="group flex items-center gap-4 rounded-2xl bg-[#FFF1F3]/60 p-4 narmi-card-lift hover:-translate-y-0.5 hover:bg-[#FFF1F3]"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FBDDE5] text-[#7A3550] transition-transform duration-300 group-hover:scale-110">
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-[15px] font-bold text-[#7A3550]">
                  {item.title}
                </h3>
                <p className="mt-0.5 text-[13px] text-[#75646B]">{item.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

interface FooterProps {
  initialCategories?: CategoryItem[];
  extraMobileBottomPadding?: boolean;
}

export function Footer({
  initialCategories,
  extraMobileBottomPadding = false,
}: FooterProps = {}) {
  const { storeSettings } = useCart();
  const [categories, setCategories] = useState<CategoryItem[]>(
    initialCategories && initialCategories.length > 0
      ? initialCategories
      : CATEGORIES
  );

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setCategories(data);
      })
      .catch(() => {});
  }, []);

  return (
    <footer
      className={`mt-16 border-t border-[#FBDDE5] bg-[#FFF9F9] pt-12 ${
        extraMobileBottomPadding ? "pb-40" : "pb-24"
      } lg:pb-8 text-[#5A4A50]`}
    >
      <div className="mx-auto w-[94%] max-w-[1440px]">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* ستون ۱: معرفی برند */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-3 group">
              <img
                src="/images/logo.png"
                alt="لوگوی نرمی شاپ"
                className="h-12 w-12 rounded-2xl object-cover border border-[#FBDDE5] shadow-narmi transition-transform duration-300 group-hover:scale-105"
              />
              <div className="flex flex-col">
                <span
                  style={{ fontFamily: "var(--font-quicksand)" }}
                  className="text-xl font-bold leading-tight text-[#EF7FA3]"
                >
                  Narmi Shop
                </span>
                <span className="text-[11px] font-bold text-[#7A3550]">
                  فروشگاه تخصصی لباس راحتی
                </span>
              </div>
            </Link>
            <p className="text-sm leading-7 text-[#5A4A50]">
              نرمی و راحتی واقعی در خانه؛ مجموعه‌ای از لطیف‌ترین لباس‌های راحتی و
              خواب دخترانه و زنانه با پارچه‌های پنبه‌ای و ضدحساسیت.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={`https://instagram.com/${STORE_CONFIG.instagramHandle}`}
                target="_blank"
                rel="noreferrer"
                aria-label={`اینستاگرام @${STORE_CONFIG.instagramHandle}`}
                title={`اینستاگرام: @${STORE_CONFIG.instagramHandle}`}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF1F3] text-[#E1306C] border border-[#FBDDE5] hover:bg-[#E1306C] hover:text-white narmi-btn-press hover:-translate-y-0.5"
              >
                <InstagramIcon className="h-5 w-5" />
              </a>
              <a
                href={`https://t.me/${STORE_CONFIG.telegramHandle}`}
                target="_blank"
                rel="noreferrer"
                aria-label={`تلگرام @${STORE_CONFIG.telegramHandle}`}
                title={`تلگرام: @${STORE_CONFIG.telegramHandle}`}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF8FE] text-[#229ED9] border border-[#229ED9]/20 hover:bg-[#229ED9] hover:text-white narmi-btn-press hover:-translate-y-0.5"
              >
                <TelegramIcon className="h-5 w-5" />
              </a>
              <a
                href={`https://ble.ir/${STORE_CONFIG.baleChannelHandle}`}
                target="_blank"
                rel="noreferrer"
                aria-label={`کانال بله @${STORE_CONFIG.baleChannelHandle}`}
                title={`کانال بله: @${STORE_CONFIG.baleChannelHandle}`}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8FAF4] text-[#0FA978] border border-[#0FA978]/20 hover:bg-[#0FA978] hover:text-white narmi-btn-press hover:-translate-y-0.5"
              >
                <BaleIcon className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* ستون ۲: دسته‌بندی‌ها */}
          <div>
            <h4 className="mb-4 text-base font-bold text-[#7A3550]">
              دسته‌بندی محصولات
            </h4>
            <ul className="space-y-2.5 text-sm">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/products?category=${cat.slug}`}
                    className="hover:text-[#EF7FA3] transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ستون ۳: راهنما و دسترسی سریع */}
          <div>
            <h4 className="mb-4 text-base font-bold text-[#7A3550]">
              راهنمای خرید و قوانین
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/products"
                  className="hover:text-[#EF7FA3] transition-colors"
                >
                  همه محصولات
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className="hover:text-[#EF7FA3] transition-colors"
                >
                  مجله و راهنمای خرید
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="hover:text-[#EF7FA3] transition-colors"
                >
                  شرایط ارسال و تعویض{" "}
                  {toPersianDigits(storeSettings.returnWindowHours)} ساعته
                </Link>
              </li>
              <li>
                <Link
                  href="/account?section=orders"
                  className="hover:text-[#EF7FA3] transition-colors"
                >
                  پیگیری سفارش
                </Link>
              </li>
              <li>
                <Link
                  href="/about#support"
                  className="hover:text-[#EF7FA3] transition-colors"
                >
                  تماس با پشتیبانی
                </Link>
              </li>
            </ul>
          </div>

          {/* ستون ۴: ارتباط و نمادهای اعتماد */}
          <div className="space-y-4">
            <h4 className="text-base font-bold text-[#7A3550]">
              پشتیبانی و مجوزها
            </h4>
            <a
              href={`tel:${STORE_CONFIG.supportPhoneTel}`}
              className="inline-flex items-center gap-2 text-sm hover:text-[#EF7FA3] transition-colors"
            >
              <Phone className="h-4 w-4 text-[#EF7FA3]" />
              <span>تلفن پشتیبانی: {STORE_CONFIG.supportPhone}</span>
            </a>
            <div className="flex items-center gap-3 pt-2">
              <div className="flex h-20 w-20 flex-col items-center justify-center rounded-2xl border border-[#FBDDE5] bg-[#FFF1F3]/50 p-2 text-center text-[11px] text-[#75646B]">
                <ShieldCheck className="h-7 w-7 text-[#EF7FA3] mb-1" />
                <span>نماد اعتماد</span>
              </div>
              <div className="flex h-20 w-20 flex-col items-center justify-center rounded-2xl border border-[#FBDDE5] bg-[#FFF1F3]/50 p-2 text-center text-[11px] text-[#75646B]">
                <ShieldCheck className="h-7 w-7 text-[#2E8B57] mb-1" />
                <span>پرداخت امن</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-[#FBDDE5] pt-6 text-center text-[13px] text-[#75646B]">
          تمامی حقوق مادی و معنوی این وب‌سایت متعلق به فروشگاه اینترنتی{" "}
          <span className="font-semibold text-[#7A3550]">نرمی‌شاپ</span> است.
        </div>
      </div>
    </footer>
  );
}
