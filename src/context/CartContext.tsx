"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { ProductItem, STORE_CONFIG } from "@/data/mockData";

export interface CartItem {
  productId: string;
  variantId: string;
  title: string;
  slug: string;
  image: string;
  colorName: string;
  size: string;
  price: number;
  quantity: number;
  stock: number;
}

export interface StoreSettingsState {
  freeShippingThreshold: number;
  shippingCost: number;
  firstOrderDiscountPct: number;
  returnWindowHours: number;
}

interface CartContextType {
  items: CartItem[];
  wishlist: string[];
  isOpen: boolean;
  totalCount: number;
  subtotal: number;
  discountCode: string;
  discountApplied: boolean;
  discountAmount: number;
  storeSettings: StoreSettingsState;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (product: ProductItem, variantId: string, qty?: number) => Promise<void>;
  removeFromCart: (variantId: string) => void;
  updateQuantity: (variantId: string, qty: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  applyDiscountCode: (code: string) => Promise<boolean>;
  clearDiscountCode: () => void;
  showToast: (msg: string) => void;
}

const DEFAULT_SETTINGS: StoreSettingsState = {
  freeShippingThreshold: STORE_CONFIG.freeShippingThreshold,
  shippingCost: STORE_CONFIG.shippingCost,
  firstOrderDiscountPct: STORE_CONFIG.firstOrderDiscountPct,
  returnWindowHours: STORE_CONFIG.returnWindowHours,
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [discountCode, setDiscountCode] = useState<string>("");
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [storeSettings, setStoreSettings] =
    useState<StoreSettingsState>(DEFAULT_SETTINGS);
  const [isOpen, setIsOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    let localCart: CartItem[] = [];
    let localWish: string[] = [];
    try {
      const savedCart = localStorage.getItem("narmi_cart");
      const savedWish = localStorage.getItem("narmi_wishlist");
      const savedDiscount = localStorage.getItem("narmi_discount_code");
      if (savedCart) localCart = JSON.parse(savedCart);
      if (savedWish) localWish = JSON.parse(savedWish);
      if (savedCart) setItems(localCart);
      if (savedWish) setWishlist(localWish);
      if (savedDiscount) setDiscountCode(savedDiscount);
    } catch {
      // ignore
    }

    fetch("/api/settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.freeShippingThreshold === "number") {
          setStoreSettings({
            freeShippingThreshold: data.freeShippingThreshold,
            shippingCost: data.shippingCost,
            firstOrderDiscountPct: data.firstOrderDiscountPct,
            returnWindowHours: data.returnWindowHours,
          });
        }
      })
      .catch(() => {});

