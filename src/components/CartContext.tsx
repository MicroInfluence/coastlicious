"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { MenuCategory } from "@/lib/seed-data";

export interface CartItem {
  menuItemId: number;
  slug: string;
  name: string;
  category: MenuCategory;
  priceNgn: number;
  imageUrl: string;
  quantity: number;
}

export interface RecentOrderEntry {
  trackingCode: string;
  totalNgn: number;
  fulfillmentType: "pickup" | "delivery" | "in_shop";
  createdAt: string;
  items?: Array<{ menuItemId: number; quantity: number }>;
}

interface CartContextValue {
  items: CartItem[];
  isDrawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (menuItemId: number, quantity: number) => void;
  removeItem: (menuItemId: number) => void;
  clearCart: () => void;
  totalCount: number;
  subtotalNgn: number;
  recentOrders: RecentOrderEntry[];
  saveRecentOrder: (entry: RecentOrderEntry) => void;
}

const CART_STORAGE_KEY = "coast_cart_v1";
const RECENT_ORDERS_KEY = "coast_recent_orders";

const CartContext = createContext<CartContextValue | null>(null);

const emptySubscribe = () => () => {};

function readStoredCart(): CartItem[] {
  try {
    const rawCart = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!rawCart) return [];
    const parsed = JSON.parse(rawCart) as CartItem[];
    return Array.isArray(parsed)
      ? parsed.filter((i) => i && typeof i.menuItemId === "number" && i.quantity > 0)
      : [];
  } catch {
    return [];
  }
}

function readStoredOrders(): RecentOrderEntry[] {
  try {
    const rawOrders = window.localStorage.getItem(RECENT_ORDERS_KEY);
    if (!rawOrders) return [];
    const parsedOrders = JSON.parse(rawOrders) as RecentOrderEntry[];
    return Array.isArray(parsedOrders) ? parsedOrders.slice(0, 8) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [itemsState, setItemsState] = useState<CartItem[] | null>(null);
  const [recentOrdersState, setRecentOrdersState] = useState<RecentOrderEntry[] | null>(null);
  const [isDrawerOpen, setDrawerOpen] = useState(false);

  const items = !isClient ? [] : itemsState ?? readStoredCart();
  const recentOrders = !isClient ? [] : recentOrdersState ?? readStoredOrders();

  useEffect(() => {
    if (!isClient || itemsState === null) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(itemsState));
    } catch {
      // Ignore storage quota errors
    }
  }, [isClient, itemsState]);

  const addItem = useCallback((item: Omit<CartItem, "quantity">, quantity = 1) => {
    setItemsState((prev) => {
      const base = prev ?? readStoredCart();
      const existing = base.find((i) => i.menuItemId === item.menuItemId);
      if (existing) {
        return base.map((i) =>
          i.menuItemId === item.menuItemId
            ? { ...i, quantity: Math.min(25, i.quantity + quantity) }
            : i
        );
      }
      return [...base, { ...item, quantity: Math.min(25, Math.max(1, quantity)) }];
    });
  }, []);

  const updateQuantity = useCallback((menuItemId: number, quantity: number) => {
    setItemsState((prev) => {
      const base = prev ?? readStoredCart();
      if (quantity <= 0) {
        return base.filter((i) => i.menuItemId !== menuItemId);
      }
      return base.map((i) =>
        i.menuItemId === menuItemId ? { ...i, quantity: Math.min(25, quantity) } : i
      );
    });
  }, []);

  const removeItem = useCallback((menuItemId: number) => {
    setItemsState((prev) => {
      const base = prev ?? readStoredCart();
      return base.filter((i) => i.menuItemId !== menuItemId);
    });
  }, []);

  const clearCart = useCallback(() => {
    setItemsState([]);
  }, []);

  const saveRecentOrder = useCallback((entry: RecentOrderEntry) => {
    setRecentOrdersState((prev) => {
      const base = prev ?? readStoredOrders();
      const filtered = base.filter((o) => o.trackingCode !== entry.trackingCode);
      const next = [entry, ...filtered].slice(0, 8);
      try {
        window.localStorage.setItem(RECENT_ORDERS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalNgn = items.reduce((sum, item) => sum + item.priceNgn * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        isDrawerOpen,
        setDrawerOpen,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        totalCount,
        subtotalNgn,
        recentOrders,
        saveRecentOrder,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
