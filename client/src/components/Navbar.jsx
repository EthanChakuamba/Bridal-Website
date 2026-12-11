import { useState } from "react";
import { ShoppingBag, Menu, X, Search } from "lucide-react";
import { useCart } from "../context/CartContext.jsx";

export default function Navbar({ navigate, path }) {
  const { itemCount, setDrawerOpen } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { label: "Bridal Collection", to: "/bridal" },
    { label: "Casual Wear", to: "/casual" },
    { label: "Track Order", to: "/track" },
    { label: "Book a Fitting", to: "/bridal", action: "fitting" },
  ];

  const isAdmin = path.startsWith("/admin");

  const go = (to) => {
    setMobileOpen(false);
    navigate(to);
  };

  return (
    <>
      {/* Announcement bar */}
      <div className="bg-ink text-cream-100 text-center text-xs tracking-wider py-2 px-4">
        Complimentary shipping on orders over $250 · Book your private bridal fitting today
      </div>

      <header className="sticky top-0 z-40 bg-cream-50/95 backdrop-blur border-b border-cream-200">
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex items-center justify-between h-16 md:h-20">
          {/* Mobile menu */}
          <button
            className="md:hidden btn-ghost p-2"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>

          {/* Logo */}
          <button
            onClick={() => go("/")}
            className="flex flex-col items-center md:items-start"
          >
            <span className="font-serif text-xl md:text-2xl text-ink leading-none tracking-wide">
              Maison Lumière
            </span>
            <span className="eyebrow text-[9px] mt-0.5 hidden md:block">
              Bridal &amp; Boutique
            </span>
          </button>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-8">
            {links.slice(0, 3).map((l) => (
              <button
                key={l.to}
                onClick={() => go(l.to)}
                className="text-sm font-medium tracking-wide text-taupe-600 hover:text-gold-600 transition-colors"
              >
                {l.label}
              </button>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1">
            {!isAdmin && (
              <button onClick={() => go("/admin")} className="btn-ghost p-2 hidden sm:inline-flex" aria-label="Admin">
                <span className="text-xs uppercase tracking-wider">Admin</span>
              </button>
            )}
            <button
              onClick={() => setDrawerOpen(true)}
              className="relative btn-ghost p-2"
              aria-label="Open cart"
            >
              <ShoppingBag size={20} />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-gold-500 text-white text-[10px] font-semibold rounded-full w-4 h-4 grid place-items-center">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-ink/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-72 bg-cream-50 p-6 flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <span className="font-serif text-xl">Menu</span>
              <button onClick={() => setMobileOpen(false)} className="btn-ghost p-2">
                <X size={20} />
              </button>
            </div>
            <nav className="flex flex-col gap-1">
              {links.map((l) => (
                <button
                  key={l.to}
                  onClick={() => go(l.to)}
                  className="text-left px-3 py-3 rounded-sm text-taupe-700 hover:bg-cream-200 font-medium"
                >
                  {l.label}
                </button>
              ))}
              <button
                onClick={() => go("/admin")}
                className="text-left px-3 py-3 rounded-sm text-taupe-500 hover:bg-cream-200 text-sm uppercase tracking-wider"
              >
                Admin Dashboard
              </button>
            </nav>
          </aside>
        </div>
      )}
    </>
  );
}
