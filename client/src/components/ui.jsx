import { X } from "lucide-react";
import { useEffect } from "react";

export function Modal({ open, onClose, title, children, footer, wide }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={onClose} />
      <div
        className={`relative card w-full ${wide ? "max-w-2xl" : "max-w-md"} max-h-[92vh] overflow-y-auto scroll-thin`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-cream-200">
          <h3 className="font-serif text-lg text-ink">{title}</h3>
          <button onClick={onClose} className="btn-ghost p-1.5">
            <X size={18} />
          </button>
        </div>
        <div className="p-6">{children}</div>
        {footer && (
          <div className="flex justify-end gap-2 px-6 py-4 border-t border-cream-200 bg-cream-100">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function Spinner({ label }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-taupe-400">
      <div className="w-6 h-6 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
      {label && <span className="text-sm">{label}</span>}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, subtitle, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-20 px-4">
      {Icon && <Icon size={40} className="text-taupe-200 mb-3" />}
      <p className="font-serif text-xl text-ink">{title}</p>
      {subtitle && <p className="text-sm text-taupe-500 mt-1 max-w-sm">{subtitle}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Badge({ children, color = "slate" }) {
  const colors = {
    slate: "bg-taupe-100 text-taupe-700",
    green: "bg-emerald-100 text-emerald-700",
    amber: "bg-amber-100 text-amber-700",
    rose: "bg-rose-100 text-rose-700",
    blue: "bg-blue-100 text-blue-700",
    gold: "bg-gold-400/20 text-gold-600",
    blush: "bg-blush-100 text-blush-500",
  };
  return <span className={`badge ${colors[color]}`}>{children}</span>;
}

export function SectionHeading({ eyebrow, title, subtitle, center }) {
  return (
    <div className={center ? "text-center" : ""}>
      {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
      <h2 className="font-serif text-3xl md:text-4xl text-ink">{title}</h2>
      {subtitle && <p className="text-taupe-500 mt-2 max-w-xl mx-auto">{subtitle}</p>}
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, sub, accent = "slate" }) {
  const accents = {
    slate: "bg-cream-200 text-taupe-600",
    green: "bg-emerald-100 text-emerald-600",
    amber: "bg-amber-100 text-amber-600",
    rose: "bg-rose-100 text-rose-600",
    brand: "bg-blush-100 text-blush-500",
    gold: "bg-gold-400/20 text-gold-600",
  };
  return (
    <div className="card p-4 md:p-5">
      <div className="flex items-center gap-3">
        <div className={`grid place-items-center w-10 h-10 rounded-sm shrink-0 ${accents[accent]}`}>
          <Icon size={20} />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-taupe-500 truncate">{label}</p>
          <p className="font-serif text-2xl text-ink leading-tight">{value}</p>
          {sub && <p className="text-xs text-taupe-400 mt-0.5 truncate">{sub}</p>}
        </div>
      </div>
    </div>
  );
}
