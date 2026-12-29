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
  Upload,
  Trash2,
  FolderPlus,
  Pencil,
  Lock,
  LogOut,
  Tag,
  MessageSquare,
  Eye,
  EyeOff,
  Star,
  HelpCircle,
  Bug,
  Users,
  Percent,
  Printer,
  ImagePlus,
  Search,
  CheckCircle2,
  X,
  LayoutTemplate,
  Boxes,
  BookOpen,
  Copy,
} from "lucide-react";
import HomeBuilderPanel from "@/components/admin/HomeBuilderPanel";
import AdminDashboard from "@/components/admin/AdminDashboard";
import AdminOrdersPanel from "@/components/admin/AdminOrdersPanel";
import AdminInventoryPanel from "@/components/admin/AdminInventoryPanel";
import AdminBlogPanel from "@/components/admin/AdminBlogPanel";
import {
  STORE_CONFIG,
  ProductItem,
  CategoryItem,
} from "@/data/mockData";
import { useCart } from "@/context/CartContext";
import { formatPersianDate, formatPrice, toPersianDigits } from "@/lib/utils";

interface ModelFormItem {
  name: string;
  image: string;
  price: string;
  discountType: "amount" | "percent";
  discountValue: string;
  inStock: boolean;
  stock: string;
}

const createDefaultModel = (): ModelFormItem => ({
  name: "",
  image: "",
  price: "490000",
  discountType: "amount",
  discountValue: "0",
  inStock: true,
  stock: "10",
});

const TICKET_TYPE_LABELS: Record<string, { label: string; color: string }> = {
  contact: { label: "پشتیبانی / تماس", color: "bg-blue-100 text-blue-800" },
  bug: { label: "گزارش خطا", color: "bg-rose-100 text-rose-700" },
  rating: { label: "امتیاز به فروشگاه", color: "bg-amber-100 text-amber-800" },
};

