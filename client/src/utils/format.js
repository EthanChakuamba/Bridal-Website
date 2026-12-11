/** Currency + formatting helpers shared across the storefront. */

export function formatPrice(value) {
  return Number(value || 0).toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  });
}

export function slugify(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/** Map a product's aggregate stock to display text + badge color.
 *  The card-level badge reflects TOTAL stock across variants; per-variant
 *  availability is shown separately on the product detail page. */
export function stockInfo(product) {
  const total = product?.total_stock ?? 0;
  if (total === 0) {
    return { label: "Out of Stock", color: "rose", available: false };
  }
  if (total <= 5) {
    return { label: `Low Stock — Only ${total} left`, color: "amber", available: true };
  }
  return { label: `In Stock (${total} left)`, color: "green", available: true };
}

/** Distinct sizes/colors available for a product (from its variants). */
export function variantOptions(product) {
  if (!product?.variants) return { sizes: [], colors: [] };
  const sizes = [...new Set(product.variants.map((v) => v.size))];
  const colors = [...new Set(product.variants.map((v) => v.color))];
  return { sizes, colors };
}

/** Find the stock for a specific size/color combination. */
export function stockFor(product, size, color) {
  const v = product?.variants?.find(
    (x) => x.size === size && x.color === color
  );
  return v ? v.stock : 0;
}

/** Order fulfillment status display config. */
export const ORDER_STATUSES = [
  { key: "processing", label: "Processing", color: "amber" },
  { key: "tailoring", label: "Tailoring / Preparing", color: "blue" },
  { key: "shipped", label: "Shipped", color: "gold" },
  { key: "ready_for_pickup", label: "Ready for Pickup", color: "green" },
  { key: "completed", label: "Completed", color: "green" },
  { key: "cancelled", label: "Cancelled", color: "rose" },
];

export function statusInfo(statusKey) {
  return ORDER_STATUSES.find((s) => s.key === statusKey) || {
    key: statusKey,
    label: statusKey,
    color: "slate",
  };
}

/** Ordered list of statuses for the tracker timeline (fulfillment progress). */
export const TRACKER_FLOW = ["processing", "tailoring", "shipped", "ready_for_pickup", "completed"];

/** Index of the current status in the fulfillment flow (-1 if cancelled/unknown). */
export function flowIndex(statusKey) {
  const i = TRACKER_FLOW.indexOf(statusKey);
  return i;
}
