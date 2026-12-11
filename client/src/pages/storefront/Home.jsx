import { useEffect, useState } from "react";
import { ArrowRight, CalendarHeart, Sparkles, Truck, Gem, Scissors } from "lucide-react";
import { api } from "../../api/client.js";
import ProductCard from "../../components/ProductCard.jsx";
import { Spinner, SectionHeading } from "../../components/ui.jsx";
import { formatPrice } from "../../utils/format.js";

export default function Home({ navigate }) {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .listProducts()
      .then((all) => {
        // A few bridal gowns + a couple casual pieces for the editorial grid.
        const bridal = all.filter((p) => p.category === "Wedding Gown").slice(0, 2);
        const casual = all.filter((p) => p.category === "Dress").slice(0, 2);
        setFeatured([...bridal, ...casual]);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative">
        <div className="absolute inset-0 bg-gradient-to-br from-blush-100 via-cream-100 to-cream-200" />
        <div className="relative max-w-7xl mx-auto px-4 md:px-8 grid md:grid-cols-2 gap-8 items-center min-h-[70vh] py-16">
          <div className="space-y-6">
            <p className="eyebrow">Maison Lumière · Est. 2015</p>
            <h1 className="font-serif text-5xl md:text-6xl leading-tight text-ink">
              Where every gown tells a story
            </h1>
            <p className="text-taupe-600 text-lg max-w-md">
              A curated atelier of bridal couture and considered everyday wear. Timeless
              silhouettes, intimate fittings, and pieces made to be lived in.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button onClick={() => navigate("/bridal")} className="btn-primary">
                Explore Bridal <ArrowRight size={16} />
              </button>
              <button onClick={() => navigate("/casual")} className="btn-outline">
                Casual Collection
              </button>
            </div>
          </div>
          <div className="relative grid grid-cols-2 gap-4">
            {featured.slice(0, 2).map((p) => (
              <button
                key={p.id}
                onClick={() => navigate(`/product/${p.id}`)}
                className="product-card card overflow-hidden text-left"
              >
                <div className="aspect-[3/4] overflow-hidden bg-cream-200">
                  <img
                    src={p.image_url}
                    alt={p.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3">
                  <p className="font-serif text-sm text-ink">{p.name}</p>
                  <p className="text-xs text-gold-600 mt-0.5">{formatPrice(p.price)}</p>
                </div>
              </button>
            ))}
            {featured.length === 0 && (
              <div className="aspect-[3/4] bg-cream-200 rounded-sm animate-pulse" />
            )}
          </div>
        </div>
      </section>

      {/* Value props */}
      <section className="border-y border-cream-200 bg-cream-50">
        <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-2 md:grid-cols-4 gap-6 py-8">
          {[
            { icon: CalendarHeart, title: "Private Fittings", text: "One-hour consultations with our stylists" },
            { icon: Scissors, title: "Expert Tailoring", text: "On-site alterations for the perfect fit" },
            { icon: Gem, title: "Curated Couture", text: "Hand-selected gowns and accessories" },
            { icon: Truck, title: "Complimentary Shipping", text: "On all orders over $250" },
          ].map((v) => (
            <div key={v.title} className="text-center">
              <div className="grid place-items-center w-11 h-11 rounded-full bg-cream-200 text-gold-600 mx-auto mb-2">
                <v.icon size={20} />
              </div>
              <p className="font-serif text-base text-ink">{v.title}</p>
              <p className="text-xs text-taupe-500 mt-0.5">{v.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-16">
        <SectionHeading
          center
          eyebrow="The Collection"
          title="Featured Pieces"
          subtitle="A glimpse of our newest arrivals across bridal and everyday wear."
        />
        {loading ? (
          <Spinner label="Loading pieces…" />
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mt-10">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} onNavigate={navigate} />
            ))}
          </div>
        )}
        <div className="text-center mt-10">
          <button onClick={() => navigate("/bridal")} className="btn-outline">
            View All Collections <ArrowRight size={16} />
          </button>
        </div>
      </section>

      {/* Bridal fitting CTA */}
      <section className="bg-taupe-900 text-cream-100">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-16 text-center">
          <Sparkles className="mx-auto text-gold-400 mb-3" size={28} />
          <p className="eyebrow text-gold-400">By Appointment</p>
          <h2 className="font-serif text-4xl md:text-5xl mt-2">Your moment, beautifully fitted</h2>
          <p className="text-cream-200/80 mt-3 max-w-xl mx-auto">
            Reserve a private bridal fitting and let our stylists guide you through our gown
            collection in a relaxed, intimate setting.
          </p>
          <button
            onClick={() => navigate("/bridal")}
            className="btn-gold mt-6"
          >
            <CalendarHeart size={16} /> Book a Fitting
          </button>
        </div>
      </section>
    </div>
  );
}
