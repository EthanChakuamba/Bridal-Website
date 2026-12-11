import { useState } from "react";
import { Search, Package, Store, Truck, Loader2, ArrowRight } from "lucide-react";
import { api } from "../../api/client.js";
import { Badge, EmptyState } from "../../components/ui.jsx";
import OrderTimeline from "../../components/OrderTimeline.jsx";
import { formatPrice, statusInfo } from "../../utils/format.js";

export default function OrderTracker({ navigate }) {
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  async function track(e) {
    e.preventDefault();
    if (!orderNumber.trim() || !email.trim()) return;
    setLoading(true);
    setError("");
    setOrder(null);
    setSearched(true);
    try {
      const result = await api.trackOrder(orderNumber.trim(), email.trim());
      setOrder(result);
    } catch (err) {
      setError(err.message || "Could not find your order");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-8 py-12">
      <div className="text-center mb-8">
        <p className="eyebrow">Order Tracking</p>
        <h1 className="font-serif text-4xl text-ink mt-1">Track your order</h1>
        <p className="text-taupe-500 mt-2">
          Enter your order number and the email used at checkout to see your status.
        </p>
      </div>

      <form onSubmit={track} className="card p-6 mb-8">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Order number</label>
            <input
              className="input"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="e.g. BB-100001"
            />
          </div>
          <div>
            <label className="label">Email</label>
            <input
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jane@example.com"
            />
          </div>
        </div>
        <div className="flex justify-end mt-4">
          <button type="submit" disabled={loading || !orderNumber || !email} className="btn-primary">
            {loading ? <><Loader2 size={16} className="animate-spin" /> Searching…</> : <><Search size={16} /> Track order</>}
          </button>
        </div>
        <p className="text-xs text-taupe-400 mt-3">
          Try a sample: order <span className="text-taupe-600">BB-100001</span> with email{" "}
          <span className="text-taupe-600">sarah.miller@example.com</span>
        </p>
      </form>

      {error && (
        <div className="card p-6 text-center">
          <EmptyState icon={Package} title="Order not found" subtitle={error} />
        </div>
      )}

      {order && (
        <div className="space-y-6">
          <div className="card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <p className="eyebrow">Order {order.order_number}</p>
                <p className="font-serif text-xl text-ink">{order.customer_name}</p>
                <p className="text-sm text-taupe-500">
                  Placed {new Date(order.created_at).toLocaleDateString(undefined, { dateStyle: "medium" })}
                </p>
              </div>
              <Badge color={statusInfo(order.status).color}>{statusInfo(order.status).label}</Badge>
            </div>
            <OrderTimeline status={order.status} />
          </div>

          <div className="card p-6">
            <h2 className="font-serif text-xl mb-3 flex items-center gap-2">
              {order.shipping_method === "pickup" ? <Store size={18} /> : <Truck size={18} />}
              {order.shipping_method === "pickup" ? "Boutique pickup" : "Shipping to"}
            </h2>
            <p className="text-sm text-taupe-600">{order.email}{order.phone && ` · ${order.phone}`}</p>
            {order.shipping_method === "shipping" && (
              <p className="text-sm text-taupe-600 mt-1">
                {order.address}, {order.city}, {order.state} {order.zip}
              </p>
            )}
          </div>

          <div className="card p-6">
            <h2 className="font-serif text-xl mb-3">Items</h2>
            <div className="space-y-3">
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
            <div className="flex justify-between font-serif text-lg text-ink pt-3 border-t border-cream-200 mt-3">
              <span>Total</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>

          <div className="text-center">
            <button onClick={() => navigate("/bridal")} className="btn-outline">
              Continue shopping <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {!order && !error && !loading && searched === false && (
        <div className="card p-10 text-center">
          <Package size={40} className="text-taupe-200 mx-auto mb-3" />
          <p className="font-serif text-xl text-ink">Ready when you are</p>
          <p className="text-sm text-taupe-500 mt-1">Enter your details above to check your order status.</p>
        </div>
      )}
    </div>
  );
}
