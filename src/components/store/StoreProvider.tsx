"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { PENDING_KEY } from "./pending";
import { MAX_QTY } from "@/lib/pricing";

export type Consent = "accepted" | "declined" | null;

export type CartItem = { id: number; qty: number };

type Store = {
  /** From the admin's settings. */
  whatsapp: string;
  ready: boolean;
  userName: string | null;
  cart: CartItem[];
  /** Adds to what is already in the cart. */
  addToCart: (id: number, qty: number) => void;
  setQty: (id: number, qty: number) => void;
  removeFromCart: (id: number) => void;
  clearCart: () => void;
  onLogin: (firstName: string) => void;
  logout: () => Promise<void>;
  consent: Consent;
  setConsent: (c: Exclude<Consent, null>) => void;
};

const Ctx = createContext<Store | null>(null);
const CART_KEY = "bow_shop_cart";
const CONSENT_KEY = "bow_cookie_consent";

const getLS = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const setLS = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* storage unavailable */
  }
};

const readNameCookie = () => {
  const m = document.cookie.match(/(?:^|;\s*)bow_uname=([^;]+)/);
  return m ? decodeURIComponent(decodeURIComponent(m[1])) : null;
};

const valid = (i: unknown): i is CartItem => {
  const { id, qty } = (i ?? {}) as Partial<CartItem>;
  return Number.isInteger(id) && Number.isInteger(qty) && qty! >= 1 && qty! <= MAX_QTY;
};

const safeLoad = (): CartItem[] => {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(valid) : [];
  } catch {
    return [];
  }
};

const safeSave = (items: CartItem[]) => {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  } catch {
    /* storage unavailable – cart stays in memory */
  }
};

export function StoreProvider({ whatsapp, children }: { whatsapp: string; children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [consent, setConsentState] = useState<Consent>(null);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- hydrate client-only state (cookie + localStorage) */
    setUserName(readNameCookie());
    setCart(safeLoad());
    const c = getLS(CONSENT_KEY);
    if (c) {
      try {
        const v = (JSON.parse(c) as { value?: Consent }).value;
        if (v === "accepted" || v === "declined") setConsentState(v);
      } catch {
        /* ignore malformed */
      }
    }
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
    const onStorage = (e: StorageEvent) => e.key === CART_KEY && setCart(safeLoad());
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const update = useCallback((fn: (prev: CartItem[]) => CartItem[]) => {
    setCart((prev) => {
      const next = fn(prev);
      safeSave(next);
      return next;
    });
  }, []);

  const addToCart = useCallback(
    (id: number, qty: number) =>
      update((prev) =>
        prev.some((i) => i.id === id)
          ? prev.map((i) => (i.id === id ? { id, qty: Math.min(MAX_QTY, i.qty + qty) } : i))
          : [...prev, { id, qty }],
      ),
    [update],
  );
  const setQty = useCallback(
    (id: number, qty: number) => update((prev) => prev.map((i) => (i.id === id ? { id, qty: Math.min(MAX_QTY, Math.max(1, qty)) } : i))),
    [update],
  );
  const removeFromCart = useCallback((id: number) => update((prev) => prev.filter((i) => i.id !== id)), [update]);
  const clearCart = useCallback(() => update(() => []), [update]);
  const onLogin = useCallback(
    (firstName: string) => {
      setUserName(firstName);
      // Add the item a guest picked before being asked to log in.
      try {
        const raw = sessionStorage.getItem(PENDING_KEY);
        sessionStorage.removeItem(PENDING_KEY);
        if (raw) {
          const item: unknown = JSON.parse(raw);
          if (valid(item)) addToCart(item.id, item.qty);
        }
      } catch {
        /* ignore */
      }
    },
    [addToCart],
  );

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    setUserName(null);
    update(() => []);
  }, [update]);

  const setConsent = useCallback((c: Exclude<Consent, null>) => {
    setConsentState(c);
    setLS(CONSENT_KEY, JSON.stringify({ value: c, at: new Date().toISOString() }));
    // Analytics / marketing scripts can listen for this and load only when accepted.
    window.dispatchEvent(new CustomEvent("bow:consent", { detail: c }));
  }, []);

  const value = useMemo(
    () => ({ whatsapp, ready, userName, cart, addToCart, setQty, removeFromCart, clearCart, onLogin, logout, consent, setConsent }),
    [whatsapp, ready, userName, cart, addToCart, setQty, removeFromCart, clearCart, onLogin, logout, consent, setConsent],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}
