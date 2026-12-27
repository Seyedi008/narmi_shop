"use client";

import React, { useState, useMemo } from "react";
import {
  BarChart3,
  TrendingUp,
  ShoppingBag,
  Users,
  Boxes,
  Plus,
  AlertTriangle,
  MessageSquare,
  HelpCircle,
  Clock,
  Award,
  Layers,
  ExternalLink,
} from "lucide-react";
import { ProductItem } from "@/data/mockData";
import { formatPersianDate, formatPrice, toPersianDigits } from "@/lib/utils";

export const ORDER_CHANNEL_META: Record<
  string,
  { label: string; badgeClass: string; barColor: string }
> = {
  website: {
    label: "وب‌سایت",
    badgeClass: "bg-[#FFF1F3] text-[#7A3550] border-[#FBDDE5]",
    barColor: "bg-[#EF7FA3]",
  },
  bale: {
    label: "کانال بله",
    badgeClass: "bg-[#E8FAF4] text-[#0B6E4F] border-[#0FA978]/30",
    barColor: "bg-[#0FA978]",
  },
  instagram: {
    label: "اینستاگرام",
    badgeClass: "bg-pink-50 text-[#E1306C] border-pink-200",
    barColor: "bg-[#E1306C]",
  },
  telegram: {
    label: "تلگرام",
    badgeClass: "bg-[#EFF8FE] text-[#11648F] border-[#229ED9]/30",
    barColor: "bg-[#229ED9]",
  },
  phone: {
    label: "تلفنی",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    barColor: "bg-amber-500",
  },
  in_person: {
    label: "حضوری",
    badgeClass: "bg-purple-50 text-purple-800 border-purple-200",
    barColor: "bg-purple-500",
  },
};

interface AdminDashboardProps {
  orders: any[];
  products: ProductItem[];
  users: any[];
  reviews: any[];
  questions: any[];
  onNavigateTab: (tab: string) => void;
  onOpenManualSale: () => void;
  onJumpToPendingReviews: () => void;
}

