import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api } from "../api/client.js";

const CartContext = createContext(null);

const TAX_RATE = 0.08;
const SHIPPING_FLAT = 12;
const FREE_SHIPPING_THRESHOLD = 250;

const STORAGE_KEY = "boutique_cart_v1";

function loadStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function itemKey(productId, size, color) {
  return `${productId}__${size}__${color}`;
}

export function CartProvider({ children }) {
  const stored = loadStored();
  const [items, setItems] = useState(stored?.items || []);
  const [shippingMethod, setShippingMethod] = useState(stored?.shippingMethod || "shipping");
  const [promoCode, setPromoCode] = useState(stored?.promoCode || "");
  const [promoDiscount, setPromoDiscount] = useState(stored?.promoDiscount || 0);
  const [promoValid, setPromoValid] = useState(stored?.promoValid || false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Persist whenever cart state changes.
  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ items, shippingMethod, promoCode, promoDiscount, promoValid })
    );
  }, [items, shippingMethod, promoCode, promoDiscount, promoValid]);

  const addItem = useCallback((product, size, color, quantity, stock) => {
    setItems((prev) => {
      const k = itemKey(product.id, size, color);
      const existing = prev.find((i) => itemKey(i.productId, i.size, i.color) === k);
      const maxQty = stock ?? 99;
      if (existing) {
        return prev.map((i) =>
          itemKey(i.productId, i.size, i.color) === k
            ? { ...i, quantity: Math.min(i.quantity + quantity, maxQty) }
            : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          image_url: product.image_url,
          size,
          color,
          quantity: Math.min(quantity, maxQty),
          stock,
        },
      ];
    });
    setDrawerOpen(true);
  }, []);

  const updateQty = useCallback((productId, size, color, quantity) => {
    setItems((prev) =>
      prev
        .map((i) =>
          i.productId === productId && i.size === size && i.color === color
            ? { ...i, quantity: Math.max(0, quantity) }
            : i
        )
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((productId, size, color) => {
    setItems((prev) =>
      prev.filter(
        (i) => !(i.productId === productId && i.size === size && i.color === color)
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setPromoCode("");
    setPromoDiscount(0);
    setPromoValid(false);
  }, []);

  const applyPromo = useCallback(async (code) => {
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    if (!code || subtotal <= 0) {
      setPromoCode("");
      setPromoDiscount(0);
      setPromoValid(false);
      return { valid: false };
    }
    try {
      const res = await api.validatePromo(code, subtotal);
      if (res.valid) {
        setPromoCode(res.code);
        setPromoDiscount(res.discount_amount);
        setPromoValid(true);
      } else {
        setPromoCode("");
        setPromoDiscount(0);
        setPromoValid(false);
      }
      return res;
    } catch (err) {
      setPromoCode("");
      setPromoDiscount(0);
      setPromoValid(false);
      return { valid: false, error: err.message };
    }
  }, [items]);

  const clearPromo = useCallback(() => {
    setPromoCode("");
    setPromoDiscount(0);
    setPromoValid(false);
  }, []);

  // Recompute totals with the same formula as the server.
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const discount = promoDiscount;
  const afterDiscount = Math.max(0, subtotal - discount);
  const tax = Math.round(afterDiscount * TAX_RATE * 100) / 100;
  const shipping =
    shippingMethod === "pickup"
      ? 0
      : afterDiscount >= FREE_SHIPPING_THRESHOLD || afterDiscount === 0
      ? 0
      : SHIPPING_FLAT;
  const total = Math.round((afterDiscount + tax + shipping) * 100) / 100;
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);

  const value = {
    items,
    addItem,
    updateQty,
    removeItem,
    clearCart,
    shippingMethod,
    setShippingMethod,
    promoCode,
    promoDiscount,
    promoValid,
    applyPromo,
    clearPromo,
    drawerOpen,
    setDrawerOpen,
    subtotal,
    discount,
    tax,
    shipping,
    total,
    itemCount,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    shippingRemaining: Math.max(0, FREE_SHIPPING_THRESHOLD - afterDiscount),
  };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
