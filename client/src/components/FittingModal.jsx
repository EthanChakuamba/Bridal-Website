import { useState } from "react";
import { CalendarHeart, Check, Loader2 } from "lucide-react";
import { Modal } from "./ui.jsx";
import { api } from "../api/client.js";

/**
 * "Book a Bridal Fitting Appointment" modal/scheduler.
 * Collects bride's name, contact, date, time, and preferred styles,
 * then POSTs to /api/appointments.
 */
export default function FittingModal({ open, onClose, defaultStyles }) {
  const [form, setForm] = useState({
    bride_name: "",
    email: "",
    phone: "",
    appointment_date: "",
    appointment_time: "",
    preferred_styles: defaultStyles || "",
    notes: "",
  });
  const [status, setStatus] = useState("idle"); // idle | submitting | success | error
  const [error, setError] = useState("");

  function set(k, v) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit(e) {
    e.preventDefault();
    setStatus("submitting");
    setError("");
    try {
      await api.bookAppointment(form);
      setStatus("success");
    } catch (err) {
      setError(err.message || "Could not book the appointment.");
      setStatus("error");
    }
  }

  function close() {
    setStatus("idle");
    setError("");
    setForm({
      bride_name: "",
      email: "",
      phone: "",
      appointment_date: "",
      appointment_time: "",
      preferred_styles: defaultStyles || "",
      notes: "",
    });
    onClose();
  }

  const timeSlots = ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];
  const today = new Date().toISOString().slice(0, 10);

  return (
    <Modal
      open={open}
      onClose={close}
      title="Book a Bridal Fitting"
      footer={
        status === "success" ? (
          <button onClick={close} className="btn-primary">
            Done
          </button>
        ) : (
          <>
            <button onClick={close} className="btn-outline">
              Cancel
            </button>
            <button
              onClick={submit}
              disabled={status === "submitting"}
              className="btn-gold"
            >
              {status === "submitting" ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Booking…
                </>
              ) : (
                "Request Appointment"
              )}
            </button>
          </>
        )
      }
    >
      {status === "success" ? (
        <div className="text-center py-6">
          <div className="grid place-items-center w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 mx-auto mb-3">
            <Check size={28} />
          </div>
          <h4 className="font-serif text-2xl text-ink">Appointment Requested</h4>
          <p className="text-sm text-taupe-500 mt-2 max-w-sm mx-auto">
            Thank you, {form.bride_name.split(" ")[0] || "bride"}. We've received your fitting
            request for {form.appointment_date} at {form.appointment_time}. Our team will confirm
            your appointment by email shortly.
          </p>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div className="flex items-center gap-2 text-gold-600 mb-2">
            <CalendarHeart size={18} />
            <p className="text-sm">
              Private one-hour consultations with our bridal stylists.
            </p>
          </div>
          <div>
            <label className="label">Bride's name</label>
            <input
              className="input"
              required
              value={form.bride_name}
              onChange={(e) => set("bride_name", e.target.value)}
              placeholder="Jane Doe"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Email</label>
              <input
                type="email"
                className="input"
                required
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                placeholder="jane@example.com"
              />
            </div>
            <div>
              <label className="label">Phone</label>
              <input
                className="input"
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
                placeholder="(555) 000-0000"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Preferred date</label>
              <input
                type="date"
                className="input"
                required
                min={today}
                value={form.appointment_date}
                onChange={(e) => set("appointment_date", e.target.value)}
              />
            </div>
            <div>
              <label className="label">Time</label>
              <select
                className="input"
                required
                value={form.appointment_time}
                onChange={(e) => set("appointment_time", e.target.value)}
              >
                <option value="">Select a time</option>
                {timeSlots.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Preferred dress styles (optional)</label>
            <input
              className="input"
              value={form.preferred_styles}
              onChange={(e) => set("preferred_styles", e.target.value)}
              placeholder="e.g. Aria Lace Gown, mermaid silhouettes"
            />
          </div>
          <div>
            <label className="label">Notes (optional)</label>
            <textarea
              className="input"
              rows={2}
              value={form.notes}
              onChange={(e) => set("notes", e.target.value)}
              placeholder="Number of guests, specific requests…"
            />
          </div>
          {error && <p className="text-sm text-rose-600 bg-rose-50 rounded-sm px-3 py-2">{error}</p>}
        </form>
      )}
    </Modal>
  );
}
