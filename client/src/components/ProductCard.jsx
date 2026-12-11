import { ShoppingBag } from "lucide-react";
import StockBadge from "./StockBadge.jsx";
import { formatPrice } from "../utils/format.js";

/**
 * Editorial product card used in both collections and the home page.
 */
export default function ProductCard({ product, onNavigate }) {
  const bridal = product.type === "bridal";
  return (
    <button
      onClick={() => onNavigate(`/product/${product.id}`)}
      className="product-card card group text-left flex flex-col overflow-hidden"
    >
      <div className="relative aspect-[5/6] overflow-hidden bg-cream-200">
        <img
          src={product.image_url || "/images/products/placeholder.svg"}
          alt={product.name}
          className="w-full h-full object-cover"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = "/images/products/placeholder.svg";
          }}
        />
        {bridal && (
          <span className="absolute top-3 left-3 badge bg-cream-50/90 text-gold-600 backdrop-blur">
            Bridal
          </span>
        )}
        <div className="absolute bottom-3 left-3">
          <StockBadge product={product} />
        </div>
      </div>
      <div className="p-4 flex flex-col flex-1">
        <p className="eyebrow text-[10px] mb-1">{product.category}</p>
        <h3 className="font-serif text-lg text-ink leading-tight">{product.name}</h3>
        {product.silhouette && (
          <p className="text-xs text-taupe-500 mt-0.5">{product.silhouette} · {product.fabric}</p>
        )}
        <div className="mt-auto pt-3 flex items-center justify-between">
          <span className="font-serif text-xl text-ink">{formatPrice(product.price)}</span>
          <span className="inline-flex items-center gap-1 text-xs text-taupe-500 group-hover:text-gold-600 transition-colors">
            <ShoppingBag size={14} /> View
          </span>
        </div>
      </div>
    </button>
  );
}
