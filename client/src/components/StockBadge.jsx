import { CheckCircle2, AlertCircle, XCircle } from "lucide-react";
import { Badge } from "./ui.jsx";
import { stockInfo } from "../utils/format.js";

/**
 * Stock badge shown on product cards and detail pages.
 * In Stock (n left) | Low Stock — Only n left | Out of Stock
 */
export default function StockBadge({ product, size }) {
  const info = stockInfo(product);
  const Icon =
    info.color === "green" ? CheckCircle2 : info.color === "amber" ? AlertCircle : XCircle;
  return (
    <Badge color={info.color}>
      <Icon size={12} className="mr-1" />
      {info.label}
    </Badge>
  );
}
