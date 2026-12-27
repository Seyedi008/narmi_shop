import React, { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import AboutClient, { FaqItem } from "@/components/pages/AboutClient";
import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildFaqJsonLd, safeJsonLd } from "@/lib/seo";

const DEFAULT_FAQS: FaqItem[] = [
  {
    id: "def-1",
    question: "ارسال سفارش‌ها چقدر زمان می‌برد؟",
    answer:
      "سفارش‌های ثبت‌شده معمولاً طی ۱ تا ۲ روز کاری آماده‌سازی و تحویل پست یا تیپاکس می‌شوند. برای تهران تحویل ۲ تا ۳ روز و برای سایر شهرها ۳ تا ۵ روز کاری زمان می‌برد.",
  },
  {
    id: "def-2",
    question: "شرایط تعویض سایز در نرمی‌شاپ چیست؟",
    answer:
      "تا ۴۸ ساعت پس از تحویل بسته، در صورت عدم استفاده و حفظ برچسب و بسته‌بندی اولیه، امکان تعویض سایز با هماهنگی پشتیبانی وجود دارد.",
  },
  {
    id: "def-3",
    question: "هزینه ارسال به چه صورت محاسبه می‌شود؟",
    answer:
      "هزینه ارسال ثابت بوده و برای خریدهای بالای سقف ارسال رایگان فروشگاه، ارسال به‌صورت کاملاً رایگان انجام خواهد شد.",
  },
  {
    id: "def-4",
    question: "چگونه می‌توانم سفارش خود را پیگیری کنم؟",
    answer:
      "پس از تحویل بسته به پست، کد رهگیری پستی در داشبورد حساب کاربری شما (بخش سفارشات > جاری) قرار می‌گیرد.",
  },
];

export const metadata: Metadata = {
  title: "درباره ما، قوانین بازگشت وجه و پرسش‌های متداول",
  description:
    "آشنایی با فروشگاه نرمی‌شاپ، شرایط تعویض و بازگشت وجه، حریم خصوصی کاربران، پرسش‌های متداول و راه‌های ارتباط با پشتیبانی.",
  alternates: {
    canonical: "/about",
  },
};

async function AboutData() {
  await connection();
  let faqs: FaqItem[] = DEFAULT_FAQS;
  try {
    const dbFaqs = await prisma.faq.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      select: { id: true, question: true, answer: true },
    });
    if (dbFaqs.length > 0) faqs = dbFaqs;
  } catch {
    // fallback
  }

  const faqJsonLd = buildFaqJsonLd(faqs);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "خانه", url: "/" },
    { name: "درباره ما و قوانین", url: "/about" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />
      <AboutClient initialFaqs={faqs} />
    </>
  );
}

export default function AboutPage() {
  return (
    <Suspense fallback={<AboutClient initialFaqs={DEFAULT_FAQS} />}>
      <AboutData />
    </Suspense>
  );
}
