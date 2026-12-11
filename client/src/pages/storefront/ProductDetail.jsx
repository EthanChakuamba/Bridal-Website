import { useEffect, useMemo, useState } from "react";
import { Minus, Plus, ShoppingBag, Check, ChevronLeft, CalendarHeart, AlertCircle, Truck } from "lucide-react";
import { api } from "../../api/client.js";
import { Spinner, Badge, EmptyState } from "../../components/ui.jsx";
import StockBadge from "../../components/StockBadge.jsx";
import FittingModal from "../../components/FittingModal.jsx";
import { useCart } from "../../context/CartContext.jsx";
import { formatPrice, stockInfo, stockFor } from "../../utils/format.js";

export default function ProductDetail({ productId, navigate }) {
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [qty, setQty] = useState(1);
  const [variantStock, setVariantStock] = useState(null);
  const [added, setAdded] = useState(false);
  const [fittingOpen, setFittingOpen] = useState(false);
  const { addItem } = useCart();

  useEffect(() => {
    setLoading(true);
    setError("");
    setProduct(null);
    api
      .getProduct(productId)
      .then((p) => {
        setProduct(p);
        // Default to first available size/color.
        const avail = p.variants.find((v) => v.stock > 0) || p.variants[0];
        if (avail) {
          setSize(avail.size);
          setColor(avail.color);
        }
        // Related items in the same category (excluding this one).
        api.listProducts({ type: p.type }).then((all) => {
          setRelated(all.filter((x) => x.id !== p.id && x.category === p.category).slice(0, 4));
        });
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [productId]);

  // Fetch exact stock for the selected variant whenever it changes.
  useEffect(() => {
    if (!product || !size || !color) return;
    setVariantStock(null);
    api.variantStock(product.id, size, color).then((r) => setVariantStock(r.stock));
  }, [product, size, color]);

  const sizes = useMemo(() => (product ? [...new Set(product.variants.map((v) => v.size))] : []), [product]);
  const colors = useMemo(() => (product ? [...new Set(product.variants.map((v) => v.color))] : []), [product]);

  if (loading) return <Spinner label="Loading product…" />;
  if (error)
    return (
      <EmptyState
        icon={AlertCircle}
        title="Product not found"
        subtitle={error}
        action={<button onClick={() => navigate("/")} className="btn-primary">Return home</button>}
      />
    );
  if (!product) return null;

  const info = stockInfo(product);
  const selectedStock = variantStock != null ? variantStock : stockFor(product, size, color);
  const canAdd = selectedStock > 0 && qty <= selectedStock;
  const bridal = product.type === "bridal";

  function addToCart() {
    if (!canAdd) return;
    addItem(product, size, color, qty, selectedStock);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  function changeSize(newSize) {
    setSize(newSize);
    // If the current color isn't available in the new size, pick a valid one.
    const validColors = product.variants
      .filter((v) => v.size === newSize && v.stock > 0)
      .map((v) => v.color);
    if (!validColors.includes(color) && validColors.length > 0) {
      setColor(validColors[0]);
    }
    setQty(1);
  }

  function changeColor(newColor) {
    setColor(newColor);
    setQty(1);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
      <button onClick={() => navigate(bridal ? "/bridal" : "/casual")} className="inline-flex items-center gap-1 text-sm text-taupe-500 hover:text-gold-600 mb-6">
        <ChevronLeft size={16} /> Back to {bridal ? "Bridal" : "Casual Wear"}
      </button>

      <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
        {/* Image */}
        <div className="relative">
          <div className="aspect-[4/5] overflow-hidden bg-cream-200 rounded-sm">
            <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
          </div>
          {bridal && (
            <span className="absolute top-4 left-4 badge bg-cream-50/90 text-gold-600 backdrop-blur">
              Bridal
            </span>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <p className="eyebrow">{product.category}</p>
          <h1 className="font-serif text-3xl md:text-4xl text-ink mt-1">{product.name}</h1>
          <p className="font-serif text-2xl text-gold-600 mt-2">{formatPrice(product.price)}</p>

          <div className="mt-4">
            <StockBadge product={product} />
          </div>

          <p className="text-taupe-600 mt-4 leading-relaxed">{product.description}</p>

          {/* Attribute chips */}
          {(product.silhouette || product.fabric) && (
            <div className="flex flex-wrap gap-2 mt-4">
              {product.silhouette && <Badge color="blush">{product.silhouette}</Badge>}
              {product.fabric && <Badge color="slate">{product.fabric}</Badge>}
              {product.color && <Badge color="gold">{product.color}</Badge>}
            </div>
          )}

          {/* Size selector */}
          {sizes.length > 0 && (
            <div className="mt-6">
              <label className="label">Size {size && <span className="text-ink normal-case tracking-normal">· {size}</span>}</label>
              <div className="flex flex-wrap gap-2">
                {sizes.map((s) => {
                  const hasStock = product.variants.some((v) => v.size === s && v.stock > 0);
                  return (
                    <button
                      key={s}
                      onClick={() => changeSize(s)}
                      disabled={!hasStock}
                      className={`min-w-[3rem] px-3 py-2 text-sm rounded-sm border transition-colors ${
                        size === s
                          ? "border-ink bg-ink text-cream-50"
                          : hasStock
                          ? "border-taupe-200 text-taupe-700 hover:border-gold-500"
                          : "border-cream-200 text-taupe-300 line-through cursor-not-allowed"
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Color selector */}
          {colors.length > 1 && (
            <div className="mt-5">
              <label className="label">Color {color && <span className="text-ink normal-case tracking-normal">· {color}</span>}</label>
              <div className="flex flex-wrap gap-2">
                {colors.map((c) => {
                  const hasStock = product.variants.some((v) => v.color === c && v.size === size && v.stock > 0);
                  return (
                    <button
                      key={c}
                      onClick={() => changeColor(c)}
                      className={`px-3 py-1.5 text-xs rounded-full border transition-colors ${
                        color === c
                          ? "border-ink bg-ink text-cream-50"
                          : hasStock
                          ? "border-taupe-200 text-taupe-600 hover:border-gold-500"
                          : "border-cream-200 text-taupe-300 cursor-not-allowed"
                      }`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Variant stock detail */}
          {size && color && (
            <p className="text-xs mt-4 text-taupe-500">
              {selectedStock > 0
                ? selectedStock <= 2
                  ? `Only ${selectedStock} left in ${size} / ${color} — order soon`
                  : `${selectedStock} in stock in ${size} / ${color}`
                : `Out of stock in ${size} / ${color}`}
            </p>
          )}

          {/* Quantity + add to cart */}
          <div className="flex items-center gap-3 mt-6">
            <div className="inline-flex items-center border border-taupe-200 rounded-sm">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="p-2.5 hover:bg-cream-200"
                aria-label="Decrease quantity"
              >
                <Minus size={16} />
              </button>
              <span className="px-4 text-sm font-medium min-w-[2.5rem] text-center">{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(selectedStock, q + 1))}
                disabled={qty >= selectedStock}
                className="p-2.5 hover:bg-cream-200 disabled:opacity-40"
                aria-label="Increase quantity"
              >
                <Plus size={16} />
              </button>
            </div>
            <button
              onClick={addToCart}
              disabled={!canAdd}
              className="btn-primary flex-1"
            >
              {added ? (
                <>
                  <Check size={16} /> Added to cart
                </>
              ) : info.available ? (
                <>
                  <ShoppingBag size={16} /> Add to Cart · {formatPrice(product.price * qty)}
                </>
              ) : (
                "Out of Stock"
              )}
            </button>
          </div>

          {/* Bridal fitting CTA */}
          {bridal && (
            <button onClick={() => setFittingOpen(true)} className="btn-outline mt-3">
              <CalendarHeart size={16} /> Book a Fitting for This Gown
            </button>
          )}

          {/* Shipping note */}
          <div className="flex items-center gap-2 mt-6 text-xs text-taupe-500 border-t border-cream-200 pt-4">
            <Truck size={14} /> Complimentary shipping over $250 · Free returns within 14 days
          </div>
        </div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="font-serif text-2xl text-ink mb-6">You may also love</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {related.map((p) => (
              <button
                key={p.id}
                onClick={() => navigate(`/product/${p.id}`)}
                className="product-card card overflow-hidden text-left"
              >
                <div className="aspect-[5/6] overflow-hidden bg-cream-200">
                  <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" loading="lazy" />
                </div>
                <div className="p-3">
                  <p className="font-serif text-sm text-ink">{p.name}</p>
                  <p className="text-xs text-gold-600 mt-0.5">{formatPrice(p.price)}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      <FittingModal
        open={fittingOpen}
        onClose={() => setFittingOpen(false)}
        defaultStyles={product.name}
      />
    </div>
  );
}
