"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type CartCustomization = { groupId: string; optionId: string; quantity: number; groupName: string; optionName: string; unitPrice: number; available?: boolean };

export type CartItem = {
  id: string;
  name: string;
  vendorSlug: string;
  vendorId?: string;
  menuItemId?: string;
  vendorName: string;
  price: number;
  basePrice?: number;
  customizations?: CartCustomization[];
  image: string;
  quantity: number;
  specialInstructions?: string;
};

type CartContextValue = {
  items: CartItem[];
  vendorName: string | null;
  itemCount: number;
  subtotal: number;
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => boolean;
  setQuantity: (id: string, quantity: number) => void;
  setSpecialInstructions: (id: string, instructions: string) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY_PREFIX = "cravio-cart-v1";
type LiveMenuItem = { id: number | string; vendor_id: string; name: string; price: number; image_url: string | null; available: boolean; quantity: number | null; customization_groups?: Array<{id:string;name:string;options:Array<{id:string;name:string;price:number;available?:boolean}>}> };

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [storageKey, setStorageKey] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    const loadForUser = (userId: string | null) => {
      if (!active) return;
      const key = `${STORAGE_KEY_PREFIX}:${userId || "guest"}`;
      setReady(false);
      try {
        const saved = localStorage.getItem(key);
        const parsed: unknown = saved ? JSON.parse(saved) : [];
        const safeItems = Array.isArray(parsed)
          ? (parsed as CartItem[]).filter(item => Boolean(item && item.vendorId && item.menuItemId))
          : [];
        setItems(safeItems);
      } catch {
        localStorage.removeItem(key);
        setItems([]);
      }
      // Discard the old global cart key. It cannot be safely attributed to an account.
      localStorage.removeItem(STORAGE_KEY_PREFIX);
      setStorageKey(key);
      setReady(true);
    };

    const { data: authListener } = supabase.auth.onAuthStateChange((_event: string, session: { user: { id: string } } | null) => {
      loadForUser(session?.user.id ?? null);
    });

    void supabase.auth.getSession().then((result: { data: { session: { user: { id: string } } | null } }) => {
      loadForUser(result.data.session?.user.id ?? null);
    });

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (ready && storageKey) localStorage.setItem(storageKey, JSON.stringify(items));
  }, [items, ready, storageKey]);

  const addItem = useCallback((item: Omit<CartItem, "quantity"> & { quantity?: number }) => {
    if (!item.vendorId || (items.length && items[0].vendorId !== item.vendorId)) return false;
    const found = items.find(row => row.id === item.id);
    setItems(found
      ? items.map(row => row.id === item.id ? { ...row, quantity: row.quantity + (item.quantity || 1) } : row)
      : [...items, { ...item, quantity: item.quantity || 1 }]);
    return true;
  }, [items]);

  const setQuantity = useCallback((id: string, quantity: number) => {
    setItems(current => quantity <= 0
      ? current.filter(item => item.id !== id)
      : current.map(item => item.id === id ? { ...item, quantity } : item));
  }, []);

  const setSpecialInstructions = useCallback((id: string, instructions: string) => {
    setItems(current => current.map(item => item.id === id
      ? { ...item, specialInstructions: instructions.slice(0, 300) }
      : item));
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems(current => current.filter(item => item.id !== id));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const menuItemKey = items.map(item => item.menuItemId).filter(Boolean).sort().join(",");
  const cartVendorId = items[0]?.vendorId;

  // Keep persisted cart prices aligned with the live vendor catalogue.
  // Items that are deleted, hidden or sold out are removed from the cart.
  useEffect(() => {
    if (!ready || !menuItemKey || !cartVendorId) return;
    let active = true;
    const supabase = createClient();
    const itemIds = menuItemKey.split(",").filter(Boolean);

    const syncCart = async () => {
      const { data, error } = await supabase
        .from("menu_items")
        .select("id,vendor_id,name,price,image_url,available,quantity,customization_groups")
        .in("id", itemIds);
      if (error || !active) return;

      const liveRows = (data ?? []) as LiveMenuItem[];
      const liveItems = new Map<string, LiveMenuItem>(liveRows.map((item: LiveMenuItem) => [String(item.id), item]));
      setItems(current => current.flatMap(item => {
        if (item.vendorId !== cartVendorId) return [item];
        const live = liveItems.get(String(item.menuItemId));
        if (!live || live.available !== true || (live.quantity !== null && live.quantity <= 0)) return [];
        const customizations = (item.customizations || []).map((selected) => {
          const group = live.customization_groups?.find((entry) => entry.id === selected.groupId);
          const option = group?.options?.find((entry) => entry.id === selected.optionId);
          return option
            ? { ...selected, groupName: selected.groupName, optionName: option.name, unitPrice: option.price, available: option.available !== false }
            : { ...selected, available: false };
        });
        return [{
          ...item,
          name: live.name || item.name,
          basePrice: live.price,
          customizations,
          price: live.price + customizations.reduce((sum, option) => sum + option.unitPrice * option.quantity, 0),
          image: live.image_url || item.image,
        }];
      }));
    };

    void syncCart();
    const refreshTimer = window.setInterval(() => { void syncCart(); }, 30000);
    window.addEventListener("focus", syncCart);
    const channel = supabase
      .channel(`cart-menu-sync-${cartVendorId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "menu_items" }, () => {
        void syncCart();
      })
      .subscribe();

    return () => {
      active = false;
      window.clearInterval(refreshTimer);
      window.removeEventListener("focus", syncCart);
      void supabase.removeChannel(channel);
    };
  }, [ready, menuItemKey, cartVendorId]);

  const value = useMemo(() => ({
    items,
    vendorName: items[0]?.vendorName ?? null,
    itemCount: items.reduce((total, item) => total + item.quantity, 0),
    subtotal: items.reduce((total, item) => total + item.price * item.quantity, 0),
    addItem,
    setQuantity,
    setSpecialInstructions,
    removeItem,
    clearCart,
  }), [items, addItem, setQuantity, setSpecialInstructions, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
