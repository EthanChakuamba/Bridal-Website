import { useEffect, useState } from "react";
import { CalendarHeart, Mail, Phone, Clock, Check, X, CheckCircle2 } from "lucide-react";
import { api } from "../../api/client.js";
import { Spinner, Badge, EmptyState } from "../../components/ui.jsx";

const STATUS_FILTERS = ["all", "pending", "confirmed", "completed", "cancelled"];
const STATUS_ACTIONS = [
  { key: "confirmed", label: "Confirm", icon: Check, color: "bg-emerald-600 text-white hover:bg-emerald-700" },
  { key: "completed", label: "Complete", icon: CheckCircle2, color: "bg-gold-500 text-white hover:bg-gold-600" },
  { key: "cancelled", label: "Cancel", icon: X, color: "bg-rose-100 text-rose-600 hover:bg-rose-200" },
];

export default function AppointmentsManager() {
  const [appts, setAppts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  function load() {
    setLoading(true);
    api
      .listAppointments(filter === "all" ? null : filter)
      .then((a) => {
        // Sort upcoming first.
        a.sort((x, y) => y.appointment_date.localeCompare(y.appointment_time ? x.appointment_date : x.appointment_date));
        a.sort((x, y) => y.appointment_date.localeCompare(x.appointment_date) || y.appointment_time.localeCompare(x.appointment_time));
        setAppts(a);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(load, [filter]);

  async function updateStatus(id, status) {
    setBusyId(id);
    try {
      await api.updateAppointmentStatus(id, status);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  const badgeColor = (s) =>
    s === "confirmed" ? "green" : s === "pending" ? "amber" : s === "completed" ? "gold" : s === "cancelled" ? "rose" : "slate";

  if (loading) return <Spinner label="Loading appointments…" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-ink">Bridal Fittings</h1>
        <p className="text-sm text-taupe-500">Manage upcoming fitting appointments.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 text-xs font-medium rounded-full border capitalize ${
              filter === f ? "border-ink bg-ink text-cream-50" : "border-taupe-200 text-taupe-600 hover:border-gold-500"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {error && <p className="text-sm text-rose-600 bg-rose-50 rounded-sm px-3 py-2">{error}</p>}

      {appts.length === 0 ? (
        <EmptyState icon={CalendarHeart} title="No appointments" subtitle="Bridal fitting bookings will appear here." />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {appts.map((a) => (
            <div key={a.id} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-serif text-xl text-ink">{a.bride_name}</p>
                  <p className="text-sm text-taupe-500 flex items-center gap-1 mt-1">
                    <Clock size={13} />
                    {new Date(a.appointment_date).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })} · {a.appointment_time}
                  </p>
                </div>
                <Badge color={badgeColor(a.status)}>{a.status}</Badge>
              </div>

              <div className="mt-3 space-y-1 text-sm text-taupe-600">
                <p className="flex items-center gap-2"><Mail size={13} className="text-taupe-400" /> {a.email}</p>
                {a.phone && <p className="flex items-center gap-2"><Phone size={13} className="text-taupe-400" /> {a.phone}</p>}
              </div>

              {a.preferred_styles && (
                <div className="mt-3">
                  <p className="label">Preferred styles</p>
                  <p className="text-sm text-taupe-600">{a.preferred_styles}</p>
                </div>
              )}
              {a.notes && (
                <div className="mt-2">
                  <p className="label">Notes</p>
                  <p className="text-sm text-taupe-600 italic">{a.notes}</p>
                </div>
              )}

              {a.status !== "cancelled" && a.status !== "completed" && (
                <div className="flex gap-2 mt-4 pt-3 border-t border-cream-200">
                  {STATUS_ACTIONS.map((act) => (
                    <button
                      key={act.key}
                      onClick={() => updateStatus(a.id, act.key)}
                      disabled={busyId === a.id}
                      className={`btn px-3 py-1.5 text-xs ${act.color}`}
                    >
                      <act.icon size={13} /> {act.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
