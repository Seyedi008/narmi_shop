"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { ProductItem } from "@/data/mockData";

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

interface CartContextType {
  items: CartItem[];
  wishlist: string[];
  isOpen: boolean;
  totalCount: number;
  subtotal: number;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (product: ProductItem, variantId: string, qty?: number) => Promise<void>;
  removeFromCart: (variantId: string) => void;
  updateQuantity: (variantId: string, qty: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  showToast: (msg: string) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("narmi_cart");
      const savedWish = localStorage.getItem("narmi_wishlist");
      if (savedCart) setItems(JSON.parse(savedCart));
      if (savedWish) setWishlist(JSON.parse(savedWish));
    } catch {
      // ignore
    }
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

    setItems((prev) => {
      const existing = prev.find((it) => it.variantId === variantId);
      if (existing) {
        const nextQty = Math.min(variant.stock, existing.quantity + qty);
        return prev.map((it) =>
          it.variantId === variantId ? { ...it, quantity: nextQty } : it
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          variantId,
          title: product.title,
          slug: product.slug,
          image: product.images[0] || "/images/logo.png",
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

  const clearCart = () => setItems([]);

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

  const totalCount = items.reduce((sum, it) => sum + it.quantity, 0);
  const subtotal = items.reduce((sum, it) => sum + it.price * it.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        wishlist,
        isOpen,
        totalCount,
        subtotal,
        openCart,
        closeCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        toggleWishlist,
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