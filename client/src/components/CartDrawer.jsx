import { useState } from "react";
import { X, Plus, Minus, Trash2, ShoppingBag, Tag, Truck, Check } from "lucide-react";
import { useCart } from "../context/CartContext.jsx";
import { formatPrice } from "../utils/format.js";

export default function CartDrawer({ navigate }) {
  const {
    drawerOpen,
    setDrawerOpen,
    items,
    updateQty,
    removeItem,
    subtotal,
    discount,
    tax,
    shipping,
    total,
    promoCode,
    promoValid,
    applyPromo,
    clearPromo,
    itemCount,
    shippingMethod,
    setShippingMethod,
    freeShippingThreshold,
    shippingRemaining,
  } = useCart();

  const [promoInput, setPromoInput] = useState("");
  const [promoMsg, setPromoMsg] = useState("");
  const [busy, setBusy] = useState(false);

  if (!drawerOpen) return null;

  async function handleApply() {
    if (!promoInput.trim()) return;
    setBusy(true);
    setPromoMsg("");
    const res = await applyPromo(promoInput.trim());
    setBusy(false);
    if (res.valid) {
      setPromoMsg(`Code applied — you saved ${formatPrice(res.discount_amount)}`);
      setPromoInput("");
    } else {
      setPromoMsg("Invalid or expired promo code");
    }
  }

  function checkout() {
    setDrawerOpen(false);
    navigate("/checkout");
  }

  const freeShippingProgress = Math.min(
    100,
    (Math.max(0, freeShippingThreshold - shippingRemaining) / freeShippingThreshold) * 100
  );

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
      <aside className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-cream-50 flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-cream-200">
          <h3 className="font-serif text-xl flex items-center gap-2">
            <ShoppingBag size={18} /> Your Cart {itemCount > 0 && `(${itemCount})`}
          </h3>
          <button onClick={() => setDrawerOpen(false)} className="btn-ghost p-1.5">
            <X size={20} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
            <ShoppingBag size={40} className="text-taupe-200 mb-3" />
            <p className="font-serif text-xl text-ink">Your cart is empty</p>
            <p className="text-sm text-taupe-500 mt-1">Discover timeless pieces for every occasion.</p>
            <button
              onClick={() => {
                setDrawerOpen(false);
                navigate("/bridal");
              }}
              className="btn-primary mt-5"
            >
              Shop Collections
            </button>
          </div>
        ) : (
          <>
            {/* Free shipping progress */}
            {shippingMethod === "shipping" && (
              <div className="px-5 py-3 bg-cream-100 border-b border-cream-200">
                {shippingRemaining > 0 ? (
                  <p className="text-xs text-taupe-600">
                    Add <span className="font-semibold text-gold-600">{formatPrice(shippingRemaining)}</span> for free shipping
                  </p>
                ) : (
                  <p className="text-xs text-emerald-700 flex items-center gap-1 font-medium">
                    <Check size={14} /> You qualify for free shipping!
                  </p>
                )}
                <div className="mt-1.5 h-1.5 bg-cream-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gold-500 transition-all"
                    style={{ width: `${freeShippingProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto scroll-thin px-5 py-4 space-y-4">
              {items.map((item) => (
                <div key={`${item.productId}-${item.size}-${item.color}`} className="flex gap-3">
                  <img
                    src={item.image_url || "/images/products/placeholder.svg"}
                    alt={item.name}
                    className="w-20 h-24 object-cover rounded-sm bg-cream-200 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-base text-ink leading-tight">{item.name}</p>
                    <p className="text-xs text-taupe-500 mt-0.5">
                      {item.size} · {item.color}
                    </p>
                    <p className="font-serif text-base text-ink mt-1">{formatPrice(item.price)}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="inline-flex items-center border border-taupe-200 rounded-sm">
                        <button
                          onClick={() => updateQty(item.productId, item.size, item.color, item.quantity - 1)}
                          className="p-1.5 hover:bg-cream-200"
                          aria-label="Decrease"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="px-3 text-sm font-medium">{item.quantity}</span>
                        <button
                          onClick={() => {
                            const max = item.stock ?? 99;
                            if (item.quantity < max)
                              updateQty(item.productId, item.size, item.color, item.quantity + 1);
                          }}
                          className="p-1.5 hover:bg-cream-200"
                          aria-label="Increase"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(item.productId, item.size, item.color)}
                        className="btn-ghost p-1.5 text-rose-500 hover:bg-rose-50"
                        aria-label="Remove"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <p className="font-serif text-sm text-taupe-700 shrink-0">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            {/* Promo + totals + checkout */}
            <div className="border-t border-cream-200 px-5 py-4 space-y-3 bg-cream-100">
              {/* Promo */}
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-taupe-400" />
                  <input
                    className="input pl-8 py-2"
                    placeholder="Promo code"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleApply()}
                  />
                </div>
                <button onClick={handleApply} disabled={busy || !promoInput.trim()} className="btn-outline px-3">
                  Apply
                </button>
              </div>
              {promoMsg && (
                <p className={`text-xs ${promoValid ? "text-emerald-700" : "text-rose-600"}`}>{promoMsg}</p>
              )}
              {promoValid && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-emerald-700 flex items-center gap-1">
                    <Check size={12} /> {promoCode} applied
                  </span>
                  <button onClick={clearPromo} className="text-taupe-500 hover:text-rose-500 underline">
                    Remove
                  </button>
                </div>
              )}

              {/* Shipping method */}
              <div className="flex gap-2">
                <button
                  onClick={() => setShippingMethod("shipping")}
                  className={`flex-1 flex items-center justify-center gap-1.5 rounded-sm border px-3 py-2 text-xs font-medium ${
                    shippingMethod === "shipping"
                      ? "border-gold-500 bg-gold-400/10 text-gold-600"
                      : "border-taupe-200 text-taupe-500"
                  }`}
                >
                  <Truck size={14} /> Ship
                </button>
                <button
                  onClick={() => setShippingMethod("pickup")}
                  className={`flex-1 flex items-center justify-center gap-1.5 rounded-sm border px-3 py-2 text-xs font-medium ${
                    shippingMethod === "pickup"
                      ? "border-gold-500 bg-gold-400/10 text-gold-600"
                      : "border-taupe-200 text-taupe-500"
                  }`}
                >
                  <ShoppingBag size={14} /> Pickup
                </button>
              </div>

              {/* Totals */}
              <div className="space-y-1 text-sm pt-1">
                <div className="flex justify-between text-taupe-600">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount</span>
                    <span>−{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-taupe-600">
                  <span>Tax (8%)</span>
                  <span>{formatPrice(tax)}</span>
                </div>
                <div className="flex justify-between text-taupe-600">
                  <span>Shipping</span>
                  <span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
                </div>
                <div className="flex justify-between font-serif text-lg text-ink pt-1 border-t border-cream-200 mt-1">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>

              <button onClick={checkout} className="btn-primary w-full">
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
