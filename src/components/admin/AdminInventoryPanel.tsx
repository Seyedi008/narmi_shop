"use client";

import React, { useState, useMemo } from "react";
import { Boxes, Search, Save, Plus, Minus } from "lucide-react";
import { ProductItem } from "@/data/mockData";
import { formatPrice, toPersianDigits } from "@/lib/utils";

interface AdminInventoryPanelProps {
  products: ProductItem[];
  onRefresh: () => Promise<void>;
  showToast: (msg: string) => void;
}

export default function AdminInventoryPanel({
  products,
  onRefresh,
  showToast,
}: AdminInventoryPanelProps) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "out" | "low" | "ok">("all");
  const [draftStocks, setDraftStocks] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState(false);

  const allRows = useMemo(() => {
    const rows: Array<{
      variantId: string;
      productTitle: string;
      categoryName: string;
      image: string;
      colorName: string;
      size: string;
      price: number;
      originalStock: number;
    }> = [];
    for (const p of products) {
      for (const v of p.variants) {
        rows.push({
          variantId: v.id,
          productTitle: p.title,
          categoryName: p.categoryName,
          image: p.images[0] || "/images/logo.png",
          colorName: v.colorName,
          size: v.size,
          price: v.price,
          originalStock: v.stock,
        });
      }
    }
    return rows;
  }, [products]);

  const counts = useMemo(() => {
    let out = 0;
    let low = 0;
    let ok = 0;
    for (const r of allRows) {
      if (r.originalStock <= 0) out++;
      else if (r.originalStock <= 5) low++;
      else ok++;
    }
    return { total: allRows.length, out, low, ok };
  }, [allRows]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allRows.filter((r) => {
      if (filter === "out" && r.originalStock > 0) return false;
      if (filter === "low" && (r.originalStock <= 0 || r.originalStock > 5))
        return false;
      if (filter === "ok" && r.originalStock <= 5) return false;
      if (!q) return true;
      return `${r.productTitle} ${r.categoryName} ${r.colorName} ${r.size}`
        .toLowerCase()
        .includes(q);
    });
  }, [allRows, search, filter]);

  const dirtyEntries = Object.entries(draftStocks).filter(([vid, val]) => {
    const orig = allRows.find((r) => r.variantId === vid)?.originalStock;
    return orig !== undefined && orig !== val;
  });

  const handleSaveAll = async () => {
    if (dirtyEntries.length === 0) return;
    setSaving(true);
    try {
      const res = await fetch("/api/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_stock",
          updates: dirtyEntries.map(([variantId, stock]) => ({
            variantId,
            stock,
          })),
        }),
      });
      if (res.ok) {
        setDraftStocks({});
        await onRefresh();
        showToast("موجودی انبار با موفقیت به‌روزرسانی شد ✅");
      } else {
        const d = await res.json().catch(() => null);
        showToast(d?.error || "خطا در ذخیره موجودی");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* خلاصه سلامت انبار */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={`rounded-2xl p-4 text-right border transition-all cursor-pointer ${
            filter === "all"
              ? "bg-[#7A3550] text-white border-[#7A3550]"
              : "bg-[#FFF9F9] text-[#7A3550] border-[#FBDDE5]"
          }`}
        >
          <p className="text-xs opacity-80">کل مدل‌ها و سایزها</p>
          <p className="text-xl font-bold mt-1">
            {toPersianDigits(counts.total)}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setFilter("ok")}
          className={`rounded-2xl p-4 text-right border transition-all cursor-pointer ${
            filter === "ok"
              ? "bg-[#2E8B57] text-white border-[#2E8B57]"
              : "bg-[#E3F4E8]/70 text-[#2E8B57] border-[#2E8B57]/25"
          }`}
        >
          <p className="text-xs opacity-85">موجودی کافی (&gt; ۵)</p>
          <p className="text-xl font-bold mt-1">{toPersianDigits(counts.ok)}</p>
        </button>

        <button
          type="button"
          onClick={() => setFilter("low")}
          className={`rounded-2xl p-4 text-right border transition-all cursor-pointer ${
            filter === "low"
              ? "bg-amber-600 text-white border-amber-600"
              : "bg-amber-50 text-amber-800 border-amber-200"
          }`}
        >
          <p className="text-xs opacity-85">رو به اتمام (۱ تا ۵)</p>
          <p className="text-xl font-bold mt-1">
            {toPersianDigits(counts.low)}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setFilter("out")}
          className={`rounded-2xl p-4 text-right border transition-all cursor-pointer ${
            filter === "out"
              ? "bg-rose-600 text-white border-rose-600"
              : "bg-rose-50 text-rose-700 border-rose-200"
          }`}
        >
          <p className="text-xs opacity-85">ناموجود</p>
          <p className="text-xl font-bold mt-1">
            {toPersianDigits(counts.out)}
          </p>
        </button>
      </div>

      {/* جستجو و ذخیره تغییرات */}
      <div className="rounded-[24px] bg-[#FFF9F9] p-5 shadow-narmi border border-[#FBDDE5] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Boxes className="h-5 w-5 text-[#EF7FA3]" />
            <h2 className="text-sm font-bold text-[#7A3550]">
              ویرایش سریع موجودی انبار
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center rounded-xl bg-[#FFF1F3] px-3 py-1.5 border border-[#FBDDE5] w-full sm:w-64">
              <Search className="h-4 w-4 text-[#75646B] ml-2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="جستجوی محصول، رنگ یا سایز..."
                className="w-full bg-transparent text-xs focus:outline-none"
              />
            </div>

            {dirtyEntries.length > 0 && (
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveAll}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0FA978] hover:bg-[#0B8B62] px-4 py-2 text-xs font-bold text-white shadow-sm cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>
                  {saving
                    ? "در حال ذخیره..."
                    : `ذخیره ${toPersianDigits(dirtyEntries.length)} تغییر`}
                </span>
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="border-b border-[#FBDDE5] text-[#7A3550]">
              <tr>
                <th className="pb-3">محصول</th>
                <th className="pb-3">مدل / سایز</th>
                <th className="pb-3">قیمت</th>
                <th className="pb-3">وضعیت</th>
                <th className="pb-3">تنظیم موجودی</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#FBDDE5]">
              {filteredRows.map((row) => {
                const currentVal =
                  draftStocks[row.variantId] ?? row.originalStock;
                const isDirty = currentVal !== row.originalStock;
                return (
                  <tr
                    key={row.variantId}
                    className={isDirty ? "bg-[#E8FAF4]/60" : ""}
                  >
                    <td className="py-3">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={row.image}
                          alt={row.productTitle}
                          className="h-10 w-8 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-[#5A4A50] truncate max-w-[200px]">
                            {row.productTitle}
                          </p>
                          <p className="text-[10px] text-[#75646B]">
                            {row.categoryName}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 font-semibold text-[#7A3550]">
                      {row.colorName} ({row.size})
                    </td>
                    <td className="py-3">{formatPrice(row.price)}</td>
                    <td className="py-3">
                      {currentVal <= 0 ? (
                        <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                          ناموجود
                        </span>
                      ) : currentVal <= 5 ? (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                          رو به اتمام
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#E3F4E8] px-2.5 py-0.5 text-[11px] font-bold text-[#2E8B57]">
                          کافی
                        </span>
                      )}
                    </td>
                    <td className="py-3">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setDraftStocks((prev) => ({
                              ...prev,
                              [row.variantId]: Math.max(0, currentVal - 1),
                            }))
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFF1F3] border border-[#FBDDE5] text-[#7A3550] cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <input
                          type="number"
                          min={0}
                          value={currentVal}
                          onChange={(e) =>
                            setDraftStocks((prev) => ({
                              ...prev,
                              [row.variantId]: Math.max(
                                0,
                                Math.floor(Number(e.target.value) || 0)
                              ),
                            }))
                          }
                          className="w-16 rounded-lg bg-white px-2 py-1 text-center font-bold border border-[#FBDDE5]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setDraftStocks((prev) => ({
                              ...prev,
                              [row.variantId]: currentVal + 1,
                            }))
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFF1F3] border border-[#FBDDE5] text-[#7A3550] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
