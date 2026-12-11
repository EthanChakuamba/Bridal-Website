import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, CalendarHeart, X } from "lucide-react";
import { api } from "../api/client.js";
import Filters from "./Filters.jsx";
import ProductCard from "./ProductCard.jsx";
import { Spinner, EmptyState } from "./ui.jsx";

/**
 * Shared collection grid + filter panel.
 *  - type: 'bridal' | 'casual'
 *  - showSilhouette: show the silhouette facet (bridal)
 *  - showFitting: render the "Book a Fitting" button + modal (bridal)
 *  - navigate: router navigate
 */
export default function CollectionView({ type, showSilhouette, showFitting, hero, navigate }) {
  const [products, setProducts] = useState([]);
  const [facets, setFacets] = useState({ categories: [], silhouettes: [], fabrics: [], colors: [], sizes: [] });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: "",
    silhouette: "",
    fabric: "",
    color: "",
    size: "",
    min_price: "",
    max_price: "",
    search: "",
  });
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);
  const [fittingOpen, setFittingOpen] = useState(false);

  useEffect(() => {
    api.facets(type).then(setFacets).catch(() => {});
  }, [type]);

  useEffect(() => {
    setLoading(true);
    api
      .listProducts({ type, ...filters })
      .then(setProducts)
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [type, filters]);

  const filterCount = Object.values(filters).filter((v) => v && v !== "").length;

  function clearFilters() {
    setFilters({ category: "", silhouette: "", fabric: "", color: "", size: "", min_price: "", max_price: "", search: "" });
  }

  const filtersEl = (
    <Filters
      facets={facets}
      filters={filters}
      setFilters={setFilters}
      showSilhouette={showSilhouette}
      onClear={clearFilters}
    />
  );

  return (
    <div>
      {/* Hero */}
      <section className="relative">
        <div className={`absolute inset-0 ${hero.bg}`} />
        <div className="relative max-w-7xl mx-auto px-4 md:px-8 py-16 text-center">
          <p className="eyebrow">{hero.eyebrow}</p>
          <h1 className="font-serif text-4xl md:text-5xl text-ink mt-2">{hero.title}</h1>
          <p className="text-taupe-600 mt-3 max-w-xl mx-auto">{hero.subtitle}</p>
          {showFitting && (
            <button onClick={() => setFittingOpen(true)} className="btn-gold mt-6">
              <CalendarHeart size={16} /> Book a Bridal Fitting
            </button>
          )}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 md:px-8 pb-20">
        {/* Search + mobile filter toggle */}
        <div className="flex items-center gap-3 mb-6">
          <div className="relative flex-1 max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-taupe-400" />
            <input
              className="input pl-9 py-2"
              placeholder="Search this collection…"
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
            />
          </div>
          <button
            onClick={() => setShowFiltersMobile(true)}
            className="lg:hidden btn-outline relative px-3"
          >
            <SlidersHorizontal size={16} /> Filters
            {filterCount > 0 && (
              <span className="ml-1 bg-gold-500 text-white text-[10px] rounded-full w-4 h-4 grid place-items-center">
                {filterCount}
              </span>
            )}
          </button>
        </div>

        <div className="grid lg:grid-cols-[260px_1fr] gap-8">
          {/* Desktop filters */}
          <div className="hidden lg:block">{filtersEl}</div>

          {/* Product grid */}
          <div>
            {loading ? (
              <Spinner label="Loading collection…" />
            ) : products.length === 0 ? (
              <EmptyState
                icon={Search}
                title="No pieces match your filters"
                subtitle="Try adjusting or clearing your filters to see more."
                action={<button onClick={clearFilters} className="btn-outline">Clear filters</button>}
              />
            ) : (
              <>
                <p className="text-sm text-taupe-500 mb-4">
                  {products.length} {products.length === 1 ? "piece" : "pieces"}
                </p>
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                  {products.map((p) => (
                    <ProductCard key={p.id} product={p} onNavigate={navigate} />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filter drawer */}
      {showFiltersMobile && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-ink/50" onClick={() => setShowFiltersMobile(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-80 max-w-[85vw] bg-cream-100 p-5 overflow-y-auto scroll-thin">
            <div className="flex items-center justify-between mb-4">
              <span className="font-serif text-xl">Filters</span>
              <button onClick={() => setShowFiltersMobile(false)} className="btn-ghost p-1.5">
                <X size={20} />
              </button>
            </div>
            {filtersEl}
            <button onClick={() => setShowFiltersMobile(false)} className="btn-primary w-full mt-4">
              Show {products.length} results
            </button>
          </aside>
        </div>
      )}

      {showFitting && (
        <FittingModalLazy open={fittingOpen} onClose={() => setFittingOpen(false)} />
      )}
    </div>
  );
}

// Lazy import keeps the bridal-only modal code out of the casual bundle path.
import FittingModal from "./FittingModal.jsx";
function FittingModalLazy(props) {
  return <FittingModal {...props} />;
}
