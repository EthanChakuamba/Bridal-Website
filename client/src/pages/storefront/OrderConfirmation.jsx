import { useEffect, useState } from "react";
import { CheckCircle2, Package, ArrowRight, Store, Truck } from "lucide-react";
import { api } from "../../api/client.js";
import { Spinner, Badge, EmptyState } from "../../components/ui.jsx";
import OrderTimeline from "../../components/OrderTimeline.jsx";
import { formatPrice, statusInfo } from "../../utils/format.js";

export default function OrderConfirmation({ orderNumber, navigate }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    // The checkout flow stashed the full order in sessionStorage.
    const raw = sessionStorage.getItem(`order_${orderNumber}`);
    if (raw) {
      try {
        setOrder(JSON.parse(raw));
        setLoading(false);
        return;
      } catch {
        /* fall through */
      }
    }
    // Direct visit (no cached order) — we can't fetch without email, so prompt.
    setLoading(false);
    setNotFound(true);
  }, [orderNumber]);

  if (loading) return <Spinner label="Loading your order…" />;

  if (notFound) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <EmptyState
          icon={Package}
          title="Order not found in this session"
          subtitle="If you have your order number and the email used at checkout, track it below."
          action={
            <button onClick={() => navigate("/track")} className="btn-primary">
              Go to Order Tracker <ArrowRight size={16} />
            </button>
          }
        />
      </div>
    );
  }

  const info = statusInfo(order.status);

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-8 py-12">
      <div className="text-center mb-8">
        <div className="grid place-items-center w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto mb-4">
          <CheckCircle2 size={32} />
        </div>
        <p className="eyebrow">Thank you for your order</p>
        <h1 className="font-serif text-4xl text-ink mt-1">Your order is confirmed</h1>
        <p className="text-taupe-500 mt-2">
          Order <span className="font-semibold text-ink">{order.order_number}</span> · A receipt has been sent to{" "}
          <span className="text-ink">{order.email}</span>
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Status timeline */}
        <div className="card p-6">
          <h2 className="font-serif text-xl mb-4">Order status</h2>
          <div className="mb-4">
            <Badge color={info.color}>{info.label}</Badge>
          </div>
          <OrderTimeline status={order.status} />
          <p className="text-xs text-taupe-500 mt-4">
            {order.shipping_method === "pickup"
              ? "We'll notify you when your order is ready for boutique pickup."
              : "We'll email tracking details once your order ships."}
          </p>
        </div>

        {/* Summary */}
        <div className="card p-6">
          <h2 className="font-serif text-xl mb-4">Order summary</h2>
          <div className="space-y-3 mb-4">
            {order.items.map((it, idx) => (
              <div key={idx} className="flex justify-between text-sm">
                <div className="pr-2">
                  <p className="font-serif text-ink">{it.product_name}</p>
                  <p className="text-xs text-taupe-500">{it.size} · {it.color} · Qty {it.quantity}</p>
                </div>
                <span className="text-taupe-700 shrink-0">{formatPrice(it.unit_price * it.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="space-y-1 text-sm border-t border-cream-200 pt-3">
            <div className="flex justify-between text-taupe-600"><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
            {order.discount > 0 && <div className="flex justify-between text-emerald-700"><span>Discount</span><span>−{formatPrice(order.discount)}</span></div>}
            <div className="flex justify-between text-taupe-600"><span>Tax</span><span>{formatPrice(order.tax)}</span></div>
            <div className="flex justify-between text-taupe-600"><span>Shipping</span><span>{order.shipping === 0 ? "Free" : formatPrice(order.shipping)}</span></div>
            <div className="flex justify-between font-serif text-lg text-ink pt-2 border-t border-cream-200 mt-2"><span>Total</span><span>{formatPrice(order.total)}</span></div>
          </div>
        </div>
      </div>

      {/* Delivery info */}
      <div className="card p-6 mt-6">
        <h2 className="font-serif text-xl mb-3 flex items-center gap-2">
          {order.shipping_method === "pickup" ? <Store size={18} /> : <Truck size={18} />}
          {order.shipping_method === "pickup" ? "Boutique pickup" : "Shipping to"}
        </h2>
        <p className="text-sm text-taupe-600">{order.customer_name}</p>
        <p className="text-sm text-taupe-600">{order.email}{order.phone && ` · ${order.phone}`}</p>
        {order.shipping_method === "shipping" && (
          <p className="text-sm text-taupe-600 mt-1">
            {order.address}, {order.city}, {order.state} {order.zip}
          </p>
        )}
        {order.shipping_method === "pickup" && (
          <p className="text-sm text-taupe-500 mt-1">Maison Lumière · 24 Rue des Lumières, Portland, OR</p>
        )}
      </div>

      <div className="flex flex-wrap gap-3 justify-center mt-8">
        <button onClick={() => navigate("/track")} className="btn-outline">
          Track this order
        </button>
        <button onClick={() => navigate("/bridal")} className="btn-primary">
          Continue shopping <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
