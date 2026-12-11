import { useState } from "react";
import {
  Truck,
  Store,
  CreditCard,
  Check,
  ChevronLeft,
  Lock,
  Loader2,
  ShoppingBag,
} from "lucide-react";
import { useCart } from "../../context/CartContext.jsx";
import { api } from "../../api/client.js";
import { EmptyState } from "../../components/ui.jsx";
import { formatPrice } from "../../utils/format.js";

const STEPS = [
  { id: "shipping", label: "Delivery" },
  { id: "details", label: "Your Details" },
  { id: "payment", label: "Payment" },
];

export default function Checkout({ navigate }) {
  const {
    items,
    subtotal,
    discount,
    tax,
    shipping,
    total,
    promoCode,
    shippingMethod,
    setShippingMethod,
    clearCart,
    itemCount,
  } = useCart();

  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    customer_name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zip: "",
    cardName: "",
    cardNumber: "",
    cardExpiry: "",
    cardCvc: "",
  });
  const [errors, setErrors] = useState({});
  const [placing, setPlacing] = useState(false);
  const [orderError, setOrderError] = useState("");

  function set(k, v) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  if (items.length === 0 && !placing) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Your cart is empty"
        subtitle="Add a piece you love before checking out."
        action={<button onClick={() => navigate("/bridal")} className="btn-primary">Shop the collection</button>}
      />
    );
  }

  function validateStep(s) {
    const e = {};
    if (s === 0 && shippingMethod === "shipping") {
      if (!form.address) e.address = "Required";
      if (!form.city) e.city = "Required";
      if (!form.state) e.state = "Required";
      if (!form.zip) e.zip = "Required";
    }
    if (s === 1) {
      if (!form.customer_name) e.customer_name = "Required";
      if (!form.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) e.email = "Valid email required";
      if (!form.phone) e.phone = "Required";
    }
    if (s === 2) {
      if (!form.cardName) e.cardName = "Required";
      if (!form.cardNumber || form.cardNumber.replace(/\s/g, "").length < 15)
        e.cardNumber = "Enter a valid card number";
      if (!form.cardExpiry) e.cardExpiry = "MM/YY";
      if (!form.cardCvc || form.cardCvc.length < 3) e.cardCvc = "CVC";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function next() {
    if (validateStep(step)) {
      setStep((s) => Math.min(s + 1, STEPS.length - 1));
    }
  }

  async function placeOrder() {
    if (!validateStep(2)) return;
    setPlacing(true);
    setOrderError("");
    try {
      const order = await api.placeOrder({
        email: form.email,
        customer_name: form.customer_name,
        phone: form.phone,
        shipping_method: shippingMethod,
        address: form.address,
        city: form.city,
        state: form.state,
        zip: form.zip,
        promo_code: promoCode || undefined,
        items: items.map((i) => ({
          product_id: i.productId,
          size: i.size,
          color: i.color,
          quantity: i.quantity,
        })),
      });
      clearCart();
      sessionStorage.setItem(`order_${order.order_number}`, JSON.stringify(order));
      navigate(`/order/${order.order_number}`);
    } catch (err) {
      setOrderError(err.message || "Could not place your order.");
    } finally {
      setPlacing(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-10">
      <button onClick={() => navigate("/")} className="inline-flex items-center gap-1 text-sm text-taupe-500 hover:text-gold-600 mb-4">
        <ChevronLeft size={16} /> Continue shopping
      </button>
      <h1 className="font-serif text-4xl text-ink">Checkout</h1>

      {/* Step indicator */}
      <div className="flex items-center gap-2 mt-6 mb-8">
        {STEPS.map((s, i) => (
          <div key={s.id} className="flex items-center gap-2">
            <div
              className={`grid place-items-center w-7 h-7 rounded-full text-xs font-semibold ${
                i < step ? "bg-emerald-600 text-white" : i === step ? "bg-ink text-cream-50" : "bg-cream-200 text-taupe-400"
              }`}
            >
              {i < step ? <Check size={14} /> : i + 1}
            </div>
            <span className={`text-sm ${i === step ? "text-ink font-medium" : "text-taupe-400"}`}>{s.label}</span>
            {i < STEPS.length - 1 && <div className="w-8 h-px bg-cream-200" />}
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1fr_380px] gap-8">
        {/* Step content */}
        <div className="card p-6">
          {step === 0 && (
            <div className="space-y-5">
              <h2 className="font-serif text-2xl">Delivery method</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  onClick={() => setShippingMethod("shipping")}
                  className={`flex items-start gap-3 rounded-sm border p-4 text-left ${
                    shippingMethod === "shipping" ? "border-gold-500 bg-gold-400/10" : "border-taupe-200"
                  }`}
                >
                  <Truck className="text-gold-600 mt-0.5" size={20} />
                  <div>
                    <p className="font-medium text-ink">Ship to me</p>
                    <p className="text-xs text-taupe-500">{subtotal - discount >= 250 ? "Free shipping" : formatPrice(12)} · 3–5 business days</p>
                  </div>
                </button>
                <button
                  onClick={() => setShippingMethod("pickup")}
                  className={`flex items-start gap-3 rounded-sm border p-4 text-left ${
                    shippingMethod === "pickup" ? "border-gold-500 bg-gold-400/10" : "border-taupe-200"
                  }`}
                >
                  <Store className="text-gold-600 mt-0.5" size={20} />
                  <div>
                    <p className="font-medium text-ink">Boutique pickup</p>
                    <p className="text-xs text-taupe-500">Free · Ready in 2–3 days</p>
                  </div>
                </button>
              </div>

              {shippingMethod === "shipping" && (
                <div className="space-y-3 pt-2">
                  <div>
                    <label className="label">Street address</label>
                    <input className="input" value={form.address} onChange={(e) => set("address", e.target.value)} />
                    {errors.address && <p className="text-xs text-rose-600 mt-1">{errors.address}</p>}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="label">City</label>
                      <input className="input" value={form.city} onChange={(e) => set("city", e.target.value)} />
                      {errors.city && <p className="text-xs text-rose-600 mt-1">{errors.city}</p>}
                    </div>
                    <div>
                      <label className="label">State</label>
                      <input className="input" value={form.state} onChange={(e) => set("state", e.target.value)} />
                      {errors.state && <p className="text-xs text-rose-600 mt-1">{errors.state}</p>}
                    </div>
                    <div>
                      <label className="label">ZIP</label>
                      <input className="input" value={form.zip} onChange={(e) => set("zip", e.target.value)} />
                      {errors.zip && <p className="text-xs text-rose-600 mt-1">{errors.zip}</p>}
                    </div>
                  </div>
                </div>
              )}
              <div className="flex justify-end pt-2">
                <button onClick={next} className="btn-primary">Continue</button>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <h2 className="font-serif text-2xl">Your details</h2>
              <div>
                <label className="label">Full name</label>
                <input className="input" value={form.customer_name} onChange={(e) => set("customer_name", e.target.value)} placeholder="Jane Doe" />
                {errors.customer_name && <p className="text-xs text-rose-600 mt-1">{errors.customer_name}</p>}
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="label">Email</label>
                  <input type="email" className="input" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="jane@example.com" />
                  {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email}</p>}
                </div>
                <div>
                  <label className="label">Phone</label>
                  <input className="input" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="(555) 000-0000" />
                  {errors.phone && <p className="text-xs text-rose-600 mt-1">{errors.phone}</p>}
                </div>
              </div>
              <p className="text-xs text-taupe-500">We'll send your order confirmation and tracking updates to this email.</p>
              <div className="flex justify-between pt-2">
                <button onClick={() => setStep(0)} className="btn-outline">Back</button>
                <button onClick={next} className="btn-primary">Continue</button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h2 className="font-serif text-2xl">Payment</h2>
              <div className="flex items-center gap-2 text-xs text-taupe-500 bg-cream-100 rounded-sm px-3 py-2">
                <Lock size={14} /> This is a simulated payment — no real card is charged.
              </div>
              <div>
                <label className="label">Name on card</label>
                <input className="input" value={form.cardName} onChange={(e) => set("cardName", e.target.value)} placeholder="Jane Doe" />
                {errors.cardName && <p className="text-xs text-rose-600 mt-1">{errors.cardName}</p>}
              </div>
              <div>
                <label className="label">Card number</label>
                <input
                  className="input"
                  value={form.cardNumber}
                  onChange={(e) => set("cardNumber", e.target.value.replace(/[^\d ]/g, ""))}
                  placeholder="4242 4242 4242 4242"
                  inputMode="numeric"
                />
                {errors.cardNumber && <p className="text-xs text-rose-600 mt-1">{errors.cardNumber}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Expiry</label>
                  <input className="input" value={form.cardExpiry} onChange={(e) => set("cardExpiry", e.target.value)} placeholder="MM/YY" />
                  {errors.cardExpiry && <p className="text-xs text-rose-600 mt-1">{errors.cardExpiry}</p>}
                </div>
                <div>
                  <label className="label">CVC</label>
                  <input className="input" value={form.cardCvc} onChange={(e) => set("cardCvc", e.target.value.replace(/\D/g, ""))} placeholder="123" inputMode="numeric" />
                  {errors.cardCvc && <p className="text-xs text-rose-600 mt-1">{errors.cardCvc}</p>}
                </div>
              </div>
              {orderError && <p className="text-sm text-rose-600 bg-rose-50 rounded-sm px-3 py-2">{orderError}</p>}
              <div className="flex justify-between pt-2">
                <button onClick={() => setStep(1)} className="btn-outline">Back</button>
                <button onClick={placeOrder} disabled={placing} className="btn-gold">
                  {placing ? <><Loader2 size={16} className="animate-spin" /> Placing order…</> : <><CreditCard size={16} /> Place order · {formatPrice(total)}</>}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Order summary */}
        <aside className="card p-6 h-fit lg:sticky lg:top-24">
          <h2 className="font-serif text-xl mb-4">Order summary</h2>
          <div className="space-y-3 max-h-64 overflow-y-auto scroll-thin mb-4">
            {items.map((i) => (
              <div key={`${i.productId}-${i.size}-${i.color}`} className="flex gap-3">
                <img src={i.image_url} alt={i.name} className="w-14 h-16 object-cover rounded-sm bg-cream-200 shrink-0" />
                <div className="flex-1 min-w-0 text-sm">
                  <p className="font-serif text-ink leading-tight truncate">{i.name}</p>
                  <p className="text-xs text-taupe-500">{i.size} · {i.color} · Qty {i.quantity}</p>
                  <p className="text-xs text-gold-600 mt-0.5">{formatPrice(i.price * i.quantity)}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="space-y-1 text-sm border-t border-cream-200 pt-3">
            <div className="flex justify-between text-taupe-600"><span>Subtotal ({itemCount})</span><span>{formatPrice(subtotal)}</span></div>
            {discount > 0 && <div className="flex justify-between text-emerald-700"><span>Discount {promoCode && `(${promoCode})`}</span><span>−{formatPrice(discount)}</span></div>}
            <div className="flex justify-between text-taupe-600"><span>Tax</span><span>{formatPrice(tax)}</span></div>
            <div className="flex justify-between text-taupe-600"><span>Shipping</span><span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span></div>
            <div className="flex justify-between font-serif text-lg text-ink pt-2 border-t border-cream-200 mt-2"><span>Total</span><span>{formatPrice(total)}</span></div>
          </div>
        </aside>
      </div>
    </div>
  );
}
