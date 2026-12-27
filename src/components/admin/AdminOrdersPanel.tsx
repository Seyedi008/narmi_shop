"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  Printer,
  Trash2,
  Truck,
  Plus,
  Download,
  X,
  ShoppingBag,
} from "lucide-react";
import { ProductItem } from "@/data/mockData";
import { ORDER_CHANNEL_META } from "@/components/admin/AdminDashboard";
import { formatPersianDate, formatPrice, toPersianDigits } from "@/lib/utils";

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  registered: {
    label: "ثبت اولیه سفارش",
    color: "bg-amber-100 text-amber-800",
  },
  preparing: { label: "درحال بسته بندی", color: "bg-blue-100 text-blue-800" },
  shipped: { label: "تحویل به پست", color: "bg-purple-100 text-purple-800" },
  delivered: {
    label: "تحویل مشتری داده شد",
    color: "bg-[#E3F4E8] text-[#2E8B57]",
  },
  cancelled: { label: "لغو شده", color: "bg-rose-100 text-rose-700" },
  returned: { label: "مرجوع شده", color: "bg-orange-100 text-orange-800" },
};

interface ManualOrderLine {
  variantId: string;
  label: string;
  stock: number;
  unitPrice: number;
  quantity: number;
}

interface AdminOrdersPanelProps {
  orders: any[];
  products: ProductItem[];
  onRefresh: () => Promise<void>;
  onPrintOrder: (order: any) => void;
  showToast: (msg: string) => void;
  initialShowManualForm?: boolean;
  onManualFormClosed?: () => void;
}

