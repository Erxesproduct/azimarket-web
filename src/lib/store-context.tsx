"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CartItem, LocalOrder, OrderStatusKey, Product } from "./types";

const CART_STORAGE_KEY = "azimarket_cart_v1";
const WISHLIST_STORAGE_KEY = "azimarket_wishlist_v1";
const ORDERS_STORAGE_KEY = "azimarket_orders_v1";

interface StoreContextValue {
  cart: CartItem[];
  wishlist: number[];
  orders: LocalOrder[];
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  toastMessage: string | null;
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  addToCart: (product: Product, quantity?: number, variant?: { id: string; name: string; price: number }) => void;
  updateQuantity: (productId: number, quantity: number, variantId?: string) => void;
  removeFromCart: (productId: number, variantId?: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: number) => void;
  isWishlisted: (productId: number) => boolean;
  placeOrder: (order: Omit<LocalOrder, "orderNumber" | "createdAt" | "status">) => LocalOrder;
  updateOrderStatus: (orderNumber: string, status: OrderStatusKey) => void;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function safeReadJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [orders, setOrders] = useState<LocalOrder[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      setCart(safeReadJson<CartItem[]>(CART_STORAGE_KEY, []));
      setWishlist(safeReadJson<number[]>(WISHLIST_STORAGE_KEY, []));
      setOrders(safeReadJson<LocalOrder[]>(ORDERS_STORAGE_KEY, []));
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore quota errors
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders, hydrated]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const addToCart = useCallback(
    (product: Product, quantity = 1, variant?: { id: string; name: string; price: number }) => {
      if (!product.inStock) {
        showToast("Уучлаарай, энэ бүтээгдэхүүн түр дууссан байна.");
        return;
      }
      const price = variant ? variant.price : product.price;
      const variantId = variant?.id;
      const variantName = variant?.name;

      setCart((prev) => {
        const idx = prev.findIndex(
          (item) => item.productId === product.id && (item.variantId || "") === (variantId || "")
        );
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            quantity: updated[idx].quantity + quantity,
          };
          return updated;
        }
        return [
          ...prev,
          {
            productId: product.id,
            variantId,
            variantName,
            name: product.name,
            price,
            compareAtPrice: product.compareAtPrice,
            image: product.thumbnail || product.images[0] || "/images/hero-azimarket.webp",
            quantity,
            sku: product.sku,
          },
        ];
      });
      showToast(`"${product.name.slice(0, 36)}" сагсанд нэмэгдлээ`);
      setIsCartOpen(true);
    },
    [showToast]
  );

  const updateQuantity = useCallback((productId: number, quantity: number, variantId?: string) => {
    setCart((prev) => {
      if (quantity <= 0) {
        return prev.filter(
          (item) => !(item.productId === productId && (item.variantId || "") === (variantId || ""))
        );
      }
      return prev.map((item) =>
        item.productId === productId && (item.variantId || "") === (variantId || "")
          ? { ...item, quantity }
          : item
      );
    });
  }, []);

  const removeFromCart = useCallback((productId: number, variantId?: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && (item.variantId || "") === (variantId || ""))
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId: number) => {
      setWishlist((prev) => {
        if (prev.includes(productId)) {
          showToast("Хадгалсан жагсаалтаас хаслаа");
          return prev.filter((id) => id !== productId);
        }
        showToast("Хадгалсан жагсаалтад нэмлээ");
        return [...prev, productId];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback((productId: number) => wishlist.includes(productId), [wishlist]);

  const placeOrder = useCallback(
    (payload: Omit<LocalOrder, "orderNumber" | "createdAt" | "status">): LocalOrder => {
      const stamp = new Date();
      const rand = Math.floor(1000 + Math.random() * 9000);
      const orderNumber = `AZ-${stamp.getFullYear().toString().slice(-2)}${String(
        stamp.getMonth() + 1
      ).padStart(2, "0")}${String(stamp.getDate()).padStart(2, "0")}-${rand}`;

      const newOrder: LocalOrder = {
        ...payload,
        orderNumber,
        createdAt: stamp.toISOString(),
        status: "pending_payment",
      };

      setOrders((prev) => [newOrder, ...prev]);
      setCart([]);
      setIsCartOpen(false);
      return newOrder;
    },
    []
  );

  const updateOrderStatus = useCallback((orderNumber: string, status: OrderStatusKey) => {
    setOrders((prev) =>
      prev.map((o) => (o.orderNumber === orderNumber ? { ...o, status } : o))
    );
  }, []);

  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.price * item.quantity, 0),
    [cart]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      cart,
      wishlist,
      orders,
      cartCount,
      cartSubtotal,
      isCartOpen,
      isSearchOpen,
      toastMessage,
      openCart: () => setIsCartOpen(true),
      closeCart: () => setIsCartOpen(false),
      openSearch: () => setIsSearchOpen(true),
      closeSearch: () => setIsSearchOpen(false),
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      placeOrder,
      updateOrderStatus,
      showToast,
    }),
    [
      cart,
      wishlist,
      orders,
      cartCount,
      cartSubtotal,
      isCartOpen,
      isSearchOpen,
      toastMessage,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      placeOrder,
      updateOrderStatus,
      showToast,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
