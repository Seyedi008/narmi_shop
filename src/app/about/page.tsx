import React from "react";
import { Heart, Sparkles, Award, RefreshCw, Truck } from "lucide-react";
import Header from "@/components/layout/Header";
import { Footer } from "@/components/layout/TrustBarAndFooter";
import { STORE_CONFIG } from "@/data/mockData";
import { formatPrice, toPersianDigits } from "@/lib/utils";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 mx-auto w-[94%] max-w-[1440px] pt-8 space-y-8">
        {/* داستان نرمی‌شاپ */}
        <section className="rounded-[24px] bg-[#FFF9F9] p-6 sm:p-10 shadow-narmi border border-[#FBDDE5] space-y-5">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#7A3550]">
            داستان نرمی‌شاپ و راهنمای خرید شما
          </h1>
          <p className="text-sm sm:text-base leading-8 text-[#5A4A50] max-w-3xl">
            نرمی‌شاپ با یک ایده ساده متولد شد: اینکه هر زنی وقتی به خانه برمی‌گردد،
            لطیف‌ترین و راحت‌ترین لباس‌ها را به تن داشته باشد. ما معتقدیم خانه
            پناهگاه آرامش شماست و لباس خانگی باید حسی شبیه به یک آغوش گرم و
            آرامش‌بخش داشته باشد.
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 pt-2">
            <div className="flex items-center gap-3 rounded-2xl bg-[#FFF1F3] p-4 border border-[#FBDDE5]">
              <Heart className="h-6 w-6 text-[#EF7FA3] shrink-0" />
              <span className="text-sm font-bold text-[#7A3550]">
                پارچه‌های لطیف و ضدحساسیت
              </span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-[#FFF1F3] p-4 border border-[#FBDDE5]">
              <Sparkles className="h-6 w-6 text-[#EF7FA3] shrink-0" />
              <span className="text-sm font-bold text-[#7A3550]">
                طراحی راحت، آزاد و دخترانه
              </span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-[#FFF1F3] p-4 border border-[#FBDDE5]">
              <Award className="h-6 w-6 text-[#EF7FA3] shrink-0" />
              <span className="text-sm font-bold text-[#7A3550]">
                دوخت باکیفیت و بادوام
              </span>
            </div>
          </div>
        </section>

        {/* قوانین ارسال و تعویض سایز */}
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-[24px] bg-[#FFF9F9] p-6 sm:p-8 shadow-narmi border border-[#FBDDE5] space-y-3">
            <h2 className="text-lg font-bold text-[#7A3550] flex items-center gap-2">
              <RefreshCw className="h-5 w-5 text-[#EF7FA3]" />
              <span>شرایط تعویض سایز و مرجوعی</span>
            </h2>
            <ul className="space-y-2 text-sm leading-7 text-[#5A4A50] list-disc pr-5">
              <li>
                امکان درخواست تعویض سایز تا{" "}
                <strong>
                  {toPersianDigits(STORE_CONFIG.returnWindowHours)} ساعت پس از
                  تحویل
                </strong>{" "}
                سفارش وجود دارد.
              </li>
              <li>
                لباس‌ها باید در شرایط اولیه (بدون شستشو، بو یا پارگی) و همراه با
                تگ برند باشند.
              </li>
              <li>
                برای هماهنگی تعویض، کافیست شماره سفارش خود را در واتساپ پشتیبانی
                ارسال کنید.
              </li>
            </ul>
          </div>

          <div className="rounded-[24px] bg-[#FFF9F9] p-6 sm:p-8 shadow-narmi border border-[#FBDDE5] space-y-3">
            <h2 className="text-lg font-bold text-[#7A3550] flex items-center gap-2">
              <Truck className="h-5 w-5 text-[#EF7FA3]" />
              <span>راهنمای ارسال سفارشات</span>
            </h2>
            <ul className="space-y-2 text-sm leading-7 text-[#5A4A50] list-disc pr-5">
              <li>ارسال به سراسر کشور با پست پیشتاز و تیپاکس.</li>
              <li>
                ارسال رایگان برای خریدهای بالای{" "}
                <strong>{formatPrice(STORE_CONFIG.freeShippingThreshold)}</strong>
                .
              </li>
              <li>
                تحویل ۲ تا ۳ روز کاری برای تهران و ۳ تا ۵ روز کاری برای سایر
                شهرها همراه با پیامک کد رهگیری پستی.
              </li>
            </ul>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}