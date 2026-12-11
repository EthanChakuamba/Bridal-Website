import { useEffect, useState } from "react";
import {
  Package,
  ClipboardList,
  CalendarHeart,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Clock,
} from "lucide-react";
import { api } from "../../api/client.js";
import { Spinner, StatCard, Badge, EmptyState } from "../../components/ui.jsx";
import { formatPrice, statusInfo } from "../../utils/format.js";

export default function Dashboard() {
  const [health, setHealth] = useState(null);
  const [orders, setOrders] = useState([]);
  const [appts, setAppts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.health(), api.listOrders(), api.listAppointments()])
      .then(([h, o, a]) => {
        setHealth(h);
        setOrders(o);
        setAppts(a);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner label="Loading dashboard…" />;

  const revenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((s, o) => s + o.total, 0);
  const pendingAppts = appts.filter((a) => a.status === "pending");
  const upcomingAppts = appts
    .filter((a) => a.status !== "cancelled" && new Date(a.appointment_date) >= new Date(Date.now() - 86400000))
    .sort((a, b) => a.appointment_date.localeCompare(b.appointment_date))
    .slice(0, 4);
  const recentOrders = orders.slice(0, 5);
  const lowStockProducts = []; // could be enriched; dashboard keeps it light

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-ink">Dashboard</h1>
        <p className="text-sm text-taupe-500">Store overview at a glance.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Package} label="Active products" value={health.counts.products} sub={`${health.counts.variants} variants`} accent="slate" />
        <StatCard icon={ClipboardList} label="Total orders" value={health.counts.orders} accent="brand" />
        <StatCard icon={DollarSign} label="Revenue" value={formatPrice(revenue)} sub="excl. cancelled" accent="green" />
        <StatCard
          icon={CalendarHeart}
          label="Pending fittings"
          value={pendingAppts.length}
          sub={`${health.counts.appointments} total`}
          accent={pendingAppts.length > 0 ? "amber" : "slate"}
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent orders */}
        <div className="card overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-cream-200">
            <TrendingUp size={18} className="text-gold-600" />
            <h2 className="font-serif text-xl">Recent orders</h2>
          </div>
          {recentOrders.length === 0 ? (
            <EmptyState icon={ClipboardList} title="No orders yet" />
          ) : (
            <div className="divide-y divide-cream-200">
              {recentOrders.map((o) => (
                <div key={o.id} className="px-5 py-3 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-ink text-sm">{o.order_number}</p>
                    <p className="text-xs text-taupe-500">{o.customer_name} · {o.items.length} items</p>
                  </div>
                  <div className="text-right">
                    <p className="font-serif text-ink">{formatPrice(o.total)}</p>
                    <Badge color={statusInfo(o.status).color}>{statusInfo(o.status).label}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming appointments */}
        <div className="card overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-cream-200">
            <CalendarHeart size={18} className="text-gold-600" />
            <h2 className="font-serif text-xl">Upcoming fittings</h2>
          </div>
          {upcomingAppts.length === 0 ? (
            <EmptyState icon={CalendarHeart} title="No upcoming fittings" />
          ) : (
            <div className="divide-y divide-cream-200">
              {upcomingAppts.map((a) => (
                <div key={a.id} className="px-5 py-3 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-ink text-sm">{a.bride_name}</p>
                    <p className="text-xs text-taupe-500 flex items-center gap-1">
                      <Clock size={12} />
                      {new Date(a.appointment_date).toLocaleDateString(undefined, { month: "short", day: "numeric" })} · {a.appointment_time}
                    </p>
                  </div>
                  <Badge color={a.status === "confirmed" ? "green" : a.status === "pending" ? "amber" : "slate"}>
                    {a.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
