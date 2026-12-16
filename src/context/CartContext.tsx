"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { PRODUCTS, STORE_CONFIG, ProductItem, ProductVariantItem } from "@/data/mockData";

export interface CartItem {
  variantId: string;
  product: ProductItem;
  variant: ProductVariantItem;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  wishlist: string[];
  isCartOpen: boolean;
  discountCode: string;
  discountAmount: number;
  subtotal: number;
  shippingCost: number;
  total: number;
  totalCount: number;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (product: ProductItem, variantId: string, qty?: number) => void;
  updateQuantity: (variantId: string, delta: number) => void;
  removeItem: (variantId: string) => void;
  applyDiscount: (code: string) => boolean;
  toggleWishlist: (productId: string) => void;
  clearCart: () => void;
  showToast: (msg: string) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [discountCode, setDiscountCode] = useState("");
  const [discountPct, setDiscountPct] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // بارگذاری اولیه از localStorage
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("narmi_cart");
      const savedWish = localStorage.getItem("narmi_wishlist");
      if (savedCart) setItems(JSON.parse(savedCart));
      if (savedWish) setWishlist(JSON.parse(savedWish));
    } catch {
      // ignore storage errors
    }
  }, []);

  // ذخیره خودکار در localStorage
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

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const addToCart = (product: ProductItem, variantId: string, qty = 1) => {
    const variant = product.variants.find((v) => v.id === variantId);
    if (!variant) return;

    setItems((prev) => {
      const existing = prev.find((item) => item.variantId === variantId);
      if (existing) {
        return prev.map((item) =>
          item.variantId === variantId
            ? { ...item, quantity: Math.min(item.quantity + qty, variant.stock) }
            : item
        );
      }
      return [...prev, { variantId, product, variant, quantity: qty }];
    });

    showToast(`«${product.title}» به سبد خرید اضافه شد 💕`);
    setIsCartOpen(true);
  };

  const updateQuantity = (variantId: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.variantId !== variantId) return item;
          const nextQty = item.quantity + delta;
          if (nextQty <= 0) return null;
          return { ...item, quantity: Math.min(nextQty, item.variant.stock) };
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const removeItem = (variantId: string) => {
    setItems((prev) => prev.filter((item) => item.variantId !== variantId));
    showToast("کالا از سبد خرید حذف شد");
  };

  const applyDiscount = (code: string): boolean => {
    const normalized = code.trim().toUpperCase();
    if (normalized === "NARMI10" || normalized === "WELCOME") {
      setDiscountCode(normalized);
      setDiscountPct(STORE_CONFIG.firstOrderDiscountPct);
      showToast(`کد تخفیف ${STORE_CONFIG.firstOrderDiscountPct}٪ با موفقیت اعمال شد ✨`);
      return true;
    }
    showToast("کد تخفیف وارد شده معتبر نیست");
    return false;
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      showToast(exists ? "از علاقه‌مندی‌ها حذف شد" : "به علاقه‌مندی‌ها اضافه شد ❤️");
      return next;
    });
  };

  const clearCart = () => {
    setItems([]);
    setDiscountCode("");
    setDiscountPct(0);
  };

  const subtotal = items.reduce(
    (sum, item) => sum + item.variant.price * item.quantity,
    0
  );
  const discountAmount = Math.round((subtotal * discountPct) / 100);
  const shippingCost =
    subtotal === 0 || subtotal >= STORE_CONFIG.freeShippingThreshold
      ? 0
      : STORE_CONFIG.shippingCost;
  const total = Math.max(0, subtotal - discountAmount + shippingCost);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        wishlist,
        isCartOpen,
        discountCode,
        discountAmount,
        subtotal,
        shippingCost,
        total,
        totalCount,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        addToCart,
        updateQuantity,
        removeItem,
        applyDiscount,
        toggleWishlist,
        clearCart,
        showToast,
      }}
    >
      {children}

      {/* اعلان Toast سراسری */}
      {toastMsg && (
        <div className="fixed bottom-5 left-5 z-[60] rounded-2xl bg-[#7A3550] px-5 py-3.5 text-sm font-semibold text-white shadow-xl transition-all">
          {toastMsg}
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}

export interface OrderRecord {
  id: string;
  date: string;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  items: CartItem[];
  total: number;
  status: "ثبت سفارش" | "در حال آماده سازی" | "تحویل به پست" | "تحویل شده";
  trackingCode?: string;
}

