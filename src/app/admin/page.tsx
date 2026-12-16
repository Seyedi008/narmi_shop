"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Settings,
  Plus,
  Save,
  ExternalLink,
  Truck,
  Upload,
  Trash2,
  FolderPlus,
  Pencil,
  X,
  Lock,
  LogOut,
} from "lucide-react";
import {
  CATEGORIES,
  STORE_CONFIG,
  ProductItem,
  CategoryItem,
} from "@/data/mockData";
import { useCart } from "@/context/CartContext";
import { formatPrice, toPersianDigits } from "@/lib/utils";

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  registered: { label: "ثبت شده", color: "bg-amber-100 text-amber-800" },
  preparing: { label: "در حال آماده‌سازی", color: "bg-blue-100 text-blue-800" },
  shipped: { label: "تحویل به پست", color: "bg-purple-100 text-purple-800" },
  delivered: { label: "تحویل شده", color: "bg-[#E3F4E8] text-[#2E8B57]" },
  cancelled: { label: "لغو شده", color: "bg-rose-100 text-rose-700" },
};

export default function AdminPage() {
  const { showToast } = useCart();

  // وضعیت احراز هویت ادمین
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<
    "dashboard" | "products" | "orders" | "settings"
  >("dashboard");

  const [categories, setCategories] = useState<CategoryItem[]>(CATEGORIES);
  const [newCatName, setNewCatName] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");

  const [productList, setProductList] = useState<ProductItem[]>([]);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState(CATEGORIES[0].slug);
  const [newPrice, setNewPrice] = useState("490000");
  const [newMaterial, setNewMaterial] = useState("۱۰۰٪ نخ پنبه لطیف");
  const [newWashCare, setNewWashCare] = useState(
    "شستشو با آب ۳۰ درجه، بدون سفیدکننده"
  );
  const [newShortDesc, setNewShortDesc] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newBadge, setNewBadge] = useState("جدید");
  const [newStock, setNewStock] = useState("10");
  const [selectedSizes, setSelectedSizes] = useState<string[]>(["S", "M", "L"]);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const [orders, setOrders] = useState<any[]>([]);

  const [freeShipping, setFreeShipping] = useState(
    STORE_CONFIG.freeShippingThreshold
  );
  const [shippingFee, setShippingFee] = useState(STORE_CONFIG.shippingCost);
  const [firstDiscount, setFirstDiscount] = useState(
    STORE_CONFIG.firstOrderDiscountPct
  );
  const [returnHours, setReturnHours] = useState(
    STORE_CONFIG.returnWindowHours
  );

  // بررسی نشست فعال مدیر
  useEffect(() => {
    fetch("/api/admin-auth")
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated) {
          setIsAuthenticated(true);
          loadAdminData();
        }
      })
      .catch(() => {})
      .finally(() => setIsCheckingAuth(false));
  }, []);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    try {
      const res = await fetch("/api/admin-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = await res.json();
      if (res.ok) {
        setIsAuthenticated(true);
        setPasswordInput("");
        loadAdminData();
        showToast("خوش آمدید مدیر عزیز 💕");
      } else {
        showToast(data.error || "رمز عبور اشتباه است");
      }
    } catch {
      showToast("خطا در ارتباط با سرور");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleAdminLogout = async () => {
    await fetch("/api/admin-auth", { method: "DELETE" });
    setIsAuthenticated(false);
    showToast("از پنل مدیریت خارج شدید");
  };

  const loadAdminData = async () => {
    try {
      const [prodRes, catRes, ordRes, setRes] = await Promise.all([
        fetch("/api/products"),
        fetch("/api/categories"),
        fetch("/api/orders"),
        fetch("/api/settings"),
      ]);

      if (prodRes.ok) setProductList(await prodRes.json());
      if (catRes.ok) {
        const cats = await catRes.json();
        if (Array.isArray(cats) && cats.length > 0) {
          setCategories(cats);
          if (!editingProductId) setNewCategory(cats[0].slug);
        }
      }
      if (ordRes.ok) setOrders(await ordRes.json());
      if (setRes.ok) {
        const st = await setRes.json();
        if (st) {
          setFreeShipping(st.freeShippingThreshold);
          setShippingFee(st.shippingCost);
          setFirstDiscount(st.firstOrderDiscountPct);
          setReturnHours(st.returnWindowHours);
        }
      }
    } catch {
      showToast("خطا در بارگذاری اطلاعات از دیتابیس");
    }
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setNewTitle("");
    setNewPrice("490000");
    setNewMaterial("۱۰۰٪ نخ پنبه لطیف");
    setNewWashCare("شستشو با آب ۳۰ درجه، بدون سفیدکننده");
    setNewShortDesc("");
    setNewDescription("");
    setNewBadge("جدید");
    setNewStock("10");
    setSelectedSizes(["S", "M", "L"]);
    setUploadedImages([]);
  };

  const handleStartEdit = (prod: ProductItem) => {
    setEditingProductId(prod.id);
    setNewTitle(prod.title);
    setNewCategory(prod.categorySlug);
    setNewPrice(String(prod.variants[0]?.price || 490000));
    setNewMaterial(prod.material);
    setNewWashCare(prod.washCare);
    setNewShortDesc(prod.shortDesc);
    setNewDescription(prod.description);
    setNewBadge(prod.badge || "");
    setNewStock(String(prod.variants[0]?.stock || 10));
    setSelectedSizes(prod.variants.map((v) => v.size));
    setUploadedImages(prod.images || []);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) {
      showToast("لطفاً نام دسته‌بندی را وارد کنید");
      return;
    }

    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newCatName.trim(),
          description: newCatDesc.trim(),
        }),
      });

      if (res.ok) {
        setNewCatName("");
        setNewCatDesc("");
        await loadAdminData();
        showToast("دسته‌بندی جدید با موفقیت اضافه شد 🌸");
      } else {
        showToast("خطا در ثبت دسته‌بندی");
      }
    } catch {
      showToast("خطا در ارتباط با سرور");
    }
  };

  const handleMultiFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    try {
      const newUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const formData = new FormData();
        formData.append("file", files[i]);

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (res.ok && data.url) {
          newUrls.push(data.url);
        }
      }

      if (newUrls.length > 0) {
        setUploadedImages((prev) => [...prev, ...newUrls]);
        showToast(
          `${toPersianDigits(newUrls.length)} تصویر با موفقیت آپلود شد 📸`
        );
      }
    } catch {
      showToast("خطا در ارتباط با سرور هنگام آپلود");
    } finally {
      setIsUploading(false);
    }
  };

  const removeUploadedImage = (idxToRemove: number) => {
    setUploadedImages((prev) => prev.filter((_, idx) => idx !== idxToRemove));
  };

  const toggleSize = (sz: string) => {
    setSelectedSizes((prev) =>
      prev.includes(sz) ? prev.filter((item) => item !== sz) : [...prev, sz]
    );
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      showToast("لطفاً عنوان محصول را وارد کنید");
      return;
    }

    const isEditing = Boolean(editingProductId);
    try {
      const res = await fetch("/api/products", {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(isEditing ? { id: editingProductId } : {}),
          title: newTitle.trim(),
          categorySlug: newCategory,
          price: Number(newPrice),
          shortDesc: newShortDesc,
          description: newDescription,
          material: newMaterial,
          washCare: newWashCare,
          badge: newBadge,
          images: uploadedImages,
          sizes: selectedSizes,
          stock: Number(newStock),
        }),
      });

      if (res.ok) {
        resetProductForm();
        await loadAdminData();
        showToast(
          isEditing
            ? "تغییرات محصول با موفقیت ذخیره شد ✅"
            : "محصول جدید در دیتابیس ثبت شد ✨"
        );
      } else {
        showToast("خطا در ذخیره اطلاعات محصول");
      }
    } catch {
      showToast("خطا در ارتباط با سرور");
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      const res = await fetch(`/api/products?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        if (editingProductId === id) resetProductForm();
        await loadAdminData();
        showToast("محصول با موفقیت حذف شد");
      } else {
        showToast("خطا در حذف محصول");
      }
    } catch {
      showToast("خطا در ارتباط با سرور");
    }
  };

  const handleUpdateOrder = async (
    orderId: string,
    field: "status" | "trackingCode",
    value: string
  ) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, [field]: value } : o))
    );

    try {
      const res = await fetch("/api/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: orderId, [field]: value }),
      });

      if (res.ok) {
        showToast("تغییرات سفارش در دیتابیس ذخیره شد ✅");
      }
    } catch {
      showToast("خطا در ذخیره تغییرات");
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          freeShippingThreshold: Number(freeShipping),
          shippingCost: Number(shippingFee),
          firstOrderDiscountPct: Number(firstDiscount),
          returnWindowHours: Number(returnHours),
        }),
      });

      if (res.ok) {
        showToast("تنظیمات فروشگاه در دیتابیس ذخیره شد 💕");
      }
    } catch {
      showToast("خطا در ذخیره تنظیمات");
    }
  };

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFF1F3] text-sm text-[#75646B]">
        در حال بررسی دسترسی مدیریت...
      </div>
    );
  }

  // صفحه قفل ورود به پنل ادمین
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#FFF1F3] to-[#FBE3E8] p-4">
        <form
          onSubmit={handleAdminLogin}
          className="w-full max-w-sm rounded-[24px] bg-[#FFF9F9] p-8 shadow-narmi border border-[#FBDDE5] space-y-5 text-center"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FBDDE5] text-[#7A3550]">
            <Lock className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#7A3550]">
              ورود به پنل مدیریت نرمی‌شاپ
            </h1>
            <p className="mt-1 text-xs text-[#75646B]">
              لطفاً رمز عبور مدیر فروشگاه را وارد کنید
            </p>
          </div>
          <input
            type="password"
            dir="ltr"
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
            placeholder="••••••••••••"
            className="w-full rounded-xl bg-[#FFF1F3] px-4 py-3 text-center text-sm border border-[#FBDDE5] focus:border-[#EF7FA3] focus:outline-none"
          />
          <button
            type="submit"
            disabled={isLoggingIn}
            className="w-full rounded-xl bg-[#EF7FA3] py-3.5 text-sm font-bold text-white shadow-narmi hover:bg-[#D9648A] cursor-pointer"
          >
            {isLoggingIn ? "در حال بررسی..." : "ورود به پنل مدیریت"}
          </button>
          <Link
            href="/"
            className="block text-xs text-[#75646B] hover:text-[#7A3550]"
          >
            بازگشت به صفحه اصلی فروشگاه
          </Link>
        </form>
      </div>
    );
  }

  const totalSales = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="min-h-screen bg-[#FFF1F3] text-[#5A4A50]">
      <header className="sticky top-0 z-30 border-b border-[#FBDDE5] bg-[#FFF9F9] px-6 py-4 shadow-narmi">
        <div className="mx-auto flex w-[96%] max-w-[1440px] items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo.png"
              alt="لوگو"
              className="h-10 w-10 rounded-2xl object-cover"
            />
            <div>
              <h1 className="text-lg font-bold text-[#7A3550]">
                پنل مدیریت نرمی‌شاپ
              </h1>
              <p className="text-xs text-[#75646B]">
                مدیریت دسته‌بندی‌ها، محصولات، موجودی انبار و سفارش‌ها
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl bg-[#FBDDE5] px-4 py-2.5 text-xs font-bold text-[#7A3550] hover:bg-[#EF7FA3] hover:text-white transition-colors"
            >
              <span>مشاهده فروشگاه</span>
              <ExternalLink className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={handleAdminLogout}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-100 px-3.5 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-200 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>خروج</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto w-[96%] max-w-[1440px] py-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav className="rounded-[24px] bg-[#FFF9F9] p-4 shadow-narmi border border-[#FBDDE5] space-y-1.5 text-sm font-bold">
            <button
              type="button"
              onClick={() => setActiveTab("dashboard")}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 cursor-pointer ${
                activeTab === "dashboard"
                  ? "bg-[#EF7FA3] text-white"
                  : "text-[#5A4A50] hover:bg-[#FFF1F3]"
              }`}
            >
              <LayoutDashboard className="h-5 w-5" />
              <span>داشبورد و گزارش فروش</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("products")}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 cursor-pointer ${
                activeTab === "products"
                  ? "bg-[#EF7FA3] text-white"
                  : "text-[#5A4A50] hover:bg-[#FFF1F3]"
              }`}
            >
              <Package className="h-5 w-5" />
              <span>
                محصولات و دسته‌بندی‌ها ({toPersianDigits(productList.length)})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("orders")}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 cursor-pointer ${
                activeTab === "orders"
                  ? "bg-[#EF7FA3] text-white"
                  : "text-[#5A4A50] hover:bg-[#FFF1F3]"
              }`}
            >
              <ShoppingBag className="h-5 w-5" />
              <span>سفارش‌های مشتریان ({toPersianDigits(orders.length)})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("settings")}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 cursor-pointer ${
                activeTab === "settings"
                  ? "bg-[#EF7FA3] text-white"
                  : "text-[#5A4A50] hover:bg-[#FFF1F3]"
              }`}
            >
              <Settings className="h-5 w-5" />
              <span>تنظیمات ارسال و تخفیف</span>
            </button>
          </nav>
        </aside>

        <main className="lg:col-span-9 space-y-6">
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-[20px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5]">
                  <p className="text-xs text-[#75646B]">فروش کل ثبت‌شده</p>
                  <p className="mt-2 text-2xl font-bold text-[#7A3550]">
                    {formatPrice(totalSales)}
                  </p>
                </div>
                <div className="rounded-[20px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5]">
                  <p className="text-xs text-[#75646B]">تعداد کل سفارش‌ها</p>
                  <p className="mt-2 text-2xl font-bold text-[#7A3550]">
                    {toPersianDigits(orders.length)} سفارش
                  </p>
                </div>
                <div className="rounded-[20px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5]">
                  <p className="text-xs text-[#75646B]">تنوع محصولات فعال</p>
                  <p className="mt-2 text-2xl font-bold text-[#7A3550]">
                    {toPersianDigits(productList.length)} محصول
                  </p>
                </div>
              </div>

              <div className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5]">
                <h2 className="text-base font-bold text-[#7A3550] mb-4">
                  آخرین سفارش‌های دیتابیس
                </h2>
                {orders.length === 0 ? (
                  <p className="text-xs text-[#75646B]">
                    هنوز سفارشی ثبت نشده است.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {orders.slice(0, 5).map((ord) => (
                      <div
                        key={ord.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FFF1F3] p-4 text-xs"
                      >
                        <div>
                          <span className="font-bold text-[#7A3550]">
                            {ord.orderNumber}
                          </span>{" "}
                          — {ord.customerName} ({toPersianDigits(ord.phone)})
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-bold">
                            {formatPrice(ord.total)}
                          </span>
                          <span
                            className={`rounded-full px-3 py-1 font-bold ${
                              STATUS_LABELS[ord.status]?.color || ""
                            }`}
                          >
                            {STATUS_LABELS[ord.status]?.label || ord.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "products" && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddCategory}
                className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-4"
              >
                <h2 className="text-base font-bold text-[#7A3550] flex items-center gap-2">
                  <FolderPlus className="h-5 w-5 text-[#EF7FA3]" />
                  <span>افزودن دسته‌بندی جدید</span>
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <input
                    type="text"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="نام دسته‌بندی (مثلاً: جوراب و لگ)"
                    className="rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                  />
                  <input
                    type="text"
                    value={newCatDesc}
                    onChange={(e) => setNewCatDesc(e.target.value)}
                    placeholder="توضیح کوتاه دسته‌بندی (اختیاری)"
                    className="rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-[#FBDDE5] px-5 py-2.5 text-xs font-bold text-[#7A3550] hover:bg-[#EF7FA3] hover:text-white transition-colors cursor-pointer"
                  >
                    + ثبت دسته‌بندی جدید
                  </button>
                </div>
              </form>

              <form
                onSubmit={handleSaveProduct}
                className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#7A3550] flex items-center gap-2">
                    {editingProductId ? (
                      <>
                        <Pencil className="h-5 w-5 text-[#EF7FA3]" />
                        <span>در حال ویرایش محصول</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-5 w-5 text-[#EF7FA3]" />
                        <span>افزودن محصول جدید همراه با چند تصویر و توضیحات</span>
                      </>
                    )}
                  </h2>

                  {editingProductId && (
                    <button
                      type="button"
                      onClick={resetProductForm}
                      className="text-xs font-bold text-rose-600 hover:underline cursor-pointer"
                    >
                      انصراف از ویرایش
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="نام محصول (مثلاً: ست خواب نخی)"
                    className="rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                  />
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    placeholder="قیمت به تومان"
                    className="rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                  />
                  <input
                    type="text"
                    value={newMaterial}
                    onChange={(e) => setNewMaterial(e.target.value)}
                    placeholder="جنس پارچه"
                    className="rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                  />
                  <input
                    type="text"
                    value={newWashCare}
                    onChange={(e) => setNewWashCare(e.target.value)}
                    placeholder="نحوه شستشو"
                    className="rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={newBadge}
                      onChange={(e) => setNewBadge(e.target.value)}
                      placeholder="برچسب (جدید)"
                      className="rounded-xl bg-[#FFF1F3] px-3 py-2.5 text-xs border border-[#FBDDE5]"
                    />
                    <input
                      type="number"
                      value={newStock}
                      onChange={(e) => setNewStock(e.target.value)}
                      placeholder="موجودی"
                      className="rounded-xl bg-[#FFF1F3] px-3 py-2.5 text-xs border border-[#FBDDE5]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <textarea
                    rows={2}
                    value={newShortDesc}
                    onChange={(e) => setNewShortDesc(e.target.value)}
                    placeholder="توضیح کوتاه محصول (نمایش در بالای دکمه خرید)..."
                    className="rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                  />
                  <textarea
                    rows={2}
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="توضیحات تکمیلی محصول (نمایش در تب توضیحات محصول)..."
                    className="rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#FBDDE5]">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold text-[#7A3550]">سایزهای فعال:</span>
                    {["S", "M", "L", "XL", "فری‌سایز"].map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => toggleSize(sz)}
                        className={`rounded-full px-3 py-1 font-bold cursor-pointer ${
                          selectedSizes.includes(sz)
                            ? "bg-[#EF7FA3] text-white"
                            : "bg-[#FFF1F3] text-[#7A3550] border border-[#FBDDE5]"
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>

                  <label className="inline-flex items-center gap-2 rounded-xl bg-[#FBDDE5] px-4 py-2 text-xs font-bold text-[#7A3550] hover:bg-[#EF7FA3] hover:text-white cursor-pointer">
                    <Upload className="h-4 w-4" />
                    <span>
                      {isUploading
                        ? "در حال آپلود تصاویر..."
                        : "آپلود عکس‌های محصول (چندتایی)"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleMultiFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {uploadedImages.length > 0 && (
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    {uploadedImages.map((imgUrl, idx) => (
                      <div
                        key={idx}
                        className="relative h-20 w-16 overflow-hidden rounded-xl border border-[#FBDDE5] bg-[#FFF1F3]"
                      >
                        <img
                          src={imgUrl}
                          alt={`تصویر ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeUploadedImage(idx)}
                          className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-white cursor-pointer"
                          title="حذف این عکس"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="submit"
                  className="rounded-xl bg-[#EF7FA3] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#D9648A] cursor-pointer"
                >
                  {editingProductId
                    ? "ذخیره تغییرات محصول ✅"
                    : "ثبت محصول در دیتابیس"}
                </button>
              </form>

              <div className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead className="border-b border-[#FBDDE5] text-[#7A3550]">
                    <tr>
                      <th className="pb-3">تصویر</th>
                      <th className="pb-3">عنوان محصول</th>
                      <th className="pb-3">دسته‌بندی</th>
                      <th className="pb-3">تعداد عکس</th>
                      <th className="pb-3">قیمت پایه</th>
                      <th className="pb-3">موجودی کل</th>
                      <th className="pb-3">عملیات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#FBDDE5]">
                    {productList.map((prod) => {
                      const totalStock = prod.variants.reduce(
                        (s, v) => s + v.stock,
                        0
                      );
                      return (
                        <tr key={prod.id}>
                          <td className="py-3">
                            <div className="h-12 w-10 overflow-hidden rounded-lg bg-[#FFF1F3]">
                              <img
                                src={prod.images[0]}
                                alt={prod.title}
                                className="h-full w-full object-cover"
                                onError={(e) =>
                                  (e.currentTarget.src = "/images/logo.png")
                                }
                              />
                            </div>
                          </td>
                          <td className="py-3.5 font-bold text-[#5A4A50]">
                            {prod.title}
                          </td>
                          <td className="py-3.5">{prod.categoryName}</td>
                          <td className="py-3.5">
                            {toPersianDigits(prod.images.length)} عکس
                          </td>
                          <td className="py-3.5 font-semibold text-[#7A3550]">
                            {formatPrice(prod.variants[0]?.price || 0)}
                          </td>
                          <td className="py-3.5">
                            <span className="rounded-full bg-[#E3F4E8] px-2.5 py-0.5 font-bold text-[#2E8B57]">
                              {toPersianDigits(totalStock)} عدد
                            </span>
                          </td>
                          <td className="py-3.5">
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => handleStartEdit(prod)}
                                className="text-blue-600 hover:text-blue-800 cursor-pointer"
                                title="ویرایش محصول"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(prod.id)}
                                className="text-rose-500 hover:text-rose-700 cursor-pointer"
                                title="حذف محصول"
                              >
                                <Trash2 className="h-4 w-4" />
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
          )}

          {activeTab === "orders" && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="rounded-[24px] bg-[#FFF9F9] p-8 text-center text-sm text-[#75646B] border border-[#FBDDE5]">
                  هنوز سفارشی در دیتابیس ثبت نشده است.
                </div>
              ) : (
                orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#FBDDE5] pb-4">
                      <div>
                        <h3 className="text-base font-bold text-[#7A3550]">
                          سفارش {order.orderNumber} — {order.customerName}
                        </h3>
                        <p className="text-xs text-[#75646B] mt-0.5">
                          موبایل: {toPersianDigits(order.phone)} | شهر:{" "}
                          {order.province}، {order.city} | مبلغ:{" "}
                          <strong>{formatPrice(order.total)}</strong>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleUpdateOrder(order.id, "status", e.target.value)
                          }
                          className="rounded-xl bg-[#FFF1F3] px-3 py-2 text-xs font-bold text-[#7A3550] border border-[#FBDDE5]"
                        >
                          <option value="registered">ثبت شده</option>
                          <option value="preparing">در حال آماده‌سازی</option>
                          <option value="shipped">تحویل به پست</option>
                          <option value="delivered">تحویل شده</option>
                          <option value="cancelled">لغو شده</option>
                        </select>

                        <div className="flex items-center gap-1.5 rounded-xl bg-[#FFF1F3] px-3 py-1.5 border border-[#FBDDE5]">
                          <Truck className="h-4 w-4 text-[#EF7FA3]" />
                          <input
                            type="text"
                            defaultValue={order.trackingCode || ""}
                            onBlur={(e) =>
                              handleUpdateOrder(
                                order.id,
                                "trackingCode",
                                e.target.value
                              )
                            }
                            placeholder="کد رهگیری پستی..."
                            className="w-32 bg-transparent text-xs focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      {order.items?.map((it: any) => (
                        <p key={it.id} className="text-[#5A4A50]">
                          • {it.variant?.product?.title} (رنگ:{" "}
                          {it.variant?.colorName} | سایز: {it.variant?.size}) —{" "}
                          {toPersianDigits(it.quantity)} عدد
                        </p>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === "settings" && (
            <form
              onSubmit={handleSaveSettings}
              className="rounded-[24px] bg-[#FFF9F9] p-6 sm:p-8 shadow-narmi border border-[#FBDDE5] space-y-5 max-w-2xl"
            >
              <h2 className="text-lg font-bold text-[#7A3550]">
                تنظیمات تجاری فروشگاه (ذخیره در دیتابیس)
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-[#7A3550] mb-1.5">
                    آستانه ارسال رایگان (تومان)
                  </label>
                  <input
                    type="number"
                    value={freeShipping}
                    onChange={(e) => setFreeShipping(Number(e.target.value))}
                    className="w-full rounded-xl bg-[#FFF1F3] px-4 py-3 text-sm border border-[#FBDDE5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#7A3550] mb-1.5">
                    هزینه ارسال ثابت (تومان)
                  </label>
                  <input
                    type="number"
                    value={shippingFee}
                    onChange={(e) => setShippingFee(Number(e.target.value))}
                    className="w-full rounded-xl bg-[#FFF1F3] px-4 py-3 text-sm border border-[#FBDDE5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#7A3550] mb-1.5">
                    درصد تخفیف خرید اول (کد NARMI10)
                  </label>
                  <input
                    type="number"
                    value={firstDiscount}
                    onChange={(e) => setFirstDiscount(Number(e.target.value))}
                    className="w-full rounded-xl bg-[#FFF1F3] px-4 py-3 text-sm border border-[#FBDDE5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#7A3550] mb-1.5">
                    مهلت ضمانت تعویض سایز (ساعت)
                  </label>
                  <input
                    type="number"
                    value={returnHours}
                    onChange={(e) => setReturnHours(Number(e.target.value))}
                    className="w-full rounded-xl bg-[#FFF1F3] px-4 py-3 text-sm border border-[#FBDDE5]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-[#EF7FA3] px-6 py-3 text-sm font-bold text-white shadow-narmi hover:bg-[#D9648A] cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>ذخیره تنظیمات در دیتابیس</span>
              </button>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}