export default function AdminPage() {
  const { showToast } = useCart();

  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<
    | "dashboard"
    | "orders"
    | "inventory"
    | "products"
    | "home"
    | "blog"
    | "coupons"
    | "reviews"
    | "users"
    | "support"
    | "settings"
  >("dashboard");
  const [productSubTab, setProductSubTab] = useState<
    "list" | "form" | "categories"
  >("list");
  const [supportSubTab, setSupportSubTab] = useState<"tickets" | "faqs">(
    "tickets"
  );
  const [openManualSaleOnOrders, setOpenManualSaleOnOrders] = useState(false);

  // دسته‌بندی‌ها
  const [categories, setCategories] = useState<
    (CategoryItem & { _count?: { products: number } })[]
  >([]);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catMetaTitle, setCatMetaTitle] = useState("");
  const [catMetaDescription, setCatMetaDescription] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catImage, setCatImage] = useState("");
  const [isUploadingCatImg, setIsUploadingCatImg] = useState(false);

  // محصولات
  const [productList, setProductList] = useState<ProductItem[]>([]);
  const [productSearch, setProductSearch] = useState("");
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newMetaTitle, setNewMetaTitle] = useState("");
  const [newMetaDescription, setNewMetaDescription] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newMaterial, setNewMaterial] = useState("");
  const [newWashCare, setNewWashCare] = useState("");
  const [newBadge, setNewBadge] = useState("");
  const [selectedSizes, setSelectedSizes] = useState<string[]>(["S", "M", "L"]);
  const [modelCount, setModelCount] = useState(1);
  const [models, setModels] = useState<ModelFormItem[]>([
    createDefaultModel(),
  ]);
  const [extraImages, setExtraImages] = useState<string[]>([]);
  const [isUploadingExtraImg, setIsUploadingExtraImg] = useState(false);
  const [uploadingModelIdx, setUploadingModelIdx] = useState<number | null>(
    null
  );

  // کدهای تخفیف
  const [coupons, setCoupons] = useState<any[]>([]);
  const [couponCode, setCouponCode] = useState("");
  const [couponType, setCouponType] = useState<"percent" | "amount">("percent");
  const [couponValue, setCouponValue] = useState("10");
  const [couponMinOrder, setCouponMinOrder] = useState("0");
  const [couponMaxUses, setCouponMaxUses] = useState("");
  const [couponFirstOnly, setCouponFirstOnly] = useState(false);
  const [couponExpiresAt, setCouponExpiresAt] = useState("");

  // نظرات و پرسش‌وپاسخ محصول
  const [reviews, setReviews] = useState<any[]>([]);
  const [reviewFilter, setReviewFilter] = useState<"all" | "pending" | "approved">("all");
  const [questions, setQuestions] = useState<any[]>([]);
  const [editingRevId, setEditingRevId] = useState<string | null>(null);
  const [editRevText, setEditRevText] = useState("");
  const [editRevReply, setEditRevReply] = useState("");

  // کاربران
  const [users, setUsers] = useState<any[]>([]);
  const [userSearch, setUserSearch] = useState("");

  // پیام‌های پشتیبانی، گزارش خطا و امتیازها
  const [tickets, setTickets] = useState<any[]>([]);

  // پرسش‌های متداول (FAQ)
  const [faqs, setFaqs] = useState<any[]>([]);
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [faqQuestion, setFaqQuestion] = useState("");
  const [faqAnswer, setFaqAnswer] = useState("");
  const [faqOrder, setFaqOrder] = useState("0");

  // سفارش‌ها و تنظیمات
  const [orders, setOrders] = useState<any[]>([]);
  const [printingOrder, setPrintingOrder] = useState<any | null>(null);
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
  const [heroBadge, setHeroBadge] = useState("کلکسیون جدید نرمی‌شاپ");
  const [heroTitle, setHeroTitle] = useState("نرمی و راحتی واقعی در خانه");
  const [heroSubtitle, setHeroSubtitle] = useState(
    "لباس‌های راحتی و خواب دخترانه و زنانه با پارچه‌های پنبه‌ای لطیف، طراحی آزاد و رنگ‌های آرامش‌بخش برای روزهای زیبای شما در خانه."
  );
  const [heroImage, setHeroImage] = useState("/images/hero.jpg");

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
      const [
        prodRes,
        catRes,
        ordRes,
        setRes,
        revRes,
        qRes,
        ticketRes,
        faqRes,
        couponRes,
        userRes,
      ] = await Promise.all([
        fetch("/api/products"),
        fetch("/api/categories"),
        fetch("/api/orders"),
        fetch("/api/settings"),
        fetch("/api/reviews?admin=1"),
        fetch("/api/questions?admin=1"),
        fetch("/api/support"),
        fetch("/api/faqs"),
        fetch("/api/coupons"),
        fetch("/api/admin/users"),
      ]);

      if (prodRes.ok) setProductList(await prodRes.json());
      if (catRes.ok) {
        const cats = await catRes.json();
        if (Array.isArray(cats)) {
          setCategories(cats);
          if (!editingProductId) {
            setNewCategory(cats[0]?.slug || "");
          }
        }
      }
      if (ordRes.ok) setOrders(await ordRes.json());
      if (revRes.ok) setReviews(await revRes.json());
      if (qRes.ok) setQuestions(await qRes.json());
      if (ticketRes.ok) setTickets(await ticketRes.json());
      if (faqRes.ok) setFaqs(await faqRes.json());
      if (couponRes.ok) setCoupons(await couponRes.json());
      if (userRes.ok) setUsers(await userRes.json());
      if (setRes.ok) {
        const st = await setRes.json();
        if (st) {
          setFreeShipping(st.freeShippingThreshold);
          setShippingFee(st.shippingCost);
          setFirstDiscount(st.firstOrderDiscountPct);
          setReturnHours(st.returnWindowHours);
          if (st.heroBadge) setHeroBadge(st.heroBadge);
          if (st.heroTitle) setHeroTitle(st.heroTitle);
          if (st.heroSubtitle) setHeroSubtitle(st.heroSubtitle);
          if (st.heroImage) setHeroImage(st.heroImage);
        }
      }
    } catch {
      showToast("خطا در بارگذاری اطلاعات از دیتابیس");
    }
  };

  // --- دسته‌بندی ---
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
      }
    } finally {
      setIsUploadingCatImg(false);
    }
  };

  const resetCategoryForm = () => {
    setEditingCatId(null);
    setCatName("");
    setCatSlug("");
    setCatMetaTitle("");
    setCatMetaDescription("");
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
    const res = await fetch("/api/categories", {
      method: isEditing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(isEditing ? { id: editingCatId } : {}),
        name: catName.trim(),
        slug: catSlug.trim(),
        metaTitle: catMetaTitle.trim(),
        metaDescription: catMetaDescription.trim(),
        description: catDesc.trim(),
        image: catImage || "/images/logo.png",
      }),
    });
    if (res.ok) {
      resetCategoryForm();
      await loadAdminData();
      showToast(isEditing ? "دسته‌بندی ویرایش شد ✅" : "دسته‌بندی اضافه شد 🌸");
    }
  };

  const handleDeleteCategory = async (
    id: string,
    name: string,
    prodCount: number
  ) => {
    if (
      !window.confirm(
        `هشدار: با حذف دسته‌بندی «${name}»، تمام ${toPersianDigits(
          prodCount
        )} محصول داخل آن نیز به‌طور کامل حذف خواهند شد.\nآیا مطمئن هستید؟`
      )
    )
      return;

    const res = await fetch(`/api/categories?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      if (editingCatId === id) resetCategoryForm();
      await loadAdminData();
      showToast("دسته‌بندی و محصولات آن حذف شدند");
    } else if (res.status === 409) {
      const data = await res.json().catch(() => null);
      const countText = toPersianDigits(data?.linkedCount || 1);
      if (
        window.confirm(
          `محصولات این دسته‌بندی در ${countText} قلم سفارش ثبت‌شده وجود دارند.\nآیا می‌خواهید دسته‌بندی، محصولات آن و ردیف‌های مرتبط در سفارش‌ها به‌طور کامل حذف شوند؟`
        )
      ) {
        const forceRes = await fetch(`/api/categories?id=${id}&force=1`, {
          method: "DELETE",
        });
        if (forceRes.ok) {
          if (editingCatId === id) resetCategoryForm();
          await loadAdminData();
          showToast("دسته‌بندی و موارد مرتبط حذف شدند ✅");
        } else {
          const forceData = await forceRes.json().catch(() => null);
          showToast(forceData?.error || "خطا در حذف اجباری دسته‌بندی");
        }
      }
    } else {
      const data = await res.json().catch(() => null);
      showToast(data?.error || "خطا در حذف دسته‌بندی");
    }
  };

  // --- محصولات ---
  const handleModelCountChange = (val: number) => {
    const count = Math.max(1, Math.min(20, val || 1));
    setModelCount(count);
    setModels((prev) => {
      if (count > prev.length) {
        return [
          ...prev,
          ...Array.from({ length: count - prev.length }, () =>
            createDefaultModel()
          ),
        ];
      }
      return prev.slice(0, count);
    });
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
        showToast(data?.error || "خطا در آپلود تصویر");
      }
    } finally {
      setUploadingModelIdx(null);
    }
  };

  const handleExtraGalleryUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setIsUploadingExtraImg(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (res.ok && data.url) {
          uploadedUrls.push(data.url);
        } else {
          showToast(data?.error || "خطا در آپلود یکی از تصاویر گالری");
        }
      }
      if (uploadedUrls.length > 0) {
        setExtraImages((prev) => [...prev, ...uploadedUrls]);
        showToast(
          `${toPersianDigits(uploadedUrls.length)} تصویر به گالری اضافه شد 📸`
        );
      }
    } finally {
      setIsUploadingExtraImg(false);
      e.target.value = "";
    }
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setNewTitle("");
    setNewSlug("");
    setNewMetaTitle("");
    setNewMetaDescription("");
    setNewDescription("");
    setNewMaterial("");
    setNewWashCare("");
    setNewBadge("");
    setSelectedSizes(["S", "M", "L"]);
    setModelCount(1);
    setModels([createDefaultModel()]);
    setExtraImages([]);
  };

  const handleStartEditProduct = (prod: ProductItem) => {
    setEditingProductId(prod.id);
    setNewTitle(prod.title);
    setNewSlug(prod.slug || "");
    setNewMetaTitle(prod.metaTitle || "");
    setNewMetaDescription(prod.metaDescription || "");
    setNewCategory(prod.categorySlug);
    setNewDescription(prod.description || prod.shortDesc || "");
    setNewMaterial(prod.material || "");
    setNewWashCare(prod.washCare || "");
    setNewBadge(prod.badge || "");

    const uniqueSizes = Array.from(new Set(prod.variants.map((v) => v.size)));
    setSelectedSizes(uniqueSizes.length > 0 ? uniqueSizes : ["فری‌سایز"]);

    const uniqueModelNames = Array.from(
      new Set(prod.variants.map((v) => v.colorName))
    );
    const loadedModels: ModelFormItem[] = uniqueModelNames.map(
      (modelName, idx) => {
        const modelVariants = prod.variants.filter(
          (v) => v.colorName === modelName
        );
        const v0 = modelVariants[0];
        const hasDiscount = Boolean(
          v0?.originalPrice && v0.originalPrice > v0.price
        );
        const modelTotalStock = modelVariants.reduce((s, v) => s + v.stock, 0);
        return {
          name: modelName,
          image: prod.images[idx] || prod.images[0] || "",
          price: String(hasDiscount ? v0.originalPrice : v0?.price || 490000),
          discountType: "amount",
          discountValue: String(
            hasDiscount ? (v0.originalPrice as number) - v0.price : 0
          ),
          inStock: modelTotalStock > 0,
          stock: String(modelTotalStock > 0 ? v0?.stock || 10 : 10),
        };
      }
    );
    setModelCount(loadedModels.length || 1);
    setModels(
      loadedModels.length > 0 ? loadedModels : [createDefaultModel()]
    );
    setExtraImages(prod.images.slice(uniqueModelNames.length));
    setProductSubTab("form");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDuplicateProduct = (prod: ProductItem) => {
    handleStartEditProduct(prod);
    setEditingProductId(null);
    setNewTitle(`${prod.title} (مدل جدید)`);
    setNewSlug("");
    setNewMetaTitle("");
    showToast("اطلاعات محصول کپی شد؛ عنوان و جزئیات جدید را ذخیره کنید ✨");
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      showToast("لطفاً نام محصول را وارد کنید");
      return;
    }

    if (!newCategory) {
      showToast("لطفاً ابتدا یک دسته‌بندی ایجاد و انتخاب کنید");
      return;
    }

    if (models.some((m) => (Number(m.price) || 0) <= 0)) {
      showToast("لطفاً قیمت معتبر برای تمام مدل‌ها وارد کنید");
      return;
    }

    const isEditing = Boolean(editingProductId);
    const res = await fetch("/api/products", {
      method: isEditing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(isEditing ? { id: editingProductId } : {}),
        title: newTitle.trim(),
        slug: newSlug.trim(),
        metaTitle: newMetaTitle.trim(),
        metaDescription: newMetaDescription.trim(),
        categorySlug: newCategory,
        description: newDescription,
        material: newMaterial,
        washCare: newWashCare,
        badge: newBadge,
        models: models.map((m) => ({
          name: m.name,
          image: m.image,
          price: Number(m.price) || 0,
          discountType: m.discountType,
          discountValue: Number(m.discountValue) || 0,
          inStock: m.inStock,
          stock: Number(m.stock) || 0,
        })),
        extraImages,
        sizes: selectedSizes,
      }),
    });

    if (res.ok) {
      resetProductForm();
      await loadAdminData();
      setProductSubTab("list");
      showToast(isEditing ? "محصول ویرایش شد ✅" : "محصول ثبت شد ✨");
    } else {
      const data = await res.json().catch(() => null);
      showToast(data?.error || "خطا در ذخیره محصول");
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm("آیا از حذف این محصول مطمئن هستید؟")) return;
    const res = await fetch(`/api/products?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      if (editingProductId === id) resetProductForm();
      await loadAdminData();
      showToast("محصول حذف شد");
    } else if (res.status === 409) {
      const data = await res.json().catch(() => null);
      const countText = toPersianDigits(data?.linkedCount || 1);
      if (
        window.confirm(
          `این محصول در ${countText} قلم سفارش ثبت‌شده وجود دارد.\nآیا می‌خواهید محصول و ردیف مرتبط آن در سفارش‌ها به‌طور کامل از دیتابیس حذف شوند؟`
        )
      ) {
        const forceRes = await fetch(`/api/products?id=${id}&force=1`, {
          method: "DELETE",
        });
        if (forceRes.ok) {
          if (editingProductId === id) resetProductForm();
          await loadAdminData();
          showToast("محصول و ردیف‌های مرتبط حذف شدند ✅");
        } else {
          const forceData = await forceRes.json().catch(() => null);
          showToast(forceData?.error || "خطا در حذف اجباری محصول");
        }
      }
    } else {
      const data = await res.json().catch(() => null);
      showToast(data?.error || "خطا در حذف محصول");
    }
  };

  // --- مدیریت نظرات ---
  const handleToggleReviewApproval = async (id: string, current: boolean) => {
    const res = await fetch("/api/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isApproved: !current }),
    });
    if (res.ok) {
      await loadAdminData();
      showToast(!current ? "نظر تایید و نمایش داده شد" : "نظر مخفی شد");
    }
  };

  const handleSaveReviewEdit = async (id: string) => {
    const res = await fetch("/api/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        comment: editRevText,
        adminReply: editRevReply,
      }),
    });
    if (res.ok) {
      setEditingRevId(null);
      await loadAdminData();
      showToast("ویرایش نظر و پاسخ مدیر ذخیره شد ✅");
    }
  };

  const handleDeleteReview = async (id: string) => {
    if (!window.confirm("آیا از حذف کامل این نظر مطمئن هستید؟")) return;
    const res = await fetch(`/api/reviews?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      await loadAdminData();
      showToast("نظر حذف شد");
    }
  };

  // --- مدیریت پرسش‌های محصول ---
  const handleSaveQuestionAnswer = async (id: string, answer: string) => {
    const res = await fetch("/api/questions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, answer }),
    });
    if (res.ok) {
      await loadAdminData();
      showToast("پاسخ شما ذخیره شد ✅");
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    if (!window.confirm("آیا از حذف این پرسش مطمئن هستید؟")) return;
    const res = await fetch(`/api/questions?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      await loadAdminData();
      showToast("پرسش حذف شد");
    }
  };

  // --- مدیریت پیام‌های پشتیبانی و گزارش خطا ---
  const handleDeleteTicket = async (id: string) => {
    if (!window.confirm("آیا از حذف این پیام مطمئن هستید؟")) return;
    const res = await fetch(`/api/support?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setTickets((prev) => prev.filter((t) => t.id !== id));
      showToast("پیام حذف شد");
    }
  };

  // --- مدیریت پرسش‌های متداول (FAQ) ---
  const resetFaqForm = () => {
    setEditingFaqId(null);
    setFaqQuestion("");
    setFaqAnswer("");
    setFaqOrder("0");
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!faqQuestion.trim() || !faqAnswer.trim()) {
      showToast("لطفاً متن سوال و پاسخ را وارد کنید");
      return;
    }

    const isEditing = Boolean(editingFaqId);
    const res = await fetch("/api/faqs", {
      method: isEditing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(isEditing ? { id: editingFaqId } : {}),
        question: faqQuestion.trim(),
        answer: faqAnswer.trim(),
        order: Number(faqOrder) || 0,
      }),
    });

    if (res.ok) {
      resetFaqForm();
      await loadAdminData();
      showToast(
        isEditing ? "پرسش متداول ویرایش شد ✅" : "پرسش متداول اضافه شد 🌸"
      );
    } else {
      showToast("خطا در ذخیره پرسش متداول");
    }
  };

  const handleDeleteFaq = async (id: string) => {
    if (!window.confirm("آیا از حذف این پرسش متداول مطمئن هستید؟")) return;
    const res = await fetch(`/api/faqs?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      if (editingFaqId === id) resetFaqForm();
      setFaqs((prev) => prev.filter((f) => f.id !== id));
      showToast("پرسش متداول حذف شد");
    }
  };

  // --- کدهای تخفیف ---
  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: couponCode,
        type: couponType,
        value: Number(couponValue) || 0,
        minOrderAmount: Number(couponMinOrder) || 0,
        maxUses: couponMaxUses ? Number(couponMaxUses) : null,
        firstOrderOnly: couponFirstOnly,
        expiresAt: couponExpiresAt || null,
      }),
    });
    const data = await res.json().catch(() => null);
    if (res.ok) {
      setCouponCode("");
      setCouponValue("10");
      setCouponMinOrder("0");
      setCouponMaxUses("");
      setCouponFirstOnly(false);
      setCouponExpiresAt("");
      await loadAdminData();
      showToast("کد تخفیف با موفقیت ایجاد شد 🎉");
    } else {
      showToast(data?.error || "خطا در ثبت کد تخفیف");
    }
  };

  const handleToggleCoupon = async (id: string, current: boolean) => {
    const res = await fetch("/api/coupons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isActive: !current }),
    });
    if (res.ok) {
      setCoupons((prev) =>
        prev.map((c) => (c.id === id ? { ...c, isActive: !current } : c))
      );
      showToast(!current ? "کد تخفیف فعال شد" : "کد تخفیف غیرفعال شد");
    }
  };

  const handleDeleteCoupon = async (id: string) => {
    if (!window.confirm("آیا از حذف این کد تخفیف مطمئن هستید؟")) return;
    const res = await fetch(`/api/coupons?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setCoupons((prev) => prev.filter((c) => c.id !== id));
      showToast("کد تخفیف حذف شد");
    }
  };

  // --- تنظیمات فروشگاه ---
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        freeShippingThreshold: Number(freeShipping),
        shippingCost: Number(shippingFee),
        firstOrderDiscountPct: Number(firstDiscount),
        returnWindowHours: Number(returnHours),
        heroBadge,
        heroTitle,
        heroSubtitle,
        heroImage,
      }),
    });
    if (res.ok) showToast("تنظیمات فروشگاه و بنر ذخیره شد 💕");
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
          <h1 className="text-xl font-bold text-[#7A3550]">
            ورود به پنل مدیریت نرمی‌شاپ
          </h1>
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
            {isLoggingIn ? "در حال بررسی..." : "ورود"}
          </button>
        </form>
      </div>
    );
  }

  const pendingOrdersCount = orders.filter(
    (o) => o.status === "registered" || o.status === "preparing"
  ).length;
  const pendingFeedbackCount =
    reviews.filter((r) => !r.isApproved).length +
    questions.filter((q) => !q.answer).length;
  const lowOrOutStockCount = productList.reduce(
    (acc, p) => acc + p.variants.filter((v) => v.stock <= 5).length,
    0
  );

  return (
    <div className="min-h-screen bg-[#FFF1F3] text-[#5A4A50] print:bg-white">
      <header
        className={`sticky top-0 z-30 border-b border-[#FBDDE5] bg-[#FFF9F9] px-6 py-4 shadow-narmi ${
          printingOrder ? "print:hidden" : ""
        }`}
      >
        <div className="mx-auto flex w-[96%] max-w-[1440px] items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo.png"
              alt="لوگو"
              className="h-10 w-10 rounded-2xl object-cover"
            />
            <h1 className="text-lg font-bold text-[#7A3550]">
              پنل مدیریت نرمی‌شاپ
            </h1>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl bg-[#FBDDE5] px-4 py-2.5 text-xs font-bold text-[#7A3550]"
            >
              <span>مشاهده فروشگاه</span>
              <ExternalLink className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={handleAdminLogout}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-100 px-3.5 py-2.5 text-xs font-bold text-rose-700 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>خروج</span>
            </button>
          </div>
        </div>
      </header>

      <div
        className={`mx-auto w-[96%] max-w-[1440px] py-6 lg:py-8 grid grid-cols-1 gap-6 lg:gap-8 lg:grid-cols-12 ${
          printingOrder ? "print:hidden" : ""
        }`}
      >
        {/* منوی سریع کشویی موبایل برای دسترسی راحت بدون اسکرول زیاد */}
        <div className="lg:hidden overflow-x-auto pb-1">
          <div className="flex items-center gap-2 min-w-max text-xs font-bold">
            {(
              [
                { id: "dashboard", label: "داشبورد" },
                {
                  id: "orders",
                  label: `سفارش‌ها (${toPersianDigits(orders.length)})`,
                },
                { id: "inventory", label: "انبار" },
                {
                  id: "products",
                  label: `محصولات (${toPersianDigits(productList.length)})`,
                },
                { id: "home", label: "صفحه اصلی" },
                { id: "blog", label: "مجله سئو" },
                { id: "coupons", label: "تخفیف‌ها" },
                { id: "reviews", label: "نظرات" },
                { id: "users", label: "مشتریان" },
                { id: "support", label: "پشتیبانی" },
                { id: "settings", label: "تنظیمات" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`rounded-xl px-3.5 py-2 whitespace-nowrap cursor-pointer border transition-colors ${
                  activeTab === item.id
                    ? "bg-[#EF7FA3] text-white border-[#EF7FA3] shadow-xs"
                    : "bg-[#FFF9F9] text-[#7A3550] border-[#FBDDE5]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <aside className="hidden lg:block lg:col-span-3">
          <nav className="rounded-[24px] bg-[#FFF9F9] p-4 shadow-narmi border border-[#FBDDE5] space-y-4 text-xs font-bold">
            <div className="space-y-1">
              <p className="px-3 text-[10px] font-bold text-[#75646B] uppercase">
                مدیریت فروشگاه
              </p>
              <button
                type="button"
                onClick={() => setActiveTab("dashboard")}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors ${
                  activeTab === "dashboard"
                    ? "bg-[#EF7FA3] text-white"
                    : "text-[#5A4A50] hover:bg-[#FFF1F3]"
                }`}
              >
                <LayoutDashboard className="h-4 w-4 shrink-0" />
                <span>داشبورد و گزارشات</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("orders")}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors ${
                  activeTab === "orders"
                    ? "bg-[#EF7FA3] text-white"
                    : "text-[#5A4A50] hover:bg-[#FFF1F3]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <ShoppingBag className="h-4 w-4 shrink-0" />
                  <span>سفارش‌ها و فروش دستی</span>
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] ${
                    activeTab === "orders"
                      ? "bg-white/25 text-white"
                      : pendingOrdersCount > 0
                      ? "bg-blue-100 text-blue-800"
                      : "bg-[#FFF1F3] text-[#75646B]"
                  }`}
                >
                  {toPersianDigits(orders.length)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("inventory")}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors ${
                  activeTab === "inventory"
                    ? "bg-[#EF7FA3] text-white"
                    : "text-[#5A4A50] hover:bg-[#FFF1F3]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Boxes className="h-4 w-4 shrink-0" />
                  <span>انبار و موجودی</span>
                </span>
                {lowOrOutStockCount > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] ${
                      activeTab === "inventory"
                        ? "bg-white/25 text-white"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {toPersianDigits(lowOrOutStockCount)}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("products")}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors ${
                  activeTab === "products"
                    ? "bg-[#EF7FA3] text-white"
                    : "text-[#5A4A50] hover:bg-[#FFF1F3]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Package className="h-4 w-4 shrink-0" />
                  <span>محصولات و دسته‌ها</span>
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] ${
                    activeTab === "products"
                      ? "bg-white/25 text-white"
                      : "bg-[#FFF1F3] text-[#75646B]"
                  }`}
                >
                  {toPersianDigits(productList.length)}
                </span>
              </button>
            </div>

            <div className="space-y-1 border-t border-[#FBDDE5] pt-3">
              <p className="px-3 text-[10px] font-bold text-[#75646B]">
                ویترین و بازاریابی
              </p>
              <button
                type="button"
                onClick={() => setActiveTab("home")}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors ${
                  activeTab === "home"
                    ? "bg-[#EF7FA3] text-white"
                    : "text-[#5A4A50] hover:bg-[#FFF1F3]"
                }`}
              >
                <LayoutTemplate className="h-4 w-4 shrink-0" />
                <span>چیدمان صفحه اصلی و صفحات</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("blog")}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors ${
                  activeTab === "blog"
                    ? "bg-[#EF7FA3] text-white"
                    : "text-[#5A4A50] hover:bg-[#FFF1F3]"
                }`}
              >
                <BookOpen className="h-4 w-4 shrink-0" />
                <span>مجله و مقالات سئو</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("coupons")}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors ${
                  activeTab === "coupons"
                    ? "bg-[#EF7FA3] text-white"
                    : "text-[#5A4A50] hover:bg-[#FFF1F3]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Percent className="h-4 w-4 shrink-0" />
                  <span>کدهای تخفیف</span>
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] ${
                    activeTab === "coupons"
                      ? "bg-white/25 text-white"
                      : "bg-[#FFF1F3] text-[#75646B]"
                  }`}
                >
                  {toPersianDigits(coupons.length)}
                </span>
              </button>
            </div>

            <div className="space-y-1 border-t border-[#FBDDE5] pt-3">
              <p className="px-3 text-[10px] font-bold text-[#75646B]">
                مشتریان و تنظیمات
              </p>
              <button
                type="button"
                onClick={() => setActiveTab("reviews")}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors ${
                  activeTab === "reviews"
                    ? "bg-[#EF7FA3] text-white"
                    : "text-[#5A4A50] hover:bg-[#FFF1F3]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <MessageSquare className="h-4 w-4 shrink-0" />
                  <span>نظرات و پرسش‌ها</span>
                </span>
                {pendingFeedbackCount > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] ${
                      activeTab === "reviews"
                        ? "bg-white/25 text-white"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {toPersianDigits(pendingFeedbackCount)}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("users")}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors ${
                  activeTab === "users"
                    ? "bg-[#EF7FA3] text-white"
                    : "text-[#5A4A50] hover:bg-[#FFF1F3]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Users className="h-4 w-4 shrink-0" />
                  <span>مشتریان</span>
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] ${
                    activeTab === "users"
                      ? "bg-white/25 text-white"
                      : "bg-[#FFF1F3] text-[#75646B]"
                  }`}
                >
                  {toPersianDigits(users.length)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("support")}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors ${
                  activeTab === "support"
                    ? "bg-[#EF7FA3] text-white"
                    : "text-[#5A4A50] hover:bg-[#FFF1F3]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Bug className="h-4 w-4 shrink-0" />
                  <span>پشتیبانی و سوالات متداول</span>
                </span>
                {tickets.length > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] ${
                      activeTab === "support"
                        ? "bg-white/25 text-white"
                        : "bg-[#FFF1F3] text-[#75646B]"
                    }`}
                  >
                    {toPersianDigits(tickets.length)}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("settings")}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors ${
                  activeTab === "settings"
                    ? "bg-[#EF7FA3] text-white"
                    : "text-[#5A4A50] hover:bg-[#FFF1F3]"
                }`}
              >
                <Settings className="h-4 w-4 shrink-0" />
                <span>تنظیمات فروشگاه</span>
              </button>
            </div>
          </nav>
        </aside>

        <main className="lg:col-span-9 space-y-6">
          {/* داشبورد */}
          {activeTab === "dashboard" && (
            <AdminDashboard
              orders={orders}
              products={productList}
              users={users}
              reviews={reviews}
              questions={questions}
              onNavigateTab={(tab) => {
                if (tab === "products") setProductSubTab("form");
                setActiveTab(tab as typeof activeTab);
              }}
              onOpenManualSale={() => {
                setOpenManualSaleOnOrders(true);
                setActiveTab("orders");
              }}
              onJumpToPendingReviews={() => {
                setReviewFilter("pending");
                setActiveTab("reviews");
              }}
            />
          )}

          {/* انبار و موجودی */}
          {activeTab === "inventory" && (
            <AdminInventoryPanel
              products={productList}
              onRefresh={loadAdminData}
              showToast={showToast}
            />
          )}

          {/* مدیریت صفحه اصلی */}
          {activeTab === "home" && (
            <HomeBuilderPanel
              categories={categories}
              products={productList}
              showToast={showToast}
            />
          )}

          {/* مجله و مقالات سئو */}
          {activeTab === "blog" && (
            <AdminBlogPanel products={productList} showToast={showToast} />
          )}

          {/* محصولات و دسته‌بندی‌ها با زیرتب منظم */}
          {activeTab === "products" && (
            <div className="space-y-5">
              <div className="rounded-[20px] bg-[#FFF9F9] p-2.5 shadow-narmi border border-[#FBDDE5] flex flex-wrap items-center gap-2 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setProductSubTab("list")}
                  className={`rounded-xl px-4 py-2.5 cursor-pointer transition-colors ${
                    productSubTab === "list"
                      ? "bg-[#EF7FA3] text-white"
                      : "text-[#7A3550] hover:bg-[#FFF1F3]"
                  }`}
                >
                  لیست محصولات ({toPersianDigits(productList.length)})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (productSubTab !== "form") resetProductForm();
                    setProductSubTab("form");
                  }}
                  className={`rounded-xl px-4 py-2.5 cursor-pointer transition-colors ${
                    productSubTab === "form"
                      ? "bg-[#EF7FA3] text-white"
                      : "text-[#7A3550] hover:bg-[#FFF1F3]"
                  }`}
                >
                  {editingProductId ? "ویرایش محصول" : "+ افزودن محصول جدید"}
                </button>
                <button
                  type="button"
                  onClick={() => setProductSubTab("categories")}
                  className={`rounded-xl px-4 py-2.5 cursor-pointer transition-colors ${
                    productSubTab === "categories"
                      ? "bg-[#EF7FA3] text-white"
                      : "text-[#7A3550] hover:bg-[#FFF1F3]"
                  }`}
                >
                  مدیریت دسته‌بندی‌ها ({toPersianDigits(categories.length)})
                </button>
              </div>

              {productSubTab === "categories" && (
              <div className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#7A3550] flex items-center gap-2">
                    <FolderPlus className="h-5 w-5 text-[#EF7FA3]" />
                    <span>مدیریت دسته‌بندی‌ها</span>
                  </h2>
                  {editingCatId && (
                    <button
                      type="button"
                      onClick={resetCategoryForm}
                      className="text-xs font-bold text-rose-600 cursor-pointer"
                    >
                      انصراف
                    </button>
                  )}
                </div>

                <form
                  onSubmit={handleSaveCategory}
                  className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
                >
                  <input
                    type="text"
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    placeholder="نام دسته‌بندی"
                    className="rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                  />
                  <input
                    type="text"
                    value={catDesc}
                    onChange={(e) => setCatDesc(e.target.value)}
                    placeholder="توضیح کوتاه (اختیاری)"
                    className="rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                  />
                  <label className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FBDDE5]/70 px-3 py-2.5 text-xs font-bold text-[#7A3550] cursor-pointer">
                    <Upload className="h-4 w-4" />
                    <span>
                      {isUploadingCatImg
                        ? "در حال آپلود..."
                        : catImage
                        ? "عکس انتخاب شد ✅"
                        : "آپلود عکس"}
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
                    className="rounded-xl bg-[#EF7FA3] px-4 py-2.5 text-xs font-bold text-white cursor-pointer"
                  >
                    {editingCatId ? "ذخیره ویرایش" : "+ ثبت دسته‌بندی"}
                  </button>

                  <details className="sm:col-span-2 lg:col-span-4 rounded-2xl bg-[#FFF1F3]/60 border border-[#FBDDE5] px-4 py-2.5">
                    <summary className="text-[11px] font-bold text-[#7A3550] cursor-pointer select-none">
                      تنظیمات سئو دسته‌بندی (اختیاری — برای گوگل)
                    </summary>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-3">
                      <input
                        type="text"
                        dir="ltr"
                        value={catSlug}
                        onChange={(e) => setCatSlug(e.target.value)}
                        placeholder="Slug آدرس انگلیسی (مثلاً: cotton-pajamas)"
                        className="rounded-xl bg-white px-3 py-2 text-xs border border-[#FBDDE5] text-left"
                      />
                      <input
                        type="text"
                        value={catMetaTitle}
                        onChange={(e) => setCatMetaTitle(e.target.value)}
                        placeholder="Meta Title سئو (اختیاری)"
                        className="rounded-xl bg-white px-3 py-2 text-xs border border-[#FBDDE5]"
                      />
                      <input
                        type="text"
                        value={catMetaDescription}
                        onChange={(e) => setCatMetaDescription(e.target.value)}
                        placeholder="Meta Description سئو (اختیاری)"
                        className="rounded-xl bg-white px-3 py-2 text-xs border border-[#FBDDE5]"
                      />
                    </div>
                  </details>
                </form>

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
                            className="h-10 w-10 rounded-xl object-cover"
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
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCatId(c.id);
                              setCatName(c.name);
                              setCatSlug(c.slug || "");
                              setCatMetaTitle(c.metaTitle || "");
                              setCatMetaDescription(c.metaDescription || "");
                              setCatDesc(c.description || "");
                              setCatImage(c.image || "");
                            }}
                            className="rounded-lg bg-white p-1.5 text-blue-600 cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleDeleteCategory(c.id, c.name, pCount)
                            }
                            className="rounded-lg bg-white p-1.5 text-rose-500 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              )}

              {productSubTab === "form" && (
              <form
                onSubmit={handleSaveProduct}
                className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-5"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#7A3550] flex items-center gap-2">
                    <Plus className="h-5 w-5 text-[#EF7FA3]" />
                    <span>
                      {editingProductId ? "ویرایش محصول" : "افزودن محصول جدید"}
                    </span>
                  </h2>
                  {editingProductId && (
                    <button
                      type="button"
                      onClick={resetProductForm}
                      className="text-xs font-bold text-rose-600 cursor-pointer"
                    >
                      انصراف
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#7A3550] mb-1">
                      نام محصول *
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
                      دسته‌بندی *
                    </label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                    >
                      {categories.length === 0 ? (
                        <option value="">ابتدا یک دسته‌بندی بسازید</option>
                      ) : (
                        categories.map((c) => (
                          <option key={c.id} value={c.slug}>
                            {c.name}
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#7A3550] mb-1">
                      تعداد مدل / لباس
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

                <div className="rounded-2xl bg-[#FFF1F3]/70 p-4 border border-[#FBDDE5] space-y-3">
                  <p className="text-xs font-bold text-[#7A3550]">
                    مشخصات، قیمت و موجودی هر مدل ({toPersianDigits(modelCount)}{" "}
                    مورد):
                  </p>
                  {models.map((m, idx) => {
                    const mBase = Math.max(0, Number(m.price) || 0);
                    const mDiscVal = Math.max(0, Number(m.discountValue) || 0);
                    const mDiscAmount =
                      m.discountType === "percent"
                        ? Math.round((mBase * Math.min(100, mDiscVal)) / 100)
                        : mDiscVal;
                    const mFinal = Math.max(0, mBase - mDiscAmount);

                    return (
                      <div
                        key={idx}
                        className="rounded-2xl bg-white p-3.5 border border-[#FBDDE5] space-y-3"
                      >
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FBDDE5] text-xs font-bold text-[#7A3550]">
                            {toPersianDigits(idx + 1)}
                          </span>
                          <input
                            type="text"
                            value={m.name}
                            onChange={(e) =>
                              setModels((prev) =>
                                prev.map((item, i) =>
                                  i === idx
                                    ? { ...item, name: e.target.value }
                                    : item
                                )
                              )
                            }
                            placeholder={`عنوان مدل ${toPersianDigits(
                              idx + 1
                            )} (مثلاً: صورتی پاستلی)`}
                            className="flex-1 min-w-[160px] rounded-lg bg-[#FFF1F3] px-3 py-2 text-xs border border-[#FBDDE5]"
                          />
                          {m.image && (
                            <img
                              src={m.image}
                              alt={`مدل ${idx + 1}`}
                              className="h-10 w-10 rounded-lg object-cover border border-[#FBDDE5]"
                            />
                          )}
                          <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#FBDDE5] px-3 py-2 text-xs font-bold text-[#7A3550] cursor-pointer">
                            <Upload className="h-3.5 w-3.5" />
                            <span>
                              {uploadingModelIdx === idx
                                ? "آپلود..."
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
                          {models.length > 1 && (
                            <select
                              value=""
                              aria-label="جابه‌جایی عکس با مدل دیگر"
                              onChange={(e) => {
                                const targetIdx = Number(e.target.value);
                                if (Number.isNaN(targetIdx) || targetIdx === idx) {
                                  return;
                                }
                                setModels((prev) => {
                                  const next = [...prev];
                                  const currentImg = next[idx].image;
                                  next[idx] = {
                                    ...next[idx],
                                    image: next[targetIdx].image,
                                  };
                                  next[targetIdx] = {
                                    ...next[targetIdx],
                                    image: currentImg,
                                  };
                                  return next;
                                });
                              }}
                              className="rounded-lg bg-white px-2.5 py-2 text-[11px] font-bold text-[#7A3550] border border-[#FBDDE5] cursor-pointer"
                            >
                              <option value="">جابه‌جایی عکس با...</option>
                              {models.map((other, oIdx) =>
                                oIdx !== idx ? (
                                  <option key={oIdx} value={oIdx}>
                                    {other.name.trim() ||
                                      `مدل ${toPersianDigits(oIdx + 1)}`}
                                  </option>
                                ) : null
                              )}
                            </select>
                          )}
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                          <div>
                            <label className="block text-[11px] font-bold text-[#7A3550] mb-1">
                              قیمت این مدل (تومان) *
                            </label>
                            <input
                              type="number"
                              min={0}
                              value={m.price}
                              onChange={(e) =>
                                setModels((prev) =>
                                  prev.map((item, i) =>
                                    i === idx
                                      ? { ...item, price: e.target.value }
                                      : item
                                  )
                                )
                              }
                              className="w-full rounded-xl bg-[#FFF1F3] px-3 py-2 text-xs border border-[#FBDDE5]"
                            />
                          </div>

                          <div>
                            <label className="flex items-center gap-1 text-[11px] font-bold text-[#7A3550] mb-1">
                              <Tag className="h-3 w-3 text-[#EF7FA3]" />
                              نوع تخفیف
                            </label>
                            <select
                              value={m.discountType}
                              onChange={(e) =>
                                setModels((prev) =>
                                  prev.map((item, i) =>
                                    i === idx
                                      ? {
                                          ...item,
                                          discountType: e.target.value as
                                            | "amount"
                                            | "percent",
                                        }
                                      : item
                                  )
                                )
                              }
                              className="w-full rounded-xl bg-[#FFF1F3] px-3 py-2 text-xs border border-[#FBDDE5] font-bold text-[#7A3550]"
                            >
                              <option value="amount">مبلغی (تومان)</option>
                              <option value="percent">درصدی (٪)</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-[#7A3550] mb-1">
                              {m.discountType === "percent"
                                ? "درصد تخفیف (۰ تا ۱۰۰)"
                                : "مبلغ تخفیف (تومان)"}
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={m.discountType === "percent" ? 100 : undefined}
                              value={m.discountValue}
                              onChange={(e) =>
                                setModels((prev) =>
                                  prev.map((item, i) =>
                                    i === idx
                                      ? {
                                          ...item,
                                          discountValue: e.target.value,
                                        }
                                      : item
                                  )
                                )
                              }
                              className="w-full rounded-xl bg-[#FFF1F3] px-3 py-2 text-xs border border-[#FBDDE5]"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-[#7A3550] mb-1">
                              وضعیت موجودی
                            </label>
                            <select
                              value={m.inStock ? "available" : "unavailable"}
                              onChange={(e) =>
                                setModels((prev) =>
                                  prev.map((item, i) =>
                                    i === idx
                                      ? {
                                          ...item,
                                          inStock:
                                            e.target.value === "available",
                                        }
                                      : item
                                  )
                                )
                              }
                              className="w-full rounded-xl bg-[#FFF1F3] px-3 py-2 text-xs border border-[#FBDDE5] font-bold text-[#7A3550]"
                            >
                              <option value="available">موجود</option>
                              <option value="unavailable">ناموجود</option>
                            </select>
                          </div>

                          {m.inStock && (
                            <div>
                              <label className="block text-[11px] font-bold text-[#7A3550] mb-1">
                                تعداد موجودی هر سایز
                              </label>
                              <input
                                type="number"
                                min={1}
                                value={m.stock}
                                onChange={(e) =>
                                  setModels((prev) =>
                                    prev.map((item, i) =>
                                      i === idx
                                        ? { ...item, stock: e.target.value }
                                        : item
                                    )
                                  )
                                }
                                className="w-full rounded-xl bg-[#FFF1F3] px-3 py-2 text-xs border border-[#FBDDE5]"
                              />
                            </div>
                          )}
                        </div>

                        {mDiscAmount > 0 && (
                          <div className="inline-flex flex-wrap items-center gap-2 rounded-xl bg-[#E3F4E8] px-3 py-1.5 text-[11px] font-bold text-[#2E8B57]">
                            <span>قیمت نهایی مدل:</span>
                            <span className="line-through text-[#75646B]">
                              {formatPrice(mBase)}
                            </span>
                            <span className="text-[#7A3550]">
                              {formatPrice(mFinal)}
                            </span>
                            <span>
                              (
                              {m.discountType === "percent"
                                ? `${toPersianDigits(mDiscVal)}٪`
                                : formatPrice(mDiscAmount)}{" "}
                              تخفیف)
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#7A3550] mb-1">
                    توضیحات کلی محصول (برای کل محصول اعمال می‌شود)
                  </label>
                  <textarea
                    rows={3}
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="تمام جزئیات محصول، جنس، تن‌خور و راهنمای شستشو را یکجا اینجا بنویسید..."
                    className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#7A3550] mb-1">
                      جنس پارچه (اختیاری)
                    </label>
                    <input
                      type="text"
                      value={newMaterial}
                      onChange={(e) => setNewMaterial(e.target.value)}
                      placeholder="مثلاً: ۱۰۰٪ نخ پنبه لطیف"
                      className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2 text-xs border border-[#FBDDE5]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#7A3550] mb-1">
                      نحوه شستشو (اختیاری)
                    </label>
                    <input
                      type="text"
                      value={newWashCare}
                      onChange={(e) => setNewWashCare(e.target.value)}
                      placeholder="مثلاً: شستشو با آب ۳۰ درجه"
                      className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2 text-xs border border-[#FBDDE5]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#7A3550] mb-1">
                      برچسب محصول (اختیاری)
                    </label>
                    <input
                      type="text"
                      value={newBadge}
                      onChange={(e) => setNewBadge(e.target.value)}
                      placeholder="مثلاً: جدید، محبوب‌ترین"
                      className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2 text-xs border border-[#FBDDE5]"
                    />
                  </div>
                </div>

                <details className="rounded-2xl bg-[#FFF1F3]/60 p-3.5 border border-[#FBDDE5]">
                  <summary className="text-xs font-bold text-[#7A3550] cursor-pointer select-none">
                    تنظیمات سئو محصول (اختیاری — در صورت خالی ماندن به صورت خودکار ساخته می‌شود)
                  </summary>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">
                    <div>
                      <label className="block text-[11px] font-bold text-[#7A3550] mb-1">
                        آدرس لینک محصول / Slug (اختیاری - انگلیسی یا فارسی)
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={newSlug}
                        onChange={(e) => setNewSlug(e.target.value)}
                        placeholder="مثلاً: set-khab-nakh-panbeh"
                        className="w-full rounded-xl bg-white px-3.5 py-2 text-xs border border-[#FBDDE5] text-left"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[11px] font-bold text-[#7A3550]">
                          عنوان سئو گوگل / Meta Title (۴۵ تا ۶۰ کاراکتر)
                        </label>
                        <span
                          className={`text-[10px] font-bold ${
                            (newMetaTitle || newTitle).trim().length > 60
                              ? "text-amber-600"
                              : "text-[#2E8B57]"
                          }`}
                        >
                          {toPersianDigits((newMetaTitle || newTitle).trim().length)} / ۶۰
                        </span>
                      </div>
                      <input
                        type="text"
                        value={newMetaTitle}
                        onChange={(e) => setNewMetaTitle(e.target.value)}
                        placeholder="بدون نوشتن | نرمی‌شاپ در انتها (خودکار اضافه می‌شود)"
                        className="w-full rounded-xl bg-white px-3.5 py-2 text-xs border border-[#FBDDE5]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[11px] font-bold text-[#7A3550]">
                          توضیحات متا / Meta Description (۱۲۰ تا ۱۶۰ کاراکتر)
                        </label>
                        <span
                          className={`text-[10px] font-bold ${
                            newMetaDescription.trim().length > 160
                              ? "text-amber-600"
                              : "text-[#2E8B57]"
                          }`}
                        >
                          {toPersianDigits(newMetaDescription.trim().length)} / ۱۵۵
                        </span>
                      </div>
                      <textarea
                        rows={2}
                        value={newMetaDescription}
                        onChange={(e) => setNewMetaDescription(e.target.value)}
                        placeholder="توضیح جذاب بدون ایموجی برای نمایش در نتایج جستجوی گوگل..."
                        className="w-full rounded-xl bg-white px-3.5 py-2 text-xs border border-[#FBDDE5]"
                      />
                    </div>
                    <div className="sm:col-span-2 rounded-xl bg-white p-3 border border-[#FBDDE5] space-y-0.5">
                      <span className="text-[10px] font-bold text-[#75646B]">
                        پیش‌نمایش تقریبی در گوگل:
                      </span>
                      <p className="text-[11px] text-[#2E8B57] truncate" dir="ltr">
                        https://narmishop.ir/product/{newSlug.trim() || "product-slug"}
                      </p>
                      <p className="text-xs font-bold text-blue-700 truncate">
                        {(newMetaTitle || newTitle || "عنوان محصول").trim()} | نرمی شاپ
                      </p>
                      <p className="text-[11px] text-[#5A4A50] line-clamp-2">
                        {(newMetaDescription || newDescription || "توضیحات سئو محصول...").trim()}
                      </p>
                    </div>
                  </div>
                </details>

                {/* آپلود تصاویر بیشتر گالری محصول */}
                <div className="rounded-2xl bg-[#FFF1F3]/70 p-4 border border-[#FBDDE5] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-[#7A3550]">
                        تصاویر بیشتر گالری محصول (اختیاری)
                      </p>
                      <p className="text-[11px] text-[#75646B]">
                        این تصاویر علاوه بر عکس مدل‌ها، در کل گالری صفحه محصول
                        نمایش داده می‌شوند.
                      </p>
                    </div>
                    <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#FBDDE5] px-3.5 py-2 text-xs font-bold text-[#7A3550] hover:bg-[#EF7FA3] hover:text-white transition-colors cursor-pointer">
                      <ImagePlus className="h-4 w-4" />
                      <span>
                        {isUploadingExtraImg
                          ? "در حال آپلود..."
                          : "+ افزودن تصاویر گالری"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleExtraGalleryUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {extraImages.length > 0 && (
                    <div className="flex flex-wrap gap-3 pt-1">
                      {extraImages.map((imgUrl, idx) => (
                        <div
                          key={`${imgUrl}-${idx}`}
                          className="relative h-20 w-16 overflow-hidden rounded-xl border border-[#FBDDE5] bg-white"
                        >
                          <img
                            src={imgUrl}
                            alt={`گالری ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setExtraImages((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            aria-label="حذف تصویر"
                            className="absolute top-0.5 right-0.5 rounded-md bg-rose-500 p-0.5 text-white cursor-pointer"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold text-[#7A3550]">سایزهای فعال:</span>
                  {["S", "M", "L", "XL", "فری‌سایز"].map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() =>
                        setSelectedSizes((prev) =>
                          prev.includes(sz)
                            ? prev.filter((item) => item !== sz)
                            : [...prev, sz]
                        )
                      }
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
                  {editingProductId ? "ذخیره تغییرات ✅" : "ثبت محصول"}
                </button>
              </form>
              )}

              {productSubTab === "list" && (
              <div className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-4 overflow-x-auto">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-sm font-bold text-[#7A3550]">
                    لیست محصولات ({toPersianDigits(productList.length)})
                  </h3>
                  <div className="flex items-center rounded-xl bg-[#FFF1F3] px-3 py-1.5 border border-[#FBDDE5] w-full sm:w-64">
                    <Search className="h-4 w-4 text-[#75646B] ml-2" />
                    <input
                      type="text"
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder="جستجوی محصول..."
                      className="w-full bg-transparent text-xs focus:outline-none"
                    />
                  </div>
                </div>
                <table className="w-full text-right text-xs">
                  <thead className="border-b border-[#FBDDE5] text-[#7A3550]">
                    <tr>
                      <th className="pb-3">تصویر</th>
                      <th className="pb-3">نام محصول</th>
                      <th className="pb-3">دسته‌بندی</th>
                      <th className="pb-3">قیمت</th>
                      <th className="pb-3">وضعیت</th>
                      <th className="pb-3">عملیات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#FBDDE5]">
                    {productList
                      .filter((p) => {
                        const q = productSearch.trim().toLowerCase();
                        if (!q) return true;
                        return `${p.title} ${p.categoryName}`
                          .toLowerCase()
                          .includes(q);
                      })
                      .map((prod) => {
                      const totalStock = prod.variants.reduce(
                        (s, v) => s + v.stock,
                        0
                      );
                      const prices = prod.variants.map((v) => v.price);
                      const minPrice =
                        prices.length > 0 ? Math.min(...prices) : 0;
                      const maxPrice =
                        prices.length > 0 ? Math.max(...prices) : 0;
                      const v0 = prod.variants[0];
                      return (
                        <tr key={prod.id}>
                          <td className="py-3">
                            <img
                              src={prod.images[0] || "/images/logo.png"}
                              alt={prod.title}
                              className="h-12 w-10 rounded-lg object-cover"
                            />
                          </td>
                          <td className="py-3.5 font-bold text-[#5A4A50]">
                            {prod.title}
                          </td>
                          <td className="py-3.5">{prod.categoryName}</td>
                          <td className="py-3.5 font-semibold text-[#7A3550]">
                            {minPrice === maxPrice ? (
                              <>
                                {v0?.originalPrice &&
                                  v0.originalPrice > v0.price && (
                                    <span className="block text-[10px] text-[#75646B] line-through">
                                      {formatPrice(v0.originalPrice)}
                                    </span>
                                  )}
                                {formatPrice(minPrice)}
                              </>
                            ) : (
                              <span>
                                {formatPrice(minPrice)} تا{" "}
                                {formatPrice(maxPrice)}
                              </span>
                            )}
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
                                onClick={() => handleDuplicateProduct(prod)}
                                title="کپی و ساخت محصول مشابه"
                                className="text-[#7A3550] hover:text-[#EF7FA3] cursor-pointer"
                              >
                                <Copy className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStartEditProduct(prod)}
                                title="ویرایش"
                                className="text-blue-600 cursor-pointer"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(prod.id)}
                                title="حذف"
                                className="text-rose-500 cursor-pointer"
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
              )}
            </div>
          )}

          {/* تب کدهای تخفیف */}
          {activeTab === "coupons" && (
            <div className="space-y-6">
              <form
                onSubmit={handleCreateCoupon}
                className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-4"
              >
                <h2 className="text-base font-bold text-[#7A3550] flex items-center gap-2">
                  <Percent className="h-5 w-5 text-[#EF7FA3]" />
                  <span>ایجاد کد تخفیف جدید</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block font-bold text-[#7A3550] mb-1">
                      کد تخفیف (انگلیسی) *
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="NARMI20"
                      className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 border border-[#FBDDE5] text-left"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#7A3550] mb-1">
                      نوع تخفیف
                    </label>
                    <select
                      value={couponType}
                      onChange={(e) =>
                        setCouponType(e.target.value as "percent" | "amount")
                      }
                      className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 border border-[#FBDDE5] font-bold"
                    >
                      <option value="percent">درصدی (٪)</option>
                      <option value="amount">مبلغی (تومان)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-[#7A3550] mb-1">
                      {couponType === "percent" ? "درصد (۱ تا ۱۰۰)" : "مبلغ (تومان)"}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={couponType === "percent" ? 100 : undefined}
                      value={couponValue}
                      onChange={(e) => setCouponValue(e.target.value)}
                      className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 border border-[#FBDDE5]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#7A3550] mb-1">
                      حداقل مبلغ خرید (تومان)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={couponMinOrder}
                      onChange={(e) => setCouponMinOrder(e.target.value)}
                      className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 border border-[#FBDDE5]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#7A3550] mb-1">
                      سقف تعداد استفاده (خالی = نامحدود)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={couponMaxUses}
                      onChange={(e) => setCouponMaxUses(e.target.value)}
                      placeholder="مثلاً: 50"
                      className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 border border-[#FBDDE5]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#7A3550] mb-1">
                      تاریخ انقضا (اختیاری)
                    </label>
                    <input
                      type="date"
                      value={couponExpiresAt}
                      onChange={(e) => setCouponExpiresAt(e.target.value)}
                      className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 border border-[#FBDDE5]"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-[#7A3550] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={couponFirstOnly}
                      onChange={(e) => setCouponFirstOnly(e.target.checked)}
                      className="accent-[#EF7FA3]"
                    />
                    <span>فقط قابل استفاده برای خرید اول</span>
                  </label>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#EF7FA3] px-6 py-2.5 text-xs font-bold text-white cursor-pointer"
                  >
                    + ثبت کد تخفیف
                  </button>
                </div>
              </form>

              <div className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-3">
                <h3 className="text-sm font-bold text-[#7A3550]">
                  کدهای تخفیف تعریف‌شده ({toPersianDigits(coupons.length)})
                </h3>
                {coupons.length === 0 ? (
                  <p className="text-xs text-[#75646B]">
                    هنوز کد تخفیف سفارشی تعریف نشده است (کد پیش‌فرض NARMI10 در
                    صورت نبود در جدول به‌صورت خودکار فعال است).
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {coupons.map((c) => (
                      <div
                        key={c.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FFF1F3] p-4 border border-[#FBDDE5] text-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              dir="ltr"
                              className="rounded-lg bg-white px-2.5 py-1 font-bold text-[#7A3550] border border-[#FBDDE5]"
                            >
                              {c.code}
                            </span>
                            <span className="font-bold text-[#2E8B57]">
                              {c.type === "percent"
                                ? `${toPersianDigits(c.value)}٪ تخفیف`
                                : `${formatPrice(c.value)} تخفیف`}
                            </span>
                            {c.firstOrderOnly && (
                              <span className="rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-700">
                                فقط خرید اول
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#75646B]">
                            حداقل خرید:{" "}
                            {c.minOrderAmount > 0
                              ? formatPrice(c.minOrderAmount)
                              : "ندارد"}{" "}
                            | مصرف‌شده: {toPersianDigits(c.usedCount)}
                            {c.maxUses
                              ? ` از ${toPersianDigits(c.maxUses)}`
                              : " (نامحدود)"}
                            {c.expiresAt
                              ? ` | انقضا: ${formatPersianDate(c.expiresAt)}`
                              : ""}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleCoupon(c.id, c.isActive)}
                            className={`rounded-lg px-3 py-1.5 font-bold cursor-pointer ${
                              c.isActive
                                ? "bg-[#E3F4E8] text-[#2E8B57]"
                                : "bg-gray-200 text-gray-600"
                            }`}
                          >
                            {c.isActive ? "فعال" : "غیرفعال"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCoupon(c.id)}
                            className="rounded-lg bg-white p-1.5 text-rose-500 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* نظرات و پرسش‌های محصول */}
          {activeTab === "reviews" && (() => {
            const visibleReviews = reviews.filter((r) => {
              if (reviewFilter === "pending") return !r.isApproved;
              if (reviewFilter === "approved") return r.isApproved;
              return true;
            });
            return (
            <div className="space-y-8">
              <div className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-base font-bold text-[#7A3550]">
                    مدیریت نظرات کاربران ({toPersianDigits(reviews.length)})
                  </h2>
                  <div className="flex gap-1.5 text-xs font-bold">
                    {[
                      { id: "all", label: "همه" },
                      {
                        id: "pending",
                        label: `در انتظار تایید (${toPersianDigits(
                          reviews.filter((r) => !r.isApproved).length
                        )})`,
                      },
                      { id: "approved", label: "تاییدشده" },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() =>
                          setReviewFilter(f.id as "all" | "pending" | "approved")
                        }
                        className={`rounded-full px-3 py-1.5 cursor-pointer ${
                          reviewFilter === f.id
                            ? "bg-[#EF7FA3] text-white"
                            : "bg-[#FFF1F3] text-[#7A3550]"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
                {visibleReviews.length === 0 ? (
                  <p className="text-xs text-[#75646B]">
                    نظری در این بخش وجود ندارد.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {visibleReviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="rounded-2xl bg-[#FFF1F3] p-4 border border-[#FBDDE5] space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-[#7A3550]">
                              {rev.authorName}
                            </span>
                            {rev.isVerifiedBuyer && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#E3F4E8] px-2 py-0.5 text-[10px] font-bold text-[#2E8B57]">
                                <CheckCircle2 className="h-3 w-3" />
                                خریدار محصول
                              </span>
                            )}
                            <span className="text-xs text-[#75646B]">
                              — محصول: {rev.product?.title}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-0.5 text-xs font-bold text-[#5A4A50]">
                              <Star className="h-3.5 w-3.5 fill-[#F2B84B] text-[#F2B84B]" />
                              {toPersianDigits(rev.rating)}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleReviewApproval(
                                  rev.id,
                                  rev.isApproved
                                )
                              }
                              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                                rev.isApproved
                                  ? "bg-[#E3F4E8] text-[#2E8B57]"
                                  : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {rev.isApproved ? (
                                <Eye className="h-3.5 w-3.5" />
                              ) : (
                                <EyeOff className="h-3.5 w-3.5" />
                              )}
                              <span>
                                {rev.isApproved
                                  ? "تایید و نمایش در سایت"
                                  : "در انتظار تایید (کلیک برای تایید)"}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingRevId(rev.id);
                                setEditRevText(rev.comment);
                                setEditRevReply(rev.adminReply || "");
                              }}
                              className="rounded-lg bg-white p-1.5 text-blue-600 cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteReview(rev.id)}
                              className="rounded-lg bg-white p-1.5 text-rose-500 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {editingRevId === rev.id ? (
                          <div className="space-y-2 pt-2">
                            <textarea
                              rows={2}
                              value={editRevText}
                              onChange={(e) => setEditRevText(e.target.value)}
                              className="w-full rounded-xl bg-white p-2.5 text-xs border border-[#FBDDE5]"
                            />
                            <input
                              type="text"
                              value={editRevReply}
                              onChange={(e) => setEditRevReply(e.target.value)}
                              placeholder="پاسخ مدیر فروشگاه..."
                              className="w-full rounded-xl bg-white p-2.5 text-xs border border-[#FBDDE5]"
                            />
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => handleSaveReviewEdit(rev.id)}
                                className="rounded-lg bg-[#EF7FA3] px-4 py-1.5 text-xs font-bold text-white cursor-pointer"
                              >
                                ذخیره
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingRevId(null)}
                                className="rounded-lg bg-white px-4 py-1.5 text-xs font-bold text-[#75646B] cursor-pointer"
                              >
                                انصراف
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <p className="text-xs text-[#5A4A50] leading-6">
                              {rev.comment}
                            </p>
                            {rev.imageUrl && (
                              <img
                                src={rev.imageUrl}
                                alt="عکس مشتری"
                                className="h-16 w-16 rounded-lg object-cover border border-[#FBDDE5]"
                              />
                            )}
                            {rev.adminReply && (
                              <p className="text-xs text-[#2E8B57] font-semibold">
                                پاسخ شما: {rev.adminReply}
                              </p>
                            )}
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-4">
                <h2 className="text-base font-bold text-[#7A3550]">
                  مدیریت پرسش و پاسخ‌ها ({toPersianDigits(questions.length)})
                </h2>
                {questions.length === 0 ? (
                  <p className="text-xs text-[#75646B]">
                    هنوز پرسشی ثبت نشده است.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {questions.map((q) => (
                      <div
                        key={q.id}
                        className="rounded-2xl bg-[#FFF1F3] p-4 border border-[#FBDDE5] space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#7A3550]">
                            {q.authorName} — {q.product?.title}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteQuestion(q.id)}
                            className="rounded-lg bg-white p-1.5 text-rose-500 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="text-xs font-semibold text-[#5A4A50]">
                          {q.question}
                        </p>
                        <input
                          type="text"
                          defaultValue={q.answer || ""}
                          onBlur={(e) =>
                            handleSaveQuestionAnswer(q.id, e.target.value)
                          }
                          placeholder="پاسخ خود را بنویسید و بیرون کادر کلیک کنید..."
                          className="w-full rounded-xl bg-white px-3 py-2 text-xs border border-[#FBDDE5]"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            );
          })()}

          {/* تب یکپارچه پشتیبانی و سوالات متداول */}
          {activeTab === "support" && (
            <div className="space-y-5">
              <div className="rounded-[20px] bg-[#FFF9F9] p-2.5 shadow-narmi border border-[#FBDDE5] flex flex-wrap items-center gap-2 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setSupportSubTab("tickets")}
                  className={`rounded-xl px-4 py-2.5 cursor-pointer transition-colors ${
                    supportSubTab === "tickets"
                      ? "bg-[#EF7FA3] text-white"
                      : "text-[#7A3550] hover:bg-[#FFF1F3]"
                  }`}
                >
                  پیام‌های پشتیبانی و خطاها ({toPersianDigits(tickets.length)})
                </button>
                <button
                  type="button"
                  onClick={() => setSupportSubTab("faqs")}
                  className={`rounded-xl px-4 py-2.5 cursor-pointer transition-colors ${
                    supportSubTab === "faqs"
                      ? "bg-[#EF7FA3] text-white"
                      : "text-[#7A3550] hover:bg-[#FFF1F3]"
                  }`}
                >
                  پرسش‌های متداول سایت ({toPersianDigits(faqs.length)})
                </button>
              </div>

              {supportSubTab === "tickets" && (
              <div className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-4">
              <h2 className="text-base font-bold text-[#7A3550]">
                پیام‌های پشتیبانی، گزارش خطا و امتیازها (
                {toPersianDigits(tickets.length)})
              </h2>
              {tickets.length === 0 ? (
                <p className="text-xs text-[#75646B]">
                  هنوز پیامی ثبت نشده است.
                </p>
              ) : (
                <div className="space-y-3">
                  {tickets.map((t) => {
                    const meta = TICKET_TYPE_LABELS[t.type] || {
                      label: t.type,
                      color: "bg-gray-100 text-gray-700",
                    };
                    return (
                      <div
                        key={t.id}
                        className="rounded-2xl bg-[#FFF1F3] p-4 border border-[#FBDDE5] space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${meta.color}`}
                            >
                              {meta.label}
                            </span>
                            <span className="text-xs font-bold text-[#7A3550]">
                              {t.name}
                            </span>
                            {t.phone && (
                              <span className="text-xs text-[#75646B]" dir="ltr">
                                ({toPersianDigits(t.phone)})
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {t.rating && (
                              <span className="inline-flex items-center gap-0.5 text-xs font-bold text-[#5A4A50]">
                                <Star className="h-3.5 w-3.5 fill-[#F2B84B] text-[#F2B84B]" />
                                {toPersianDigits(t.rating)} از ۵
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeleteTicket(t.id)}
                              className="rounded-lg bg-white p-1.5 text-rose-500 cursor-pointer"
                              title="حذف پیام"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs leading-6 text-[#5A4A50] whitespace-pre-line">
                          {t.message}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
              )}

              {supportSubTab === "faqs" && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveFaq}
                className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#7A3550] flex items-center gap-2">
                    <HelpCircle className="h-5 w-5 text-[#EF7FA3]" />
                    <span>
                      {editingFaqId
                        ? "ویرایش پرسش متداول"
                        : "افزودن پرسش متداول جدید"}
                    </span>
                  </h2>
                  {editingFaqId && (
                    <button
                      type="button"
                      onClick={resetFaqForm}
                      className="text-xs font-bold text-rose-600 cursor-pointer"
                    >
                      انصراف
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <input
                    type="text"
                    value={faqQuestion}
                    onChange={(e) => setFaqQuestion(e.target.value)}
                    placeholder="متن پرسش *"
                    className="sm:col-span-3 rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                  />
                  <input
                    type="number"
                    value={faqOrder}
                    onChange={(e) => setFaqOrder(e.target.value)}
                    placeholder="ترتیب نمایش (۰، ۱، ۲...)"
                    className="rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                  />
                </div>
                <textarea
                  rows={3}
                  value={faqAnswer}
                  onChange={(e) => setFaqAnswer(e.target.value)}
                  placeholder="متن پاسخ کامل *"
                  className="w-full rounded-xl bg-[#FFF1F3] px-3.5 py-2.5 text-xs border border-[#FBDDE5]"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#EF7FA3] px-6 py-2.5 text-xs font-bold text-white cursor-pointer"
                >
                  {editingFaqId ? "ذخیره تغییرات ✅" : "+ ثبت پرسش متداول"}
                </button>
              </form>

              <div className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-3">
                <h3 className="text-sm font-bold text-[#7A3550]">
                  لیست پرسش‌های متداول فعلی ({toPersianDigits(faqs.length)})
                </h3>
                {faqs.length === 0 ? (
                  <p className="text-xs text-[#75646B]">
                    هنوز پرسش متداولی ثبت نشده است (فعلاً ۴ سوال پیش‌فرض در سایت
                    نمایش داده می‌شود).
                  </p>
                ) : (
                  faqs.map((f) => (
                    <div
                      key={f.id}
                      className="rounded-2xl bg-[#FFF1F3] p-4 border border-[#FBDDE5] space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-xs font-bold text-[#7A3550]">
                          {f.question}
                        </p>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingFaqId(f.id);
                              setFaqQuestion(f.question);
                              setFaqAnswer(f.answer);
                              setFaqOrder(String(f.order || 0));
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            className="rounded-lg bg-white p-1.5 text-blue-600 cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteFaq(f.id)}
                            className="rounded-lg bg-white p-1.5 text-rose-500 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs leading-6 text-[#5A4A50]">
                        {f.answer}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
              )}
            </div>
          )}

          {/* سفارش‌ها و ثبت فروش دستی */}
          {activeTab === "orders" && (
            <AdminOrdersPanel
              orders={orders}
              products={productList}
              onRefresh={loadAdminData}
              onPrintOrder={setPrintingOrder}
              showToast={showToast}
              initialShowManualForm={openManualSaleOnOrders}
              onManualFormClosed={() => setOpenManualSaleOnOrders(false)}
            />
          )}

          {/* تب کاربران */}
          {activeTab === "users" && (
            <div className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-4 overflow-x-auto">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-bold text-[#7A3550] flex items-center gap-2">
                  <Users className="h-5 w-5 text-[#EF7FA3]" />
                  <span>کاربران ثبت‌نام‌شده ({toPersianDigits(users.length)})</span>
                </h2>
                <div className="flex items-center rounded-xl bg-[#FFF1F3] px-3 py-1.5 border border-[#FBDDE5] w-full sm:w-64">
                  <Search className="h-4 w-4 text-[#75646B] ml-2" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="جستجوی نام، یوزرنیم یا موبایل..."
                    className="w-full bg-transparent text-xs focus:outline-none"
                  />
                </div>
              </div>

              <table className="w-full text-right text-xs">
                <thead className="border-b border-[#FBDDE5] text-[#7A3550]">
                  <tr>
                    <th className="pb-3">نام و نام خانوادگی</th>
                    <th className="pb-3">نام کاربری</th>
                    <th className="pb-3">موبایل</th>
                    <th className="pb-3">تعداد سفارش</th>
                    <th className="pb-3">مجموع خرید</th>
                    <th className="pb-3">تاریخ عضویت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#FBDDE5]">
                  {users
                    .filter((u) => {
                      const q = userSearch.trim().toLowerCase();
                      if (!q) return true;
                      return `${u.fullName} ${u.username} ${u.phone}`
                        .toLowerCase()
                        .includes(q);
                    })
                    .map((u) => (
                      <tr key={u.id}>
                        <td className="py-3 font-bold text-[#7A3550]">
                          {u.fullName}
                        </td>
                        <td className="py-3" dir="ltr">
                          @{u.username}
                        </td>
                        <td className="py-3" dir="ltr">
                          {toPersianDigits(u.phone)}
                        </td>
                        <td className="py-3">
                          {toPersianDigits(u.orderCount)}
                        </td>
                        <td className="py-3 font-bold text-[#2E8B57]">
                          {formatPrice(u.totalSpent)}
                        </td>
                        <td className="py-3 text-[#75646B]">
                          {formatPersianDate(u.createdAt)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}

          {/* تنظیمات و بنرها */}
          {activeTab === "settings" && (
            <form
              onSubmit={handleSaveSettings}
              className="rounded-[24px] bg-[#FFF9F9] p-6 shadow-narmi border border-[#FBDDE5] space-y-6 max-w-3xl"
            >
              <h2 className="text-lg font-bold text-[#7A3550]">
                تنظیمات فروشگاه
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1">
                    آستانه ارسال رایگان (تومان)
                  </label>
                  <input
                    type="number"
                    value={freeShipping}
                    onChange={(e) => setFreeShipping(Number(e.target.value))}
                    className="w-full rounded-xl bg-[#FFF1F3] px-4 py-2.5 text-sm border border-[#FBDDE5]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">
                    هزینه ارسال ثابت (تومان)
                  </label>
                  <input
                    type="number"
                    value={shippingFee}
                    onChange={(e) => setShippingFee(Number(e.target.value))}
                    className="w-full rounded-xl bg-[#FFF1F3] px-4 py-2.5 text-sm border border-[#FBDDE5]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">
                    درصد تخفیف خرید اول (کد NARMI10)
                  </label>
                  <input
                    type="number"
                    value={firstDiscount}
                    onChange={(e) => setFirstDiscount(Number(e.target.value))}
                    className="w-full rounded-xl bg-[#FFF1F3] px-4 py-2.5 text-sm border border-[#FBDDE5]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">
                    مهلت تعویض (ساعت)
                  </label>
                  <input
                    type="number"
                    value={returnHours}
                    onChange={(e) => setReturnHours(Number(e.target.value))}
                    className="w-full rounded-xl bg-[#FFF1F3] px-4 py-2.5 text-sm border border-[#FBDDE5]"
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-[#FFF1F3]/70 p-4 border border-[#FBDDE5] flex flex-wrap items-center justify-between gap-3 text-xs">
                <p className="text-[#5A4A50]">
                  مدیریت بنرها، اسلایدر اول صفحه و بخش‌های صفحه اصلی اکنون در تب{" "}
                  <strong className="text-[#7A3550]">
                    «چیدمان صفحه اصلی و صفحات»
                  </strong>{" "}
                  انجام می‌شود.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab("home")}
                  className="rounded-xl bg-[#FBDDE5] px-4 py-2 font-bold text-[#7A3550] cursor-pointer"
                >
                  رفتن به چیدمان صفحه اصلی
                </button>
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-[#EF7FA3] px-6 py-3 text-sm font-bold text-white cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>ذخیره تنظیمات فروشگاه</span>
              </button>
            </form>
          )}
        </main>
      </div>

      {/* مودال چاپ فاکتور سفارش */}
      {printingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:static print:bg-white print:p-0">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[24px] bg-white p-6 shadow-2xl border border-[#FBDDE5] space-y-5 text-xs print:max-h-none print:shadow-none print:border-0">
            <div className="flex items-center justify-between border-b border-[#FBDDE5] pb-3 print:hidden">
              <h3 className="text-base font-bold text-[#7A3550]">
                پیش‌نمایش فاکتور و برچسب ارسال
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF7FA3] px-4 py-2 font-bold text-white cursor-pointer"
                >
                  <Printer className="h-4 w-4" />
                  <span>چاپ فاکتور</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPrintingOrder(null)}
                  className="rounded-xl bg-[#FFF1F3] p-2 text-[#7A3550] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-3">
                <div>
                  <h4 className="text-lg font-bold text-[#7A3550]">
                    فروشگاه اینترنتی نرمی‌شاپ
                  </h4>
                  <p className="text-[#75646B]">
                    فاکتور فروش و برچسب ارسال پستی
                  </p>
                </div>
                <div className="text-left space-y-1">
                  <p>
                    <strong>شماره سفارش:</strong> {printingOrder.orderNumber}
                  </p>
                  <p>
                    <strong>تاریخ:</strong>{" "}
                    {formatPersianDate(printingOrder.createdAt)}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[#FBDDE5] p-3.5 space-y-1">
                <p>
                  <strong>گیرنده:</strong> {printingOrder.customerName} |{" "}
                  <strong>تلفن:</strong>{" "}
                  <span dir="ltr">{toPersianDigits(printingOrder.phone)}</span>
                </p>
                <p>
                  <strong>نشانی کامل:</strong> {printingOrder.province}،{" "}
                  {printingOrder.city} — {printingOrder.address}
                </p>
                {printingOrder.postalCode && (
                  <p>
                    <strong>کد پستی:</strong>{" "}
                    {toPersianDigits(printingOrder.postalCode)}
                  </p>
                )}
              </div>

              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="border-b bg-[#FFF1F3] text-[#7A3550]">
                    <th className="p-2">ردیف</th>
                    <th className="p-2">شرح کالا</th>
                    <th className="p-2">تعداد</th>
                    <th className="p-2">قیمت واحد</th>
                    <th className="p-2">جمع کل</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {(printingOrder.items || []).map((it: any, idx: number) => (
                    <tr key={it.id}>
                      <td className="p-2">{toPersianDigits(idx + 1)}</td>
                      <td className="p-2">
                        {it.variant?.product?.title || "محصول"} (
                        {it.variant?.colorName} - سایز {it.variant?.size})
                      </td>
                      <td className="p-2">{toPersianDigits(it.quantity)}</td>
                      <td className="p-2">{formatPrice(it.unitPrice)}</td>
                      <td className="p-2 font-bold">
                        {formatPrice(it.unitPrice * it.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="border-t pt-3 space-y-1 text-left">
                <p>جمع کالاها: {formatPrice(printingOrder.subtotal)}</p>
                {printingOrder.discount > 0 && (
                  <p className="text-[#2E8B57]">
                    تخفیف: - {formatPrice(printingOrder.discount)}
                  </p>
                )}
                <p>
                  هزینه ارسال:{" "}
                  {printingOrder.shippingCost === 0
                    ? "رایگان"
                    : formatPrice(printingOrder.shippingCost)}
                </p>
                <p className="text-sm font-bold text-[#7A3550]">
                  مبلغ قابل پرداخت / پرداخت‌شده:{" "}
                  {formatPrice(printingOrder.total)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}