export default function AdminDashboard({
  orders,
  products,
  users,
  reviews,
  questions,
  onNavigateTab,
  onOpenManualSale,
  onJumpToPendingReviews,
}: AdminDashboardProps) {
  const [period, setPeriod] = useState<"7d" | "30d" | "all">("30d");

  const now = Date.now();
  const cutoffMs =
    period === "7d"
      ? now - 7 * 86400000
      : period === "30d"
      ? now - 30 * 86400000
      : 0;

  const periodOrders = useMemo(() => {
    if (period === "all") return orders;
    return orders.filter((o) => {
      const t = new Date(o.createdAt).getTime();
      return !Number.isNaN(t) && t >= cutoffMs;
    });
  }, [orders, period, cutoffMs]);

  const validPeriodOrders = useMemo(
    () =>
      periodOrders.filter(
        (o) => o.status !== "cancelled" && o.status !== "returned"
      ),
    [periodOrders]
  );

  const revenue = validPeriodOrders.reduce((s, o) => s + (o.total || 0), 0);
  const aov =
    validPeriodOrders.length > 0
      ? Math.round(revenue / validPeriodOrders.length)
      : 0;

  const totalUnitsSold = validPeriodOrders.reduce(
    (sum, o) =>
      sum +
      (Array.isArray(o.items)
        ? o.items.reduce((s2: number, it: any) => s2 + (it.quantity || 0), 0)
        : 0),
    0
  );

  const cancelledCount = periodOrders.filter(
    (o) => o.status === "cancelled" || o.status === "returned"
  ).length;
  const cancelRate =
    periodOrders.length > 0
      ? Math.round((cancelledCount / periodOrders.length) * 100)
      : 0;

  const pendingOrdersCount = orders.filter(
    (o) => o.status === "registered" || o.status === "preparing"
  ).length;
  const pendingReviewsCount = reviews.filter((r) => !r.isApproved).length;
  const unansweredQuestionsCount = questions.filter((q) => !q.answer).length;

  // وضعیت موجودی انبار
  const stockMetrics = useMemo(() => {
    let outOfStock = 0;
    let lowStock = 0;
    const alerts: Array<{
      productId: string;
      productTitle: string;
      variantName: string;
      stock: number;
    }> = [];

    for (const p of products) {
      for (const v of p.variants) {
        if (v.stock <= 0) {
          outOfStock++;
          alerts.push({
            productId: p.id,
            productTitle: p.title,
            variantName: `${v.colorName} (${v.size})`,
            stock: v.stock,
          });
        } else if (v.stock <= 5) {
          lowStock++;
          alerts.push({
            productId: p.id,
            productTitle: p.title,
            variantName: `${v.colorName} (${v.size})`,
            stock: v.stock,
          });
        }
      }
    }

    alerts.sort((a, b) => a.stock - b.stock);
    return { outOfStock, lowStock, alerts: alerts.slice(0, 6) };
  }, [products]);

  // نمودار فروش روزانه (۷ یا ۱۴ روز)
  const chartDaysCount = period === "7d" ? 7 : 14;
  const chartDays = useMemo(() => {
    return Array.from({ length: chartDaysCount }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (chartDaysCount - 1 - i));
      const key = d.toISOString().slice(0, 10);
      const label = new Intl.DateTimeFormat("fa-IR", {
        month: "numeric",
        day: "numeric",
      }).format(d);
      const dayOrders = orders.filter(
        (o) =>
          o.status !== "cancelled" &&
          o.status !== "returned" &&
          String(o.createdAt).slice(0, 10) === key
      );
      const daySales = dayOrders.reduce((s, o) => s + (o.total || 0), 0);
      return { key, label, daySales, count: dayOrders.length };
    });
  }, [orders, chartDaysCount]);

  const maxDaySale = Math.max(1, ...chartDays.map((d) => d.daySales));

  // تفکیک فروش بر اساس کانال (سایت، بله، اینستاگرام، تلگرام، حضوری)
  const channelBreakdown = useMemo(() => {
    const map: Record<string, { orders: number; revenue: number }> = {};
    for (const o of validPeriodOrders) {
      const ch = o.channel || "website";
      if (!map[ch]) map[ch] = { orders: 0, revenue: 0 };
      map[ch].orders += 1;
      map[ch].revenue += o.total || 0;
    }
    return Object.entries(map)
      .map(([channel, stats]) => ({
        channel,
        ...stats,
        pct: revenue > 0 ? Math.round((stats.revenue / revenue) * 100) : 0,
      }))
      .sort((a, b) => b.revenue - a.revenue);
  }, [validPeriodOrders, revenue]);

  // پرفروش‌ترین محصولات
  const topProducts = useMemo(() => {
    const map = new Map<
      string,
      { title: string; image: string; units: number; revenue: number }
    >();
    for (const o of validPeriodOrders) {
      if (!Array.isArray(o.items)) continue;
      for (const it of o.items) {
        const prod = it.variant?.product;
        const pid = prod?.id || it.variantId;
        const title = prod?.title || "محصول حذف‌شده";
        const image = prod?.images?.[0]?.url || "/images/logo.png";
        const prev = map.get(pid) || { title, image, units: 0, revenue: 0 };
        prev.units += it.quantity || 0;
        prev.revenue += (it.unitPrice || 0) * (it.quantity || 0);
        map.set(pid, prev);
      }
    }
    return Array.from(map.values())
      .sort((a, b) => b.units - a.units || b.revenue - a.revenue)
      .slice(0, 5);
  }, [validPeriodOrders]);

  return (
    <div className="space-y-6">
      {/* نوار عملیات سریع و فیلتر بازه زمانی */}
      <div className="rounded-[24px] bg-[#FFF9F9] p-4 sm:p-5 shadow-narmi border border-[#FBDDE5] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenManualSale}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0FA978] hover:bg-[#0B8B62] px-4 py-2 text-xs font-bold text-white shadow-sm narmi-btn-press cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>ثبت فروش دستی (بله / اینستا / حضوری)</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab("products")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF7FA3] hover:bg-[#D9648A] px-3.5 py-2 text-xs font-bold text-white narmi-btn-press cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>محصول جدید</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab("inventory")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF1F3] px-3.5 py-2 text-xs font-bold text-[#7A3550] border border-[#FBDDE5] hover:bg-[#FBDDE5] cursor-pointer"
          >
            <Boxes className="h-4 w-4 text-[#EF7FA3]" />
            <span>انبار</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab("home")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF1F3] px-3.5 py-2 text-xs font-bold text-[#7A3550] border border-[#FBDDE5] hover:bg-[#FBDDE5] cursor-pointer"
          >
            <Layers className="h-4 w-4 text-[#EF7FA3]" />
            <span>صفحه اصلی</span>
          </button>
        </div>

        <div className="flex items-center gap-1 rounded-xl bg-[#FFF1F3] p-1 border border-[#FBDDE5] text-[11px] font-bold">
          {[
            { id: "7d", label: "۷ روز اخیر" },
            { id: "30d", label: "۳۰ روز اخیر" },
            { id: "all", label: "کل زمان" },
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPeriod(p.id as "7d" | "30d" | "all")}
              className={`rounded-lg px-3 py-1.5 cursor-pointer transition-colors ${
                period === p.id
                  ? "bg-[#7A3550] text-white"
                  : "text-[#7A3550] hover:bg-white/70"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* هشدارهای عملیاتی سریع */}
      {(pendingOrdersCount > 0 ||
        pendingReviewsCount > 0 ||
        unansweredQuestionsCount > 0 ||
        stockMetrics.outOfStock + stockMetrics.lowStock > 0) && (
        <div className="flex flex-wrap gap-2.5 text-xs">
          {pendingOrdersCount > 0 && (
            <button
              type="button"
              onClick={() => onNavigateTab("orders")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3.5 py-2 font-bold text-blue-800 border border-blue-200 hover:bg-blue-100 cursor-pointer"
            >
              <Clock className="h-4 w-4" />
              <span>
                {toPersianDigits(pendingOrdersCount)} سفارش در انتظار پردازش و
                ارسال
              </span>
            </button>
          )}
          {pendingReviewsCount > 0 && (
            <button
              type="button"
              onClick={onJumpToPendingReviews}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 px-3.5 py-2 font-bold text-amber-800 border border-amber-200 hover:bg-amber-100 cursor-pointer"
            >
              <MessageSquare className="h-4 w-4" />
              <span>
                {toPersianDigits(pendingReviewsCount)} نظر در انتظار تایید
              </span>
            </button>
          )}
          {unansweredQuestionsCount > 0 && (
            <button
              type="button"
              onClick={() => onNavigateTab("reviews")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-purple-50 px-3.5 py-2 font-bold text-purple-800 border border-purple-200 hover:bg-purple-100 cursor-pointer"
            >
              <HelpCircle className="h-4 w-4" />
              <span>
                {toPersianDigits(unansweredQuestionsCount)} پرسش بدون پاسخ
              </span>
            </button>
          )}
          {stockMetrics.outOfStock + stockMetrics.lowStock > 0 && (
            <button
              type="button"
              onClick={() => onNavigateTab("inventory")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-3.5 py-2 font-bold text-rose-700 border border-rose-200 hover:bg-rose-100 cursor-pointer"
            >
              <AlertTriangle className="h-4 w-4" />
              <span>
                {toPersianDigits(stockMetrics.outOfStock)} ناموجود /{" "}
                {toPersianDigits(stockMetrics.lowStock)} کم‌موجود
              </span>
            </button>
          )}
        </div>
      )}

      {/* ۴ کارت شاخص کلیدی (KPI) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[20px] bg-[#FFF9F9] p-5 shadow-narmi border border-[#FBDDE5] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#75646B]">
              درآمد خالص
            </span>
            <TrendingUp className="h-4 w-4 text-[#0FA978]" />
          </div>
          <p className="text-xl font-bold text-[#7A3550]">
            {formatPrice(revenue)}
          </p>
          <p className="text-[11px] text-[#75646B]">
            میانگین هر سفارش: {formatPrice(aov)}
          </p>
        </div>

        <div className="rounded-[20px] bg-[#FFF9F9] p-5 shadow-narmi border border-[#FBDDE5] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#75646B]">
              سفارش‌های موفق
            </span>
            <ShoppingBag className="h-4 w-4 text-[#EF7FA3]" />
          </div>
          <p className="text-2xl font-bold text-[#7A3550]">
            {toPersianDigits(validPeriodOrders.length)}
            <span className="text-xs font-normal text-[#75646B] mr-1.5">
              از {toPersianDigits(periodOrders.length)}
            </span>
          </p>
          <p className="text-[11px] text-[#75646B]">
            در انتظار ارسال کل: {toPersianDigits(pendingOrdersCount)}
          </p>
        </div>

        <div className="rounded-[20px] bg-[#FFF9F9] p-5 shadow-narmi border border-[#FBDDE5] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#75646B]">
              تعداد کالای فروخته‌شده
            </span>
            <Award className="h-4 w-4 text-amber-500" />
          </div>
          <p className="text-2xl font-bold text-[#7A3550]">
            {toPersianDigits(totalUnitsSold)} عدد
          </p>
          <p className="text-[11px] text-[#75646B]">
            نرخ لغو/مرجوعی: {toPersianDigits(cancelRate)}٪
          </p>
        </div>

        <div className="rounded-[20px] bg-[#FFF9F9] p-5 shadow-narmi border border-[#FBDDE5] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#75646B]">
              مشتریان و محصولات
            </span>
            <Users className="h-4 w-4 text-[#229ED9]" />
          </div>
          <p className="text-2xl font-bold text-[#7A3550]">
            {toPersianDigits(users.length)} کاربر
          </p>
          <p className="text-[11px] text-[#75646B]">
            {toPersianDigits(products.length)} محصول ثبت‌شده در سایت
          </p>
        </div>
      </div>

      {/* ردیف نمودار فروش + تفکیک کانال‌های فروش */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-[#7A3550]">
              <BarChart3 className="h-5 w-5 text-[#EF7FA3]" />
              <span>روند فروش ({toPersianDigits(chartDaysCount)} روز اخیر)</span>
            </div>
            <span className="text-[11px] text-[#75646B]">
              واحد ستون: هزار تومان
            </span>
          </div>

          <div
            className="grid gap-1.5 items-end h-44 pt-4"
            style={{
              gridTemplateColumns: `repeat(${chartDaysCount}, minmax(0, 1fr))`,
            }}
          >
            {chartDays.map((d) => {
              const heightPct = Math.max(
                6,
                Math.round((d.daySales / maxDaySale) * 100)
              );
              return (
                <div
                  key={d.key}
                  className="flex flex-col items-center justify-end h-full gap-1.5"
                >
                  <span className="text-[9px] font-bold text-[#7A3550] text-center truncate w-full">
                    {d.daySales > 0
                      ? toPersianDigits(Math.round(d.daySales / 1000))
                      : "۰"}
                  </span>
                  <div className="w-full max-w-[28px] flex-1 flex items-end">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-t-lg transition-all ${
                        d.daySales > 0 ? "bg-[#EF7FA3]" : "bg-[#FBDDE5]"
                      }`}
                      title={`${d.label}: ${formatPrice(d.daySales)} (${toPersianDigits(
                        d.count
                      )} سفارش)`}
                    />
                  </div>
                  <span className="text-[9px] text-[#75646B] text-center truncate w-full">
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* فروش به تفکیک کانال (سایت، بله، اینستاگرام، تلگرام، حضوری) */}
        <div className="lg:col-span-5 rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#7A3550]">
              فروش به تفکیک کانال فروش
            </h3>
            <button
              type="button"
              onClick={onOpenManualSale}
              className="text-[11px] font-bold text-[#0FA978] hover:underline cursor-pointer"
            >
              + ثبت فروش بله/اینستا
            </button>
          </div>

          {channelBreakdown.length === 0 ? (
            <div className="rounded-2xl bg-[#FFF1F3] p-6 text-center text-xs text-[#75646B]">
              در این بازه زمانی هنوز سفارشی ثبت نشده است.
            </div>
          ) : (
            <div className="space-y-3">
              {channelBreakdown.map((ch) => {
                const meta =
                  ORDER_CHANNEL_META[ch.channel] || ORDER_CHANNEL_META.website;
                return (
                  <div key={ch.channel} className="space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${meta.badgeClass}`}
                      >
                        {meta.label} ({toPersianDigits(ch.orders)} سفارش)
                      </span>
                      <span className="font-bold text-[#7A3550]">
                        {formatPrice(ch.revenue)} ({toPersianDigits(ch.pct)}٪)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#FFF1F3] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${meta.barColor}`}
                        style={{ width: `${Math.max(4, ch.pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ردیف پرفروش‌ترین محصولات + هشدار موجودی انبار */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-4">
          <h3 className="text-sm font-bold text-[#7A3550]">
            پرفروش‌ترین محصولات
          </h3>
          {topProducts.length === 0 ? (
            <p className="text-xs text-[#75646B]">
              هنوز فروش ثبت‌شده‌ای وجود ندارد.
            </p>
          ) : (
            <div className="space-y-2.5">
              {topProducts.map((tp, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-white p-2.5 border border-[#FBDDE5] text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FFF1F3] font-bold text-[#7A3550]">
                      {toPersianDigits(idx + 1)}
                    </span>
                    <img
                      src={tp.image}
                      alt={tp.title}
                      className="h-10 w-9 rounded-lg object-cover shrink-0 bg-[#FFF1F3]"
                    />
                    <span className="font-bold text-[#5A4A50] truncate">
                      {tp.title}
                    </span>
                  </div>
                  <div className="text-left shrink-0">
                    <p className="font-bold text-[#7A3550]">
                      {toPersianDigits(tp.units)} عدد
                    </p>
                    <p className="text-[11px] text-[#75646B]">
                      {formatPrice(tp.revenue)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#7A3550]">
              وضعیت انبار و هشدار موجودی
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab("inventory")}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#EF7FA3] hover:underline cursor-pointer"
            >
              <span>مدیریت کامل انبار</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          </div>

          {stockMetrics.alerts.length === 0 ? (
            <div className="rounded-2xl bg-[#E3F4E8] p-5 text-center text-xs font-bold text-[#2E8B57]">
              تمام مدل‌ها و سایزها موجودی کافی (بالای ۵ عدد) دارند ✅
            </div>
          ) : (
            <div className="space-y-2">
              {stockMetrics.alerts.map((al, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-2 rounded-2xl bg-white p-2.5 border border-[#FBDDE5] text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-[#5A4A50] truncate">
                      {al.productTitle}
                    </p>
                    <p className="text-[11px] text-[#75646B]">
                      {al.variantName}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold shrink-0 ${
                      al.stock <= 0
                        ? "bg-rose-100 text-rose-700"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {al.stock <= 0
                      ? "ناموجود"
                      : `${toPersianDigits(al.stock)} عدد مانده`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* آخرین سفارش‌ها */}
      <div className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#7A3550]">
            آخرین سفارش‌ها و فروش‌ها
          </h3>
          <button
            type="button"
            onClick={() => onNavigateTab("orders")}
            className="text-xs font-bold text-[#EF7FA3] hover:underline cursor-pointer"
          >
            مشاهده همه ({toPersianDigits(orders.length)})
          </button>
        </div>

        {orders.length === 0 ? (
          <p className="text-xs text-[#75646B]">سفارشی ثبت نشده است.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="border-b border-[#FBDDE5] text-[#7A3550]">
                <tr>
                  <th className="pb-2">شماره</th>
                  <th className="pb-2">خریدار</th>
                  <th className="pb-2">کانال فروش</th>
                  <th className="pb-2">مبلغ</th>
                  <th className="pb-2">تاریخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FBDDE5]">
                {orders.slice(0, 6).map((o) => {
                  const chMeta =
                    ORDER_CHANNEL_META[o.channel || "website"] ||
                    ORDER_CHANNEL_META.website;
                  return (
                    <tr key={o.id}>
                      <td className="py-2.5 font-bold text-[#7A3550]">
                        {o.orderNumber}
                      </td>
                      <td className="py-2.5">{o.customerName}</td>
                      <td className="py-2.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold border ${chMeta.badgeClass}`}
                        >
                          {chMeta.label}
                        </span>
                      </td>
                      <td className="py-2.5 font-bold text-[#7A3550]">
                        {formatPrice(o.total)}
                      </td>
                      <td className="py-2.5 text-[#75646B]">
                        {formatPersianDate(o.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