    // همگام‌سازی سبد خرید و علاقه‌مندی با دیتابیس برای کاربران لاگین‌شده
    Promise.all([
      fetch("/api/cart").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/wishlist").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(async ([cartData, wishData]) => {
        if (cartData?.authenticated) {
          setIsAuthenticated(true);
          if (
            Array.isArray(cartData.items) &&
            cartData.items.length === 0 &&
            localCart.length > 0
          ) {
            const syncRes = await fetch("/api/cart", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ action: "sync", items: localCart }),
            });
            if (syncRes.ok) {
              const synced = await syncRes.json();
              if (Array.isArray(synced.items)) setItems(synced.items);
            }
          } else if (Array.isArray(cartData.items)) {
            setItems(cartData.items);
          }
        }

        if (wishData?.authenticated) {
          if (localWish.length > 0) {
            const syncW = await fetch("/api/wishlist", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ action: "sync", productIds: localWish }),
            });
            if (syncW.ok) {
              const synced = await syncW.json();
              if (Array.isArray(synced.wishlist)) setWishlist(synced.wishlist);
            }
          } else if (Array.isArray(wishData.wishlist)) {
            setWishlist(wishData.wishlist);
          }
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("narmi_cart", JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem("narmi_wishlist", JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      if (discountCode) {
        localStorage.setItem("narmi_discount_code", discountCode);
      } else {
        localStorage.removeItem("narmi_discount_code");
      }
    } catch {
      // ignore
    }
  }, [discountCode]);

  const subtotal = items.reduce((sum, it) => sum + it.price * it.quantity, 0);

  // اعتبارسنجی مجدد کد تخفیف هنگام تغییر جمع سبد خرید
  useEffect(() => {
    if (!discountCode || subtotal <= 0) {
      setDiscountAmount(0);
      return;
    }

    fetch(
      `/api/coupons?code=${encodeURIComponent(discountCode)}&subtotal=${subtotal}`
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.valid) {
          setDiscountAmount(Number(data.discountAmount) || 0);
        } else {
          setDiscountAmount(0);
          setDiscountCode("");
        }
      })
      .catch(() => {});
  }, [discountCode, subtotal]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3000);
  }, []);

  const openCart = () => setIsOpen(true);
  const closeCart = () => setIsOpen(false);

  const addToCart = async (
    product: ProductItem,
    variantId: string,
    qty = 1
  ) => {
    try {
      const authRes = await fetch("/api/auth");
      const authData = authRes.ok ? await authRes.json() : null;
      if (!authData?.user) {
        showToast("لطفاً ابتدا وارد حساب کاربری خود شوید 💕");
        window.location.href = "/account?tab=login";
        return;
      }
      setIsAuthenticated(true);
    } catch {
      showToast("لطفاً ابتدا وارد حساب کاربری خود شوید 💕");
      window.location.href = "/account?tab=login";
      return;
    }

    const variant = product.variants.find((v) => v.id === variantId);
    if (!variant || variant.stock <= 0) {
      showToast("این محصول در حال حاضر ناموجود است");
      return;
    }

    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variantId, quantity: qty }),
    });
    const data = await res.json().catch(() => null);
    if (res.ok && Array.isArray(data?.items)) {
      setItems(data.items);
      showToast("به سبد خرید اضافه شد 🛍️");
      setIsOpen(true);
    } else {
      showToast(data?.error || "خطا در افزودن به سبد خرید");
    }
  };

  const removeFromCart = (variantId: string) => {
    setItems((prev) => prev.filter((it) => it.variantId !== variantId));
    if (isAuthenticated) {
      fetch(`/api/cart?variantId=${encodeURIComponent(variantId)}`, {
        method: "DELETE",
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (Array.isArray(data?.items)) setItems(data.items);
        })
        .catch(() => {});
    }
  };

  const updateQuantity = (variantId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(variantId);
      return;
    }
    setItems((prev) =>
      prev.map((it) =>
        it.variantId === variantId
          ? { ...it, quantity: Math.min(it.stock, qty) }
          : it
      )
    );
    if (isAuthenticated) {
      fetch("/api/cart", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variantId, quantity: qty }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (Array.isArray(data?.items)) setItems(data.items);
        })
        .catch(() => {});
    }
  };

  const clearCart = () => {
    setItems([]);
    setDiscountCode("");
    setDiscountAmount(0);
    if (isAuthenticated) {
      fetch("/api/cart?clear=1", { method: "DELETE" }).catch(() => {});
    }
  };

  const toggleWishlist = (productId: string) => {
    if (isAuthenticated) {
      fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (Array.isArray(data?.wishlist)) {
            setWishlist(data.wishlist);
            showToast(
              data.added
                ? "به علاقه‌مندی‌ها اضافه شد 💕"
                : "از لیست علاقه‌مندی‌ها حذف شد"
            );
          }
        })
        .catch(() => {});
      return;
    }

    setWishlist((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        showToast("از لیست علاقه‌مندی‌ها حذف شد");
        return prev.filter((id) => id !== productId);
      }
      showToast("به علاقه‌مندی‌ها اضافه شد 💕");
      return [...prev, productId];
    });
  };

  const applyDiscountCode = async (rawCode: string): Promise<boolean> => {
    const clean = rawCode.trim().toUpperCase();
    if (!clean) {
      setDiscountCode("");
      setDiscountAmount(0);
      showToast("کد تخفیف را وارد کنید");
      return false;
    }

    try {
      const res = await fetch(
        `/api/coupons?code=${encodeURIComponent(clean)}&subtotal=${subtotal}`
      );
      const data = await res.json();
      if (res.ok && data?.valid) {
        setDiscountCode(data.code);
        setDiscountAmount(Number(data.discountAmount) || 0);
        showToast(data.message || "کد تخفیف با موفقیت اعمال شد 🎉");
        return true;
      }
      setDiscountCode("");
      setDiscountAmount(0);
      showToast(data?.message || "کد تخفیف معتبر نیست");
      return false;
    } catch {
      showToast("خطا در بررسی کد تخفیف");
      return false;
    }
  };

  const clearDiscountCode = () => {
    setDiscountCode("");
    setDiscountAmount(0);
  };

  const totalCount = items.reduce((sum, it) => sum + it.quantity, 0);
  const discountApplied = Boolean(discountCode) && discountAmount > 0 && subtotal > 0;

  return (
    <CartContext.Provider
      value={{
        items,
        wishlist,
        isOpen,
        totalCount,
        subtotal,
        discountCode,
        discountApplied,
        discountAmount,
        storeSettings,
        openCart,
        closeCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        toggleWishlist,
        applyDiscountCode,
        clearDiscountCode,
        showToast,
      }}
    >
      {children}
      {toastMsg && (
        <div className="fixed bottom-20 lg:bottom-5 left-1/2 -translate-x-1/2 z-[100] rounded-2xl bg-[#7A3550] px-5 py-3 text-xs font-bold text-white shadow-2xl border border-[#FBDDE5]/40 whitespace-nowrap animate-narmi-toast">
          {toastMsg}
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
