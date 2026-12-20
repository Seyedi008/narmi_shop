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
  Lock,
  LogOut,
  Tag,
} from "lucide-react";
import {
  CATEGORIES,
  STORE_CONFIG,
  ProductItem,
  CategoryItem,
} from "@/data/mockData";
import { useCart } from "@/context/CartContext";
import { formatPrice, toPersianDigits } from "@/lib/utils";

interface ModelFormItem {
  name: string;
  image: string;
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  registered: { label: "ثبت شده", color: "bg-amber-100 text-amber-800" },
  preparing: { label: "در حال آماده‌سازی", color: "bg-blue-100 text-blue-800" },
  shipped: { label: "تحویل به پست", color: "bg-purple-100 text-purple-800" },
  delivered: { label: "تحویل شده", color: "bg-[#E3F4E8] text-[#2E8B57]" },
  cancelled: { label: "لغو شده", color: "bg-rose-100 text-rose-700" },
};

export default function AdminPage() {
  const { showToast } = useCart();

  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<
    "dashboard" | "products" | "orders" | "settings"
  >("dashboard");

  // مدیریت دسته‌بندی‌ها
  const [categories, setCategories] = useState<
    (CategoryItem & { _count?: { products: number } })[]
  >(CATEGORIES);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catImage, setCatImage] = useState("");
  const [isUploadingCatImg, setIsUploadingCatImg] = useState(false);

  // مدیریت محصولات
  const [productList, setProductList] = useState<ProductItem[]>([]);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState(CATEGORIES[0].slug);
  const [newPrice, setNewPrice] = useState("490000");
  const [newDiscount, setNewDiscount] = useState("0");
  const [newMaterial, setNewMaterial] = useState("۱۰۰٪ نخ پنبه لطیف");
  const [newWashCare, setNewWashCare] = useState(
    "شستشو با آب ۳۰ درجه، بدون سفیدکننده"
  );
  const [newShortDesc, setNewShortDesc] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newBadge, setNewBadge] = useState("جدید");

  // وضعیت موجودی
  const [inStock, setInStock] = useState(true);
  const [newStock, setNewStock] = useState("10");

  // سایزها و مدل‌های محصول (هر لباس یک عنوان و یک عکس)
  const [selectedSizes, setSelectedSizes] = useState<string[]>(["S", "M", "L"]);
  const [modelCount, setModelCount] = useState(1);
  const [models, setModels] = useState<ModelFormItem[]>([
    { name: "", image: "" },
  ]);
  const [uploadingModelIdx, setUploadingModelIdx] = useState<number | null>(null);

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

  // آپلود عکس دسته‌بندی
  const handleCategoryImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingCatImg(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (res.ok && data.url) {
        setCatImage(data.url);
        showToast("تصویر دسته‌بندی آپلود شد 📸");
      } else {
        showToast(data.error || "خطا در آپلود تصویر");
      }
    } catch {
      showToast("خطا در ارتباط با سرور");
    } finally {
      setIsUploadingCatImg(false);
    }
  };

  const resetCategoryForm = () => {
    setEditingCatId(null);
    setCatName("");
    setCatDesc("");
    setCatImage("");
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) {
      showToast("لطفاً نام دسته‌بندی را وارد کنید");
      return;
    }

    const isEditing = Boolean(editingCatId);
    try {
      const res = await fetch("/api/categories", {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(isEditing ? { id: editingCatId } : {}),
          name: catName.trim(),
          description: catDesc.trim(),
          image: catImage || "/images/logo.png",
        }),
      });

      if (res.ok) {
        resetCategoryForm();
        await loadAdminData();
        showToast(
          isEditing
            ? "دسته‌بندی با موفقیت ویرایش شد ✅"
            : "دسته‌بندی جدید اضافه شد 🌸"
        );
      } else {
        showToast("خطا در ذخیره دسته‌بندی");
      }
    } catch {
      showToast("خطا در ارتباط با سرور");
    }
  };

  const handleStartEditCategory = (cat: CategoryItem) => {
    setEditingCatId(cat.id);
    setCatName(cat.name);
    setCatDesc(cat.description || "");
    setCatImage(cat.image || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteCategory = async (
    id: string,
    name: string,
    prodCount: number
  ) => {
    const confirmed = window.confirm(
      `هشدار: با حذف دسته‌بندی «${name}»، تمام ${toPersianDigits(
        prodCount
      )} محصول داخل آن نیز به‌طور کامل حذف خواهند شد.\nآیا از حذف مطمئن هستید؟`
    );
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/categories?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        if (editingCatId === id) resetCategoryForm();
        await loadAdminData();
        showToast("دسته‌بندی و تمام محصولات آن حذف شدند");
      } else {
        showToast("خطا در حذف دسته‌بندی");
      }
    } catch {
      showToast("خطا در ارتباط با سرور");
    }
  };

  // تغییر تعداد مدل‌ها (لباس‌ها)
  const handleModelCountChange = (val: number) => {
    const count = Math.max(1, Math.min(20, val || 1));
    setModelCount(count);
    setModels((prev) => {
      if (count > prev.length) {
        const extra = Array.from({ length: count - prev.length }, () => ({
          name: "",
          image: "",
        }));
        return [...prev, ...extra];
      }
      return prev.slice(0, count);
    });
  };

  const handleModelNameChange = (idx: number, name: string) => {
    setModels((prev) =>
      prev.map((m, i) => (i === idx ? { ...m, name } : m))
    );
  };

  const handleModelImageUpload = async (
    idx: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingModelIdx(idx);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (res.ok && data.url) {
        setModels((prev) =>
          prev.map((m, i) => (i === idx ? { ...m, image: data.url } : m))
        );
        showToast(`تصویر مدل ${toPersianDigits(idx + 1)} آپلود شد 📸`);
      } else {
        showToast(data.error || "خطا در آپلود تصویر");
      }
    } catch {
      showToast("خطا در ارتباط با سرور");
    } finally {
      setUploadingModelIdx(null);
    }
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setNewTitle("");
    setNewPrice("490000");
    setNewDiscount("0");
    setNewMaterial("۱۰۰٪ نخ پنبه لطیف");
    setNewWashCare("شستشو با آب ۳۰ درجه، بدون سفیدکننده");
    setNewShortDesc("");
    setNewDescription("");
    setNewBadge("جدید");
    setInStock(true);
    setNewStock("10");
    setSelectedSizes(["S", "M", "L"]);
    setModelCount(1);
    setModels([{ name: "", image: "" }]);
  };

  const handleStartEditProduct = (prod: ProductItem) => {
    setEditingProductId(prod.id);
    setNewTitle(prod.title);
    setNewCategory(prod.categorySlug);

    const firstVar = prod.variants[0];
    const hasDiscount = Boolean(
      firstVar?.originalPrice && firstVar.originalPrice > firstVar.price
    );
    setNewPrice(
      String(hasDiscount ? firstVar.originalPrice : firstVar?.price || 490000)
    );
    setNewDiscount(
      String(
        hasDiscount
          ? (firstVar.originalPrice as number) - firstVar.price
          : 0
      )
    );

    setNewMaterial(prod.material);
    setNewWashCare(prod.washCare);
    setNewShortDesc(prod.shortDesc);
    setNewDescription(prod.description);
    setNewBadge(prod.badge || "");

    const totalStock = prod.variants.reduce((s, v) => s + v.stock, 0);
    setInStock(totalStock > 0);
    setNewStock(String(totalStock > 0 ? firstVar?.stock || 10 : 10));

    const uniqueSizes = Array.from(new Set(prod.variants.map((v) => v.size)));
    setSelectedSizes(uniqueSizes.length > 0 ? uniqueSizes : ["فری‌سایز"]);

    const uniqueModels = Array.from(
      new Map(prod.variants.map((v) => [v.colorName, v])).values()
    );
    const loadedModels = uniqueModels.map((m, idx) => ({
      name: m.colorName,
      image: prod.images[idx] || prod.images[0] || "",
    }));
    setModelCount(loadedModels.length || 1);
    setModels(loadedModels.length > 0 ? loadedModels : [{ name: "", image: "" }]);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleSize = (sz: string) => {
    setSelectedSizes((prev) =>
      prev.includes(sz) ? prev.filter((item) => item !== sz) : [...prev, sz]
    );
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      showToast("لطفاً نام محصول را وارد کنید");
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
          discountAmount: Number(newDiscount) || 0,
          shortDesc: newShortDesc,
          description: newDescription,
          material: newMaterial,
          washCare: newWashCare,
          badge: newBadge,
          models,
          sizes: selectedSizes,
          inStock,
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
        const err = await res.json().catch(() => null);
        showToast(err?.error || "خطا در ذخیره اطلاعات محصول");
      }
    } catch {
      showToast("خطا در ارتباط با سرور");
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm("آیا از حذف این محصول مطمئن هستید؟")) return;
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

  const previewBasePrice = Number(newPrice) || 0;
  const previewDiscount = Math.max(0, Number(newDiscount) || 0);
  const previewFinalPrice = Math.max(0, previewBasePrice - previewDiscount);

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
                مدیریت کامل دسته‌بندی‌ها، مدل‌های محصول، تخفیف و سفارش‌ها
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
              {/* بخش ۱: مدیریت کامل دسته‌بندی‌ها */}
              <div className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#7A3550] flex items-center gap-2">
                    <FolderPlus className="h-5 w-5 text-[#EF7FA3]" />
                    <span>
                      {editingCatId
                        ? "ویرایش دسته‌بندی"
                        : "مدیریت و افزودن دسته‌بندی جدید"}
                    </span>
                  </h2>
                  {editingCatId && (
                    <button
                      type="button"
                      onClick={resetCategoryForm}
                      className="text-xs font-bold text-rose-600 cursor-pointer"
                    >
                      انصراف از ویرایش
                    </button>
                  )}
                </div>

                <form
                  onSubmit={handleSaveCategory}
                  className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 items-center"
                >
                  <input
                    type="text"
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    placeholder="نام دسته‌بندی (مثلاً: جوراب و لگ)"
                    className="rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                  />
                  <input
                    type="text"
                    value={catDesc}
                    onChange={(e) => setCatDesc(e.target.value)}
                    placeholder="توضیح کوتاه (اختیاری)"
                    className="rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                  />

                  <label className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FBDDE5]/70 px-3 py-2.5 text-xs font-bold text-[#7A3550] hover:bg-[#FBDDE5] cursor-pointer">
                    <Upload className="h-4 w-4" />
                    <span>
                      {isUploadingCatImg
                        ? "در حال آپلود..."
                        : catImage
                        ? "عکس انتخاب شد ✅"
                        : "آپلود عکس دسته‌بندی"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCategoryImageUpload}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="submit"
                    className="rounded-xl bg-[#EF7FA3] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#D9648A] cursor-pointer"
                  >
                    {editingCatId ? "ذخیره تغییرات دسته‌بندی" : "+ ثبت دسته‌بندی"}
                  </button>
                </form>

                {/* لیست دسته‌بندی‌های فعلی با دکمه ویرایش و حذف */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2 border-t border-[#FBDDE5]">
                  {categories.map((c) => {
                    const pCount =
                      c._count?.products ??
                      productList.filter((p) => p.categorySlug === c.slug)
                        .length;
                    return (
                      <div
                        key={c.id}
                        className="flex items-center justify-between gap-2 rounded-2xl bg-[#FFF1F3] p-2.5 border border-[#FBDDE5]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={c.image || "/images/logo.png"}
                            alt={c.name}
                            className="h-10 w-10 shrink-0 rounded-xl object-cover border border-[#FBDDE5]"
                            onError={(e) => {
                              e.currentTarget.src = "/images/logo.png";
                            }}
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#7A3550] truncate">
                              {c.name}
                            </p>
                            <p className="text-[11px] text-[#75646B]">
                              {toPersianDigits(pCount)} محصول
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleStartEditCategory(c)}
                            className="rounded-lg bg-white p-1.5 text-blue-600 hover:bg-blue-50 cursor-pointer"
                            title="ویرایش دسته‌بندی"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleDeleteCategory(c.id, c.name, pCount)
                            }
                            className="rounded-lg bg-white p-1.5 text-rose-500 hover:bg-rose-50 cursor-pointer"
                            title="حذف دسته‌بندی و تمام محصولات آن"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* بخش ۲: فرم افزودن / ویرایش محصول با انواع لباس، موجودی و تخفیف */}
              <form
                onSubmit={handleSaveProduct}
                className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-5"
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
                        <span>افزودن محصول جدید</span>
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

                {/* نام محصول، دسته‌بندی و تعداد مدل‌های لباس */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#7A3550] mb-1">
                      نام اصلی محصول *
                    </label>
                    <input
                      type="text"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="مثلاً: ست راحتی نخی"
                      className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#7A3550] mb-1">
                      دسته‌بندی اصلی *
                    </label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.slug}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#7A3550] mb-1">
                      تعداد مدل / لباس در این محصول
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={modelCount}
                      onChange={(e) =>
                        handleModelCountChange(Number(e.target.value))
                      }
                      className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                    />
                  </div>
                </div>

                {/* لیست داینامیک مدل‌ها (عنوان + آپلود عکس اختصاصی برای هر مدل) */}
                <div className="rounded-2xl bg-[#FFF1F3]/70 p-4 border border-[#FBDDE5] space-y-3">
                  <p className="text-xs font-bold text-[#7A3550]">
                    مشخصات هر مدل / لباس ({toPersianDigits(modelCount)} مورد):
                  </p>
                  <div className="space-y-2.5">
                    {models.map((m, idx) => (
                      <div
                        key={idx}
                        className="flex flex-wrap items-center gap-3 rounded-xl bg-white p-2.5 border border-[#FBDDE5]"
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FBDDE5] text-xs font-bold text-[#7A3550]">
                          {toPersianDigits(idx + 1)}
                        </span>
                        <input
                          type="text"
                          value={m.name}
                          onChange={(e) =>
                            handleModelNameChange(idx, e.target.value)
                          }
                          placeholder={`عنوان لباس ${toPersianDigits(
                            idx + 1
                          )} (مثلاً: خرسی قهوه‌ای)`}
                          className="flex-1 min-w-[180px] rounded-lg bg-[#FFF1F3] px-3 py-2 text-xs border border-[#FBDDE5]"
                        />

                        {m.image && (
                          <img
                            src={m.image}
                            alt={`مدل ${idx + 1}`}
                            className="h-10 w-10 rounded-lg object-cover border border-[#FBDDE5]"
                          />
                        )}

                        <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#FBDDE5] px-3 py-2 text-xs font-bold text-[#7A3550] hover:bg-[#EF7FA3] hover:text-white cursor-pointer">
                          <Upload className="h-3.5 w-3.5" />
                          <span>
                            {uploadingModelIdx === idx
                              ? "در حال آپلود..."
                              : m.image
                              ? "تغییر عکس"
                              : "آپلود عکس"}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleModelImageUpload(idx, e)}
                            className="hidden"
                          />
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* قیمت، تخفیف و وضعیت موجودی */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="block text-[11px] font-bold text-[#7A3550] mb-1">
                      قیمت اصلی محصول (تومان)
                    </label>
                    <input
                      type="number"
                      value={newPrice}
                      onChange={(e) => setNewPrice(e.target.value)}
                      className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                    />
                  </div>
                  <div>
                    <label className="flex items-center gap-1 text-[11px] font-bold text-[#7A3550] mb-1">
                      <Tag className="h-3 w-3 text-[#EF7FA3]" />
                      مبلغ تخفیف (تومان)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={newDiscount}
                      onChange={(e) => setNewDiscount(e.target.value)}
                      placeholder="۰ (بدون تخفیف)"
                      className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#7A3550] mb-1">
                      وضعیت موجودی
                    </label>
                    <select
                      value={inStock ? "available" : "unavailable"}
                      onChange={(e) =>
                        setInStock(e.target.value === "available")
                      }
                      className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5] font-bold text-[#7A3550]"
                    >
                      <option value="available">موجود در انبار</option>
                      <option value="unavailable">ناموجود</option>
                    </select>
                  </div>

                  {inStock && (
                    <div>
                      <label className="block text-[11px] font-bold text-[#7A3550] mb-1">
                        تعداد موجودی هر سایز
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={newStock}
                        onChange={(e) => setNewStock(e.target.value)}
                        className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                      />
                    </div>
                  )}
                </div>

                {/* پیش‌نمایش زنده تخفیف */}
                {previewDiscount > 0 && (
                  <div className="inline-flex items-center gap-3 rounded-xl bg-[#E3F4E8] px-4 py-2 text-xs font-bold text-[#2E8B57]">
                    <span>پیش‌نمایش قیمت در سایت:</span>
                    <span className="line-through text-[#75646B]">
                      {formatPrice(previewBasePrice)}
                    </span>
                    <span className="text-[#7A3550]">
                      {formatPrice(previewFinalPrice)}
                    </span>
                    <span>({formatPrice(previewDiscount)} تخفیف)</span>
                  </div>
                )}

                {/* سایر مشخصات و توضیحات */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
                  <input
                    type="text"
                    value={newBadge}
                    onChange={(e) => setNewBadge(e.target.value)}
                    placeholder="برچسب (مثلاً: جدید)"
                    className="rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <textarea
                    rows={2}
                    value={newShortDesc}
                    onChange={(e) => setNewShortDesc(e.target.value)}
                    placeholder="توضیح کوتاه محصول (بالای دکمه خرید)..."
                    className="rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                  />
                  <textarea
                    rows={2}
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="توضیحات تکمیلی محصول (تب توضیحات)..."
                    className="rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                  />
                </div>

                {/* انتخاب سایزها */}
                <div className="flex flex-wrap items-center gap-2 text-xs pt-2 border-t border-[#FBDDE5]">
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

                <button
                  type="submit"
                  className="rounded-xl bg-[#EF7FA3] px-6 py-3 text-xs font-bold text-white hover:bg-[#D9648A] cursor-pointer"
                >
                  {editingProductId
                    ? "ذخیره تغییرات محصول ✅"
                    : "ثبت محصول در دیتابیس"}
                </button>
              </form>

              {/* جدول محصولات */}
              <div className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead className="border-b border-[#FBDDE5] text-[#7A3550]">
                    <tr>
                      <th className="pb-3">تصویر</th>
                      <th className="pb-3">عنوان محصول</th>
                      <th className="pb-3">دسته‌بندی</th>
                      <th className="pb-3">مدل‌ها</th>
                      <th className="pb-3">قیمت</th>
                      <th className="pb-3">وضعیت</th>
                      <th className="pb-3">عملیات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#FBDDE5]">
                    {productList.map((prod) => {
                      const totalStock = prod.variants.reduce(
                        (s, v) => s + v.stock,
                        0
                      );
                      const v0 = prod.variants[0];
                      const uniqueModelCount = new Set(
                        prod.variants.map((v) => v.colorName)
                      ).size;

                      return (
                        <tr key={prod.id}>
                          <td className="py-3">
                            <div className="h-12 w-10 overflow-hidden rounded-lg bg-[#FFF1F3]">
                              <img
                                src={prod.images[0] || "/images/logo.png"}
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
                            {toPersianDigits(uniqueModelCount)} مدل
                          </td>
                          <td className="py-3.5 font-semibold text-[#7A3550]">
                            {v0?.originalPrice && v0.originalPrice > v0.price && (
                              <span className="block text-[10px] text-[#75646B] line-through">
                                {formatPrice(v0.originalPrice)}
                              </span>
                            )}
                            {formatPrice(v0?.price || 0)}
                          </td>
                          <td className="py-3.5">
                            {totalStock > 0 ? (
                              <span className="rounded-full bg-[#E3F4E8] px-2.5 py-0.5 font-bold text-[#2E8B57]">
                                موجود ({toPersianDigits(totalStock)})
                              </span>
                            ) : (
                              <span className="rounded-full bg-rose-100 px-2.5 py-0.5 font-bold text-rose-700">
                                ناموجود
                              </span>
                            )}
                          </td>
                          <td className="py-3.5">
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => handleStartEditProduct(prod)}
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
                          • {it.variant?.product?.title} (مدل:{" "}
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