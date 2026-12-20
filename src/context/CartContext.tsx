"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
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
  applyDiscountCode: (code: string) => boolean;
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
  const [discountCode, setDiscountCode] = useState<string>("");
  const [storeSettings, setStoreSettings] =
    useState<StoreSettingsState>(DEFAULT_SETTINGS);
  const [isOpen, setIsOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("narmi_cart");
      const savedWish = localStorage.getItem("narmi_wishlist");
      const savedDiscount = localStorage.getItem("narmi_discount_code");
      if (savedCart) setItems(JSON.parse(savedCart));
      if (savedWish) setWishlist(JSON.parse(savedWish));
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

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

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

    const uniqueModels = Array.from(
      new Set(product.variants.map((v) => v.colorName))
    );
    const modelIdx = uniqueModels.indexOf(variant.colorName);
    const variantImage =
      (modelIdx >= 0 && product.images[modelIdx]) ||
      product.images[0] ||
      "/images/logo.png";

    setItems((prev) => {
      const existing = prev.find((it) => it.variantId === variantId);
      if (existing) {
        const nextQty = Math.min(variant.stock, existing.quantity + qty);
        return prev.map((it) =>
          it.variantId === variantId
            ? {
                ...it,
                quantity: nextQty,
                price: variant.price,
                stock: variant.stock,
                image: variantImage,
              }
            : it
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          variantId,
          title: product.title,
          slug: product.slug,
          image: variantImage,
          colorName: variant.colorName,
          size: variant.size,
          price: variant.price,
          quantity: Math.min(variant.stock, qty),
          stock: variant.stock,
        },
      ];
    });

    showToast("به سبد خرید اضافه شد 🛍️");
    setIsOpen(true);
  };

  const removeFromCart = (variantId: string) => {
    setItems((prev) => prev.filter((it) => it.variantId !== variantId));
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
  };

  const clearCart = () => {
    setItems([]);
    setDiscountCode("");
  };

  const toggleWishlist = (productId: string) => {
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

  const applyDiscountCode = (rawCode: string): boolean => {
    const code = rawCode.trim().toUpperCase();
    if (code === "NARMI10") {
      setDiscountCode("NARMI10");
      showToast("کد تخفیف با موفقیت اعمال شد 🎉");
      return true;
    }
    setDiscountCode("");
    showToast("کد تخفیف معتبر نیست");
    return false;
  };

  const clearDiscountCode = () => setDiscountCode("");

  const totalCount = items.reduce((sum, it) => sum + it.quantity, 0);
  const subtotal = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
  const discountApplied = discountCode === "NARMI10" && subtotal > 0;
  const discountAmount = discountApplied
    ? Math.round((subtotal * storeSettings.firstOrderDiscountPct) / 100)
    : 0;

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
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[100] rounded-2xl bg-[#7A3550] px-5 py-3 text-xs font-bold text-white shadow-2xl border border-[#FBDDE5]/40 whitespace-nowrap">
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
