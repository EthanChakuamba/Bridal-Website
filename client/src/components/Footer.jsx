import { Instagram, Facebook, Mail, MapPin, Phone } from "lucide-react";

export default function Footer({ navigate }) {
  return (
    <footer className="bg-ink text-cream-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <h3 className="font-serif text-2xl text-cream-50">Maison Lumière</h3>
            <p className="eyebrow text-gold-400 mt-1">Bridal &amp; Boutique</p>
            <p className="text-sm text-cream-200/80 mt-3 max-w-sm">
              An atelier of timeless bridal gowns and considered everyday wear. Each piece is
              selected for craftsmanship, comfort, and a quiet kind of elegance.
            </p>
            <div className="flex gap-3 mt-4">
              <a href="#" className="btn-ghost p-2 text-cream-200 hover:bg-taupe-700" aria-label="Instagram">
                <Instagram size={18} />
              </a>
              <a href="#" className="btn-ghost p-2 text-cream-200 hover:bg-taupe-700" aria-label="Facebook">
                <Facebook size={18} />
              </a>
            </div>
          </div>

          <div>
            <p className="eyebrow text-gold-400 mb-3">Shop</p>
            <ul className="space-y-2 text-sm">
              <li>
                <button onClick={() => navigate("/bridal")} className="hover:text-gold-400">
                  Bridal Collection
                </button>
              </li>
              <li>
                <button onClick={() => navigate("/casual")} className="hover:text-gold-400">
                  Casual Wear
                </button>
              </li>
              <li>
                <button onClick={() => navigate("/track")} className="hover:text-gold-400">
                  Track Your Order
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="eyebrow text-gold-400 mb-3">Visit Us</p>
            <ul className="space-y-2 text-sm text-cream-200/80">
              <li className="flex items-start gap-2">
                <MapPin size={15} className="mt-0.5 shrink-0" /> 24 Rue des Lumières, Portland, OR
              </li>
              <li className="flex items-center gap-2">
                <Phone size={15} className="shrink-0" /> (503) 555-0142
              </li>
              <li className="flex items-center gap-2">
                <Mail size={15} className="shrink-0" /> hello@maisonlumiere.test
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-taupe-700 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-cream-200/60">
          <p>© {new Date().getFullYear()} Maison Lumière. All rights reserved.</p>
          <p>Crafted with care · Demo boutique storefront</p>
        </div>
      </div>
    </footer>
  );
}