export default function AdminOrdersPanel({
  orders,
  products,
  onRefresh,
  onPrintOrder,
  showToast,
  initialShowManualForm = false,
  onManualFormClosed,
}: AdminOrdersPanelProps) {
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [orderChannelFilter, setOrderChannelFilter] = useState("all");
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);
  const [isDeletingOrders, setIsDeletingOrders] = useState(false);

  // ثبت فروش دستی (بله، اینستاگرام، تلگرام، حضوری)
  const [showManualForm, setShowManualForm] = useState(initialShowManualForm);
  const [manualChannel, setManualChannel] = useState("bale");
  const [manualStatus, setManualStatus] = useState("delivered");
  const [manualCustomerName, setManualCustomerName] = useState("");
  const [manualPhone, setManualPhone] = useState("");
  const [manualCity, setManualCity] = useState("");
  const [manualAddress, setManualAddress] = useState("");
  const [manualShippingCost, setManualShippingCost] = useState("0");
  const [manualDiscount, setManualDiscount] = useState("0");
  const [manualTrackingCode, setManualTrackingCode] = useState("");
  const [manualNote, setManualNote] = useState("");
  const [manualDate, setManualDate] = useState("");
  const [variantSearch, setVariantSearch] = useState("");
  const [manualLines, setManualLines] = useState<ManualOrderLine[]>([]);
  const [isSubmittingManual, setIsSubmittingManual] = useState(false);

  React.useEffect(() => {
    if (initialShowManualForm) setShowManualForm(true);
  }, [initialShowManualForm]);

  const allVariantOptions = useMemo(() => {
    const list: Array<{
      variantId: string;
      label: string;
      price: number;
      stock: number;
    }> = [];
    for (const p of products) {
      for (const v of p.variants) {
        list.push({
          variantId: v.id,
          label: `${p.title} — ${v.colorName} (${v.size})`,
          price: v.price,
          stock: v.stock,
        });
      }
    }
    return list;
  }, [products]);

  const filteredVariants = useMemo(() => {
    const q = variantSearch.trim().toLowerCase();
    if (!q) return allVariantOptions.slice(0, 12);
    return allVariantOptions
      .filter((v) => v.label.toLowerCase().includes(q))
      .slice(0, 20);
  }, [allVariantOptions, variantSearch]);

  const addLineItem = (opt: {
    variantId: string;
    label: string;
    price: number;
    stock: number;
  }) => {
    if (opt.stock <= 0) {
      showToast("این مدل در حال حاضر ناموجود است (ابتدا در انبار موجود کنید)");
      return;
    }
    setManualLines((prev) => {
      const existing = prev.find((l) => l.variantId === opt.variantId);
      if (existing) {
        if (existing.quantity >= opt.stock) {
          showToast("حداکثر به اندازه موجودی انبار قابل انتخاب است");
          return prev;
        }
        return prev.map((l) =>
          l.variantId === opt.variantId
            ? { ...l, quantity: l.quantity + 1 }
            : l
        );
      }
      return [
        ...prev,
        {
          variantId: opt.variantId,
          label: opt.label,
          stock: opt.stock,
          unitPrice: opt.price,
          quantity: 1,
        },
      ];
    });
  };

  const manualSubtotal = manualLines.reduce(
    (sum, l) => sum + l.unitPrice * l.quantity,
    0
  );
  const manualTotal = Math.max(
    0,
    manualSubtotal -
      (Number(manualDiscount) || 0) +
      (Number(manualShippingCost) || 0)
  );

  const resetManualForm = () => {
    setManualCustomerName("");
    setManualPhone("");
    setManualCity("");
    setManualAddress("");
    setManualShippingCost("0");
    setManualDiscount("0");
    setManualTrackingCode("");
    setManualNote("");
    setManualDate("");
    setManualLines([]);
    setVariantSearch("");
  };

  const handleSubmitManualOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCustomerName.trim()) {
      showToast("لطفاً نام خریدار را وارد کنید");
      return;
    }
    if (manualLines.length === 0) {
      showToast("لطفاً حداقل یک محصول انتخاب کنید");
      return;
    }

    setIsSubmittingManual(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isManualAdminOrder: true,
          channel: manualChannel,
          status: manualStatus,
          customerName: manualCustomerName.trim(),
          phone: manualPhone.trim(),
          city: manualCity.trim(),
          address: manualAddress.trim(),
          shippingCost: Number(manualShippingCost) || 0,
          discount: Number(manualDiscount) || 0,
          trackingCode: manualTrackingCode.trim(),
          adminNote: manualNote.trim(),
          saleDate: manualDate || undefined,
          items: manualLines.map((l) => ({
            variantId: l.variantId,
            quantity: l.quantity,
            unitPrice: l.unitPrice,
          })),
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        resetManualForm();
        setShowManualForm(false);
        onManualFormClosed?.();
        await onRefresh();
        showToast("فروش دستی ثبت و موجودی انبار کسر شد ✅");
      } else {
        showToast(data?.error || "خطا در ثبت فروش دستی");
      }
    } finally {
      setIsSubmittingManual(false);
    }
  };

  const handleUpdateOrder = async (
    orderId: string,
    field: "status" | "trackingCode",
    value: string
  ) => {
    const res = await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: orderId, [field]: value }),
    });
    if (res.ok) {
      await onRefresh();
      showToast("تغییرات سفارش ذخیره شد ✅");
    } else {
      const data = await res.json().catch(() => null);
      showToast(data?.error || "خطا در به‌روزرسانی سفارش");
    }
  };

  const handleDeleteOrder = async (order: any) => {
    const shouldRestore =
      order.status === "registered" || order.status === "preparing";
    const msg = shouldRestore
      ? `آیا از حذف کامل سفارش «${order.orderNumber}» از دیتابیس مطمئن هستید؟\n(موجودی کالاهای این سفارش به انبار برگردانده می‌شود)`
      : `آیا از حذف کامل سفارش «${order.orderNumber}» از دیتابیس مطمئن هستید؟\nاین عملیات قابل بازگشت نیست.`;

    if (!window.confirm(msg)) return;

    setIsDeletingOrders(true);
    try {
      const res = await fetch(
        `/api/orders?id=${order.id}&restoreStock=${shouldRestore ? "1" : "0"}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setSelectedOrderIds((prev) => prev.filter((id) => id !== order.id));
        await onRefresh();
        showToast("سفارش از دیتابیس حذف شد 🗑️");
      } else {
        const data = await res.json().catch(() => null);
        showToast(data?.error || "خطا در حذف سفارش");
      }
    } finally {
      setIsDeletingOrders(false);
    }
  };

  const handleBulkDeleteOrders = async () => {
    if (selectedOrderIds.length === 0) return;
    if (
      !window.confirm(
        `آیا از حذف کامل ${toPersianDigits(
          selectedOrderIds.length
        )} سفارش انتخاب‌شده از دیتابیس مطمئن هستید؟`
      )
    ) {
      return;
    }

    setIsDeletingOrders(true);
    try {
      const res = await fetch("/api/orders", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: selectedOrderIds, restoreStock: true }),
      });
      if (res.ok) {
        setSelectedOrderIds([]);
        await onRefresh();
        showToast("سفارش‌های انتخاب‌شده حذف شدند 🗑️");
      } else {
        const data = await res.json().catch(() => null);
        showToast(data?.error || "خطا در حذف گروهی");
      }
    } finally {
      setIsDeletingOrders(false);
    }
  };

  const filteredAdminOrders = orders.filter((ord) => {
    if (orderStatusFilter !== "all" && ord.status !== orderStatusFilter) {
      return false;
    }
    if (
      orderChannelFilter !== "all" &&
      (ord.channel || "website") !== orderChannelFilter
    ) {
      return false;
    }
    const q = orderSearch.trim().toLowerCase();
    if (!q) return true;
    return `${ord.orderNumber} ${ord.customerName} ${ord.phone} ${ord.city} ${
      ord.province
    } ${ord.adminNote || ""}`
      .toLowerCase()
      .includes(q);
  });

  const handleExportCsv = () => {
    const header = [
      "شماره سفارش",
      "کانال فروش",
      "نام مشتری",
      "موبایل",
      "وضعیت",
      "مبلغ کل",
      "تاریخ",
      "یادداشت",
    ];
    const rows = filteredAdminOrders.map((o) => [
      o.orderNumber,
      ORDER_CHANNEL_META[o.channel || "website"]?.label || "سایت",
      o.customerName,
      o.phone,
      STATUS_LABELS[o.status]?.label || o.status,
      String(o.total),
      formatPersianDate(o.createdAt),
      (o.adminNote || "").replace(/[\r\n,]/g, " "),
    ]);
    const csvContent =
      "\uFEFF" +
      [header, ...rows]
        .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
        .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `narmi-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* نوار بالای سفارش‌ها */}
      <div className="rounded-[24px] bg-[#FFF9F9] p-4 shadow-narmi border border-[#FBDDE5] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#7A3550]">
            مدیریت سفارش‌ها و ثبت فروش‌های دستی
          </h2>
          <p className="text-[11px] text-[#75646B]">
            فروش‌های کانال بله، اینستاگرام، تلگرام و حضوری را ثبت کنید تا خودکار
            در گزارشات داشبورد و موجودی انبار اعمال شوند.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF1F3] px-3.5 py-2 text-xs font-bold text-[#7A3550] border border-[#FBDDE5] hover:bg-[#FBDDE5] cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>خروجی اکسل (CSV)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setShowManualForm((prev) => !prev);
              if (showManualForm) onManualFormClosed?.();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0FA978] hover:bg-[#0B8B62] px-4 py-2 text-xs font-bold text-white shadow-sm cursor-pointer"
          >
            {showManualForm ? (
              <>
                <X className="h-4 w-4" />
                <span>بستن فرم ثبت دستی</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                <span>+ ثبت فروش دستی (بله / اینستا / حضوری)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* فرم ثبت فروش دستی */}
      {showManualForm && (
        <form
          onSubmit={handleSubmitManualOrder}
          className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border-2 border-[#0FA978]/35 space-y-4 text-xs animate-narmi-fade-up"
        >
          <div className="flex items-center justify-between border-b border-[#FBDDE5] pb-3">
            <h3 className="text-sm font-bold text-[#0B6E4F] flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" />
              <span>ثبت فروش جدید از کانال‌های خارج از سایت یا حضوری</span>
            </h3>
          </div>

          <div className="space-y-2">
            <span className="font-bold text-[#7A3550] block">کانال فروش:</span>
            <div className="flex flex-wrap gap-2">
              {[
                { id: "bale", label: "کانال بله" },
                { id: "instagram", label: "اینستاگرام" },
                { id: "telegram", label: "تلگرام" },
                { id: "phone", label: "تلفنی" },
                { id: "in_person", label: "حضوری" },
                { id: "website", label: "سایت (تلفنی/دستی)" },
              ].map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setManualChannel(ch.id)}
                  className={`rounded-xl px-3.5 py-2 font-bold border cursor-pointer transition-colors ${
                    manualChannel === ch.id
                      ? "bg-[#0FA978] text-white border-[#0FA978]"
                      : "bg-white text-[#5A4A50] border-[#FBDDE5]"
                  }`}
                >
                  {ch.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              value={manualCustomerName}
              onChange={(e) => setManualCustomerName(e.target.value)}
              placeholder="نام خریدار *"
              className="rounded-xl bg-white px-3.5 py-2.5 border border-[#FBDDE5]"
            />
            <input
              type="text"
              dir="ltr"
              value={manualPhone}
              onChange={(e) => setManualPhone(e.target.value)}
              placeholder="شماره تماس (اختیاری)"
              className="rounded-xl bg-white px-3.5 py-2.5 border border-[#FBDDE5] text-left"
            />
            <input
              type="text"
              value={manualCity}
              onChange={(e) => setManualCity(e.target.value)}
              placeholder="شهر / استان (اختیاری)"
              className="rounded-xl bg-white px-3.5 py-2.5 border border-[#FBDDE5]"
            />
            <select
              value={manualStatus}
              onChange={(e) => setManualStatus(e.target.value)}
              className="rounded-xl bg-white px-3.5 py-2.5 border border-[#FBDDE5] font-bold text-[#7A3550]"
            >
              <option value="delivered">وضعیت: تحویل شده (تکمیل)</option>
              <option value="shipped">وضعیت: تحویل به پست</option>
              <option value="preparing">وضعیت: درحال بسته‌بندی</option>
              <option value="registered">وضعیت: ثبت اولیه</option>
            </select>
          </div>

          {/* انتخاب کالا از محصولات و مدل‌ها */}
          <div className="rounded-2xl bg-[#FFF1F3]/70 p-4 border border-[#FBDDE5] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-[#7A3550]">
                انتخاب محصول و مدل فروخته‌شده *
              </span>
              <input
                type="text"
                value={variantSearch}
                onChange={(e) => setVariantSearch(e.target.value)}
                placeholder="جستجوی نام محصول یا رنگ..."
                className="rounded-xl bg-white px-3 py-1.5 border border-[#FBDDE5] w-full sm:w-64"
              />
            </div>

            <div className="max-h-44 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2">
              {filteredVariants.map((opt) => (
                <button
                  key={opt.variantId}
                  type="button"
                  onClick={() => addLineItem(opt)}
                  className={`flex items-center justify-between gap-2 rounded-xl bg-white p-2.5 border text-right cursor-pointer hover:border-[#0FA978] ${
                    opt.stock <= 0 ? "opacity-55 border-rose-200" : "border-[#FBDDE5]"
                  }`}
                >
                  <span className="font-bold text-[#5A4A50] truncate">
                    {opt.label}
                  </span>
                  <span className="shrink-0 text-[11px] font-bold text-[#0B6E4F]">
                    {opt.stock > 0
                      ? `+ افزودن (${toPersianDigits(opt.stock)})`
                      : "ناموجود"}
                  </span>
                </button>
              ))}
            </div>

            {manualLines.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-[#FBDDE5]">
                <p className="font-bold text-[#7A3550]">اقلام انتخاب‌شده:</p>
                {manualLines.map((line) => (
                  <div
                    key={line.variantId}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-2.5 border border-[#FBDDE5]"
                  >
                    <span className="font-bold text-[#5A4A50] flex-1 min-w-[160px]">
                      {line.label}
                    </span>
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] text-[#75646B]">
                        تعداد:
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={line.stock}
                        value={line.quantity}
                        onChange={(e) =>
                          setManualLines((prev) =>
                            prev.map((l) =>
                              l.variantId === line.variantId
                                ? {
                                    ...l,
                                    quantity: Math.max(
                                      1,
                                      Math.min(
                                        l.stock,
                                        Number(e.target.value) || 1
                                      )
                                    ),
                                  }
                                : l
                            )
                          )
                        }
                        className="w-16 rounded-lg bg-[#FFF9F9] px-2 py-1 text-center border border-[#FBDDE5]"
                      />
                      <label className="text-[11px] text-[#75646B]">
                        فی (تومان):
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={line.unitPrice}
                        onChange={(e) =>
                          setManualLines((prev) =>
                            prev.map((l) =>
                              l.variantId === line.variantId
                                ? {
                                    ...l,
                                    unitPrice: Math.max(
                                      0,
                                      Number(e.target.value) || 0
                                    ),
                                  }
                                : l
                            )
                          )
                        }
                        className="w-24 rounded-lg bg-[#FFF9F9] px-2 py-1 text-center border border-[#FBDDE5]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setManualLines((prev) =>
                            prev.filter((l) => l.variantId !== line.variantId)
                          )
                        }
                        className="rounded-lg bg-rose-50 p-1.5 text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-[#7A3550] mb-1">
                هزینه ارسال (تومان)
              </label>
              <input
                type="number"
                min={0}
                value={manualShippingCost}
                onChange={(e) => setManualShippingCost(e.target.value)}
                className="w-full rounded-xl bg-white px-3 py-2 border border-[#FBDDE5]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#7A3550] mb-1">
                تخفیف کل (تومان)
              </label>
              <input
                type="number"
                min={0}
                value={manualDiscount}
                onChange={(e) => setManualDiscount(e.target.value)}
                className="w-full rounded-xl bg-white px-3 py-2 border border-[#FBDDE5]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#7A3550] mb-1">
                کد رهگیری (اختیاری)
              </label>
              <input
                type="text"
                value={manualTrackingCode}
                onChange={(e) => setManualTrackingCode(e.target.value)}
                placeholder="اختیاری"
                className="w-full rounded-xl bg-white px-3 py-2 border border-[#FBDDE5]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#7A3550] mb-1">
                تاریخ فروش (اختیاری - امروز پیش‌فرض)
              </label>
              <input
                type="date"
                value={manualDate}
                onChange={(e) => setManualDate(e.target.value)}
                className="w-full rounded-xl bg-white px-3 py-2 border border-[#FBDDE5]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={manualAddress}
              onChange={(e) => setManualAddress(e.target.value)}
              placeholder="نشانی کامل ارسال (اختیاری)"
              className="rounded-xl bg-white px-3.5 py-2.5 border border-[#FBDDE5]"
            />
            <input
              type="text"
              value={manualNote}
              onChange={(e) => setManualNote(e.target.value)}
              placeholder="توضیح یا آیدی مشتری در بله/اینستاگرام (اختیاری)"
              className="rounded-xl bg-white px-3.5 py-2.5 border border-[#FBDDE5]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#FBDDE5]">
            <div className="text-sm font-bold text-[#7A3550]">
              جمع نهایی فروش:{" "}
              <span className="text-[#0B6E4F]">{formatPrice(manualTotal)}</span>
            </div>
            <button
              type="submit"
              disabled={isSubmittingManual}
              className="rounded-xl bg-[#0FA978] hover:bg-[#0B8B62] px-6 py-3 font-bold text-white shadow-sm disabled:opacity-60 cursor-pointer"
            >
              {isSubmittingManual
                ? "در حال ثبت..."
                : "ثبت نهایی فروش و کسر از انبار ✅"}
            </button>
          </div>
        </form>
      )}

      {/* فیلترهای لیست سفارش‌ها */}
      <div className="rounded-[24px] bg-[#FFF9F9] p-4 shadow-narmi border border-[#FBDDE5] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center rounded-xl bg-[#FFF1F3] px-3 py-2 border border-[#FBDDE5] flex-1 min-w-[200px]">
          <Search className="h-4 w-4 text-[#75646B] ml-2" />
          <input
            type="text"
            value={orderSearch}
            onChange={(e) => setOrderSearch(e.target.value)}
            placeholder="جستجو کد سفارش، مشتری، موبایل، یادداشت..."
            className="w-full bg-transparent text-xs focus:outline-none"
          />
        </div>

        <select
          value={orderChannelFilter}
          onChange={(e) => setOrderChannelFilter(e.target.value)}
          className="rounded-xl bg-[#FFF1F3] px-3 py-2 text-xs font-bold text-[#7A3550] border border-[#FBDDE5]"
        >
          <option value="all">همه کانال‌ها</option>
          <option value="website">وب‌سایت</option>
          <option value="bale">کانال بله</option>
          <option value="instagram">اینستاگرام</option>
          <option value="telegram">تلگرام</option>
          <option value="phone">تلفنی</option>
          <option value="in_person">حضوری</option>
        </select>

        <select
          value={orderStatusFilter}
          onChange={(e) => setOrderStatusFilter(e.target.value)}
          className="rounded-xl bg-[#FFF1F3] px-3 py-2 text-xs font-bold text-[#7A3550] border border-[#FBDDE5]"
        >
          <option value="all">همه وضعیت‌ها</option>
          <option value="registered">ثبت اولیه سفارش</option>
          <option value="preparing">درحال بسته بندی</option>
          <option value="shipped">تحویل به پست</option>
          <option value="delivered">تحویل مشتری داده شد</option>
          <option value="cancelled">لغو شده</option>
          <option value="returned">مرجوع شده</option>
        </select>

        {filteredAdminOrders.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const filteredIds = filteredAdminOrders.map((o) => o.id);
                const allSelected = filteredIds.every((id) =>
                  selectedOrderIds.includes(id)
                );
                setSelectedOrderIds(allSelected ? [] : filteredIds);
              }}
              className="rounded-xl bg-[#FFF1F3] px-3 py-2 text-xs font-bold text-[#7A3550] border border-[#FBDDE5] hover:bg-[#FBDDE5] cursor-pointer"
            >
              {filteredAdminOrders.every((o) => selectedOrderIds.includes(o.id))
                ? "لغو انتخاب"
                : `انتخاب همه (${toPersianDigits(filteredAdminOrders.length)})`}
            </button>
            {selectedOrderIds.length > 0 && (
              <button
                type="button"
                disabled={isDeletingOrders}
                onClick={handleBulkDeleteOrders}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-600 disabled:opacity-60 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>حذف {toPersianDigits(selectedOrderIds.length)} سفارش</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* لیست سفارش‌ها */}
      {filteredAdminOrders.length === 0 ? (
        <div className="rounded-[24px] bg-[#FFF9F9] p-8 text-center text-xs text-[#75646B] border border-[#FBDDE5]">
          سفارشی با این مشخصات یافت نشد.
        </div>
      ) : (
        filteredAdminOrders.map((order) => {
          const stMeta = STATUS_LABELS[order.status] || {
            label: order.status,
            color: "bg-gray-100 text-gray-700",
          };
          const chMeta =
            ORDER_CHANNEL_META[order.channel || "website"] ||
            ORDER_CHANNEL_META.website;

          return (
            <div
              key={order.id}
              className="rounded-[24px] bg-[#FFF9F9] p-5 sm:p-6 shadow-narmi border border-[#FBDDE5] space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={selectedOrderIds.includes(order.id)}
                    onChange={(e) => {
                      setSelectedOrderIds((prev) =>
                        e.target.checked
                          ? [...prev, order.id]
                          : prev.filter((id) => id !== order.id)
                      );
                    }}
                    aria-label={`انتخاب سفارش ${order.orderNumber}`}
                    className="mt-1.5 h-4 w-4 accent-[#EF7FA3] cursor-pointer"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm sm:text-base font-bold text-[#7A3550]">
                        {order.orderNumber} — {order.customerName}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${chMeta.badgeClass}`}
                      >
                        {chMeta.label}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${stMeta.color}`}
                      >
                        {stMeta.label}
                      </span>
                    </div>
                    <p className="text-xs text-[#75646B] mt-1">
                      {toPersianDigits(order.phone)} |{" "}
                      <strong className="text-[#7A3550]">
                        {formatPrice(order.total)}
                      </strong>{" "}
                      | {formatPersianDate(order.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onPrintOrder(order)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#FBDDE5] px-3 py-2 text-xs font-bold text-[#7A3550] hover:bg-[#EF7FA3] hover:text-white transition-colors cursor-pointer"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>چاپ فاکتور</span>
                  </button>
                  <button
                    type="button"
                    disabled={isDeletingOrders}
                    onClick={() => handleDeleteOrder(order)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 border border-rose-200 hover:bg-rose-500 hover:text-white disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>حذف</span>
                  </button>
                  <select
                    value={order.status}
                    onChange={(e) =>
                      handleUpdateOrder(order.id, "status", e.target.value)
                    }
                    className="rounded-xl bg-[#FFF1F3] px-3 py-2 text-xs font-bold border border-[#FBDDE5]"
                  >
                    <option value="registered">ثبت اولیه سفارش</option>
                    <option value="preparing">درحال بسته بندی</option>
                    <option value="shipped">تحویل به پست</option>
                    <option value="delivered">تحویل مشتری داده شد</option>
                    <option value="cancelled">لغو شده</option>
                    <option value="returned">مرجوع شده</option>
                  </select>
                  <div className="flex items-center gap-1 rounded-xl bg-[#FFF1F3] px-3 py-1.5 border border-[#FBDDE5]">
                    <Truck className="h-4 w-4 text-[#EF7FA3]" />
                    <input
                      type="text"
                      defaultValue={order.trackingCode || ""}
                      onBlur={(e) => {
                        if (e.target.value !== (order.trackingCode || "")) {
                          handleUpdateOrder(
                            order.id,
                            "trackingCode",
                            e.target.value
                          );
                        }
                      }}
                      placeholder="کد رهگیری..."
                      className="w-28 bg-transparent text-xs focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-[#FFF1F3] p-3.5 text-xs space-y-2 border border-[#FBDDE5]">
                <p className="text-[#5A4A50]">
                  <strong>آدرس:</strong> {order.province}، {order.city} —{" "}
                  {order.address}
                  {order.postalCode
                    ? ` | کد پستی: ${toPersianDigits(order.postalCode)}`
                    : ""}
                </p>
                {order.adminNote && (
                  <p className="text-[#0B6E4F] font-semibold">
                    <strong>یادداشت:</strong> {order.adminNote}
                  </p>
                )}
                {Array.isArray(order.items) && order.items.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {order.items.map((it: any) => (
                      <span
                        key={it.id}
                        className="rounded-xl bg-white px-2.5 py-1 border border-[#FBDDE5] text-[11px] text-[#7A3550]"
                      >
                        {it.variant?.product?.title || "محصول"} —{" "}
                        {it.variant?.colorName} ({it.variant?.size}) ×{" "}
                        {toPersianDigits(it.quantity)}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
