import { Check } from "lucide-react";
import { TRACKER_FLOW, flowIndex, statusInfo, ORDER_STATUSES } from "../utils/format.js";

/**
 * Visual fulfillment timeline shown on confirmation + tracker pages.
 * A cancelled order renders a single "Cancelled" marker.
 */
export default function OrderTimeline({ status }) {
  if (status === "cancelled") {
    return (
      <div className="flex items-center gap-3 py-2">
        <span className="grid place-items-center w-8 h-8 rounded-full bg-rose-100 text-rose-600 font-semibold">×</span>
        <span className="font-serif text-lg text-ink">Order cancelled</span>
      </div>
    );
  }
  const currentIdx = flowIndex(status);
  // For pickup orders "shipped" is skipped — collapse it visually by treating
  // ready_for_pickup as the step after tailoring.
  const steps = TRACKER_FLOW.filter((s) => s !== "shipped" || status === "shipped" || currentIdx >= TRACKER_FLOW.indexOf("shipped"));
  const activeStep = status === "ready_for_pickup" ? "ready_for_pickup" : status;

  return (
    <div className="flex flex-col gap-1">
      {TRACKER_FLOW.map((key, i) => {
        const info = statusInfo(key);
        const done = currentIdx > i;
        const active = status === key;
        const reached = currentIdx >= i;
        // Hide "shipped" entirely when the order is pickup-only and already past tailoring.
        if (key === "shipped" && status === "ready_for_pickup") return null;
        if (key === "completed" && status !== "completed") return null;
        return (
          <div key={key} className="flex items-center gap-3">
            <span
              className={`grid place-items-center w-8 h-8 rounded-full border-2 shrink-0 ${
                done
                  ? "bg-emerald-600 border-emerald-600 text-white"
                  : active
                  ? "bg-gold-500 border-gold-500 text-white"
                  : "bg-cream-50 border-cream-200 text-taupe-300"
              }`}
            >
              {done ? <Check size={16} /> : i + 1}
            </span>
            <span className={`text-sm ${active ? "text-ink font-medium" : done ? "text-taupe-600" : "text-taupe-300"}`}>
              {info.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
