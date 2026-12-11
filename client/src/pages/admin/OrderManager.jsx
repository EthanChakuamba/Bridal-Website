import { useEffect, useState } from "react";
import { ClipboardList, ChevronDown, ChevronUp, Store, Truck, Mail, Phone, MapPin } from "lucide-react";
import { api } from "../../api/client.js";
import { Spinner, Badge, EmptyState } from "../../components/ui.jsx";
import { formatPrice, ORDER_STATUSES, statusInfo } from "../../utils/format.js";

const STATUS_FILTERS = ["all", "processing", "tailoring", "shipped", "ready_for_pickup", "completed", "cancelled"];

export default function OrderManager() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [expanded, setExpanded] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  function load() {
    setLoading(true);
    api
      .listOrders(filter === "all" ? null : filter)
      .then(setOrders)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(load, [filter]);

  async function updateStatus(id, status) {
    setBusyId(id);
    try {
      await api.updateOrderStatus(id, status);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <Spinner label="Loading orders…" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-ink">Orders</h1>
        <p className="text-sm text-taupe-500">Review incoming orders and update fulfillment status.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 text-xs font-medium rounded-full border ${
              filter === f ? "border-ink bg-ink text-cream-50" : "border-taupe-200 text-taupe-600 hover:border-gold-500"
            }`}
          >
            {f === "all" ? "All" : statusInfo(f).label}
          </button>
        ))}
      </div>

      {error && <p className="text-sm text-rose-600 bg-rose-50 rounded-sm px-3 py-2">{error}</p>}

      {orders.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No orders" subtitle="Orders will appear here as customers check out." />
      ) : (
        <div className="space-y-3">
          {orders.map((o) => {
            const info = statusInfo(o.status);
            const isOpen = expanded === o.id;
            return (
              <div key={o.id} className="card overflow-hidden">
                <button
                  onClick={() => setExpanded(isOpen ? null : o.id)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-cream-50"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="min-w-0">
                      <p className="font-medium text-ink">{o.order_number}</p>
                      <p className="text-xs text-taupe-500">{o.customer_name} · {new Date(o.created_at).toLocaleDateString(undefined, { dateStyle: "medium" })}</p>
                    </div>
                    <Badge color={info.color}>{info.label}</Badge>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-serif text-ink">{formatPrice(o.total)}</span>
                    {isOpen ? <ChevronUp size={18} className="text-taupe-400" /> : <ChevronDown size={18} className="text-taupe-400" />}
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-cream-200 px-5 py-4 grid md:grid-cols-2 gap-6">
                    {/* Customer details */}
                    <div>
                      <p className="label">Customer</p>
                      <p className="text-sm text-ink font-medium">{o.customer_name}</p>
                      <p className="text-sm text-taupe-600 flex items-center gap-1 mt-1"><Mail size={13} /> {o.email}</p>
                      {o.phone && <p className="text-sm text-taupe-600 flex items-center gap-1"><Phone size={13} /> {o.phone}</p>}
                      <div className="mt-2">
                        <p className="label">{o.shipping_method === "pickup" ? "Pickup" : "Shipping"}</p>
                        {o.shipping_method === "pickup" ? (
                          <p className="text-sm text-taupe-600 flex items-center gap-1"><Store size={13} /> Boutique pickup</p>
                        ) : (
                          <p className="text-sm text-taupe-600 flex items-start gap-1"><MapPin size={13} className="mt-0.5" /> {o.address}, {o.city}, {o.state} {o.zip}</p>
                        )}
                      </div>
                    </div>

                    {/* Items */}
                    <div>
                      <p className="label">Items ({o.items.length})</p>
                      <div className="space-y-2">
                        {o.items.map((it, idx) => (
                          <div key={idx} className="flex justify-between text-sm">
                            <div>
                              <p className="text-ink">{it.product_name}</p>
                              <p className="text-xs text-taupe-500">{it.size} · {it.color} · Qty {it.quantity}</p>
                            </div>
                            <span className="text-taupe-700">{formatPrice(it.unit_price * it.quantity)}</span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 pt-2 border-t border-cream-200 space-y-1 text-xs text-taupe-500">
                        <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(o.subtotal)}</span></div>
                        {o.discount > 0 && <div className="flex justify-between text-emerald-700"><span>Discount {o.promo_code && `(${o.promo_code})`}</span><span>−{formatPrice(o.discount)}</span></div>}
                        <div className="flex justify-between"><span>Tax</span><span>{formatPrice(o.tax)}</span></div>
                        <div className="flex justify-between"><span>Shipping</span><span>{o.shipping === 0 ? "Free" : formatPrice(o.shipping)}</span></div>
                        <div className="flex justify-between font-serif text-sm text-ink pt-1"><span>Total</span><span>{formatPrice(o.total)}</span></div>
                      </div>
                    </div>

                    {/* Status update */}
                    <div className="md:col-span-2 flex items-center gap-3 pt-2 border-t border-cream-200">
                      <label className="label mb-0">Update status</label>
                      <select
                        className="input max-w-[14rem] py-2"
                        value={o.status}
                        disabled={busyId === o.id}
                        onChange={(e) => updateStatus(o.id, e.target.value)}
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s.key} value={s.key}>{s.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
