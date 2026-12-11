import { SlidersHorizontal, X } from "lucide-react";

/**
 * Editorial filter panel shared by the Bridal and Casual collections.
 * Props:
 *  - facets: { categories, silhouettes, fabrics, colors, sizes }
 *  - filters: current filter state object
 *  - setFilters: updater
 *  - showSilhouette: whether to show the silhouette section (bridal only)
 *  - onClear
 */
export default function Filters({ facets, filters, setFilters, showSilhouette, onClear }) {
  const hasAny = Object.values(filters).some((v) => v && v !== "");

  function toggle(key, value) {
    setFilters((prev) => ({ ...prev, [key]: prev[key] === value ? "" : value }));
  }

  const sections = [
    ...(showSilhouette && facets.silhouettes.length
      ? [{ key: "silhouette", label: "Silhouette", options: facets.silhouettes }]
      : []),
    ...(facets.categories.length
      ? [{ key: "category", label: "Category", options: facets.categories }]
      : []),
    ...(facets.fabrics.length
      ? [{ key: "fabric", label: "Fabric", options: facets.fabrics }]
      : []),
    ...(facets.colors.length ? [{ key: "color", label: "Color", options: facets.colors }] : []),
    ...(facets.sizes.length ? [{ key: "size", label: "Size", options: facets.sizes }] : []),
  ];

  return (
    <div className="card p-5 sticky top-24">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-serif text-lg flex items-center gap-2">
          <SlidersHorizontal size={16} /> Filters
        </h3>
        {hasAny && (
          <button onClick={onClear} className="text-xs text-taupe-500 hover:text-gold-600 underline">
            Clear all
          </button>
        )}
      </div>

      {/* Price range */}
      <div className="mb-5">
        <p className="label">Price range</p>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            className="input py-1.5 text-xs"
            value={filters.min_price}
            onChange={(e) => setFilters((p) => ({ ...p, min_price: e.target.value }))}
          />
          <span className="text-taupe-400">–</span>
          <input
            type="number"
            min="0"
            placeholder="Max"
            className="input py-1.5 text-xs"
            value={filters.max_price}
            onChange={(e) => setFilters((p) => ({ ...p, max_price: e.target.value }))}
          />
        </div>
      </div>

      {sections.map((sec) => (
        <div key={sec.key} className="mb-5">
          <p className="label">{sec.label}</p>
          <div className="flex flex-wrap gap-2">
            {sec.options.map((opt) => {
              const active = filters[sec.key] === opt;
              return (
                <button
                  key={opt}
                  onClick={() => toggle(sec.key, opt)}
                  className={`px-3 py-1 text-xs rounded-full border transition-colors ${
                    active
                      ? "border-ink bg-ink text-cream-50"
                      : "border-taupe-200 text-taupe-600 hover:border-gold-500"
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {hasAny && (
        <button onClick={onClear} className="btn-outline w-full text-xs">
          <X size={14} /> Reset filters
        </button>
      )}
    </div>
  );
}
