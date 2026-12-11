import { Router } from "express";
import db from "../db.js";
import { adminRequired } from "../middleware/auth.js";

const router = Router();

const TAX_RATE = 0.08;
const SHIPPING_FLAT = 12;
const FREE_SHIPPING_THRESHOLD = 250;

/** Format a product row joined to its order line items. */
function orderWithItems(order) {
  if (!order) return null;
  const items = db
    .prepare(
      `SELECT id, product_id, product_name, size, color, quantity, unit_price
       FROM order_items WHERE order_id = ? ORDER BY id`
    )
    .all(order.id);
  return { ...order, items };
}

function computeTotals(subtotal, discount, shippingMethod) {
  const afterDiscount = Math.max(0, subtotal - discount);
  const tax = Math.round(afterDiscount * TAX_RATE * 100) / 100;
  let shipping = 0;
  if (shippingMethod === "shipping") {
    shipping = afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT;
  }
  const total = Math.round((afterDiscount + tax + shipping) * 100) / 100;
  return { tax, shipping, total, afterDiscount };
}

/**
 * POST /api/orders — place an order.
 * Body: {
 *   email, customer_name, phone, shipping_method ('shipping'|'pickup'),
 *   address, city, state, zip (for shipping),
 *   promo_code (optional),
 *   items: [{ product_id, size, color, quantity }]
 * }
 *
 * Validates each variant has enough stock, deducts atomically, and returns the
 * created order (with items) + order_number for the confirmation page.
 */
router.post("/", (req, res) => {
  const {
    email,
    customer_name,
    phone,
    shipping_method,
    address,
    city,
    state,
    zip,
    promo_code,
    items,
  } = req.body || {};

  if (!email || !customer_name) {
    return res.status(400).json({ error: "email and customer_name are required" });
  }
  if (!["shipping", "pickup"].includes(shipping_method)) {
    return res.status(400).json({ error: "shipping_method must be 'shipping' or 'pickup'" });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "items must be a non-empty array" });
  }
  if (shipping_method === "shipping" && (!address || !city || !state || !zip)) {
    return res.status(400).json({ error: "Shipping requires a full address" });
  }

  const placeOrder = db.transaction(() => {
    // Resolve each item: fetch product + variant, validate stock, compute price.
    const resolved = [];
    let subtotal = 0;
    for (const it of items) {
      const product = db.prepare("SELECT * FROM products WHERE id = ? AND is_active = 1").get(it.product_id);
      if (!product) throw new Error(`Product ${it.product_id} not found`);
      const qty = Number(it.quantity);
      if (!Number.isInteger(qty) || qty < 1) {
        throw new Error(`Invalid quantity for ${product.name}`);
      }
      const variant = db
        .prepare(
          "SELECT id, stock FROM product_variants WHERE product_id = ? AND size = ? AND color = ?"
        )
        .get(it.product_id, it.size, it.color);
      if (!variant) {
        throw new Error(`${product.name} — size ${it.size} / ${it.color} is not available`);
      }
      if (variant.stock < qty) {
        throw new Error(
          `${product.name} (${it.size}, ${it.color}) — only ${variant.stock} left in stock`
        );
      }
      resolved.push({
        product_id: product.id,
        product_name: product.name,
        size: it.size,
        color: it.color,
        quantity: qty,
        unit_price: product.price,
        variant_id: variant.id,
      });
      subtotal += product.price * qty;
    }

    // Promo code.
    let discount = 0;
    let appliedPromo = null;
    if (promo_code) {
      const promo = db
        .prepare("SELECT * FROM promo_codes WHERE code = ? AND active = 1")
        .get(promo_code.toUpperCase());
      if (promo) {
        discount =
          promo.discount_type === "percent"
            ? Math.round(subtotal * (promo.discount_value / 100) * 100) / 100
            : Math.min(promo.discount_value, subtotal);
        appliedPromo = promo.code;
      }
    }

    const totals = computeTotals(subtotal, discount, shipping_method);

    // Insert the order first to get an id, then derive a unique order number.
    const info = db
      .prepare(
        `INSERT INTO orders
          (order_number, email, customer_name, phone, shipping_method, address, city, state, zip,
           subtotal, discount, tax, shipping, total, promo_code, status)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
      )
      .run(
        "TEMP",
        email,
        customer_name,
        phone || null,
        shipping_method,
        address || null,
        city || null,
        state || null,
        zip || null,
        subtotal,
        discount,
        totals.tax,
        totals.shipping,
        totals.total,
        appliedPromo,
        "processing"
      );
    const orderId = info.lastInsertRowid;
    const orderNumber = `BB-${String(100000 + Number(orderId)).padStart(6, "0")}`;
    db.prepare("UPDATE orders SET order_number = ? WHERE id = ?").run(orderNumber, orderId);

    // Insert line items + deduct stock.
    const itemStmt = db.prepare(
      `INSERT INTO order_items (order_id, product_id, product_name, size, color, quantity, unit_price)
       VALUES (?,?,?,?,?,?,?)`
    );
    const deductStmt = db.prepare(
      "UPDATE product_variants SET stock = stock - ? WHERE id = ?"
    );
    for (const r of resolved) {
      itemStmt.run(orderId, r.product_id, r.product_name, r.size, r.color, r.quantity, r.unit_price);
      deductStmt.run(r.quantity, r.variant_id);
    }

    return orderId;
  });

  try {
    const orderId = placeOrder();
    const order = orderWithItems(db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId));
    res.status(201).json(order);
  } catch (err) {
    // Stock/validation errors are 409 (conflict); others 400.
    const status = /stock|not available|only/i.test(err.message) ? 409 : 400;
    res.status(status).json({ error: err.message });
  }
});

/** GET /api/orders/track?order_number=&email= — customer order lookup. */
router.get("/track", (req, res) => {
  const { order_number, email } = req.query;
  if (!order_number || !email) {
    return res.status(400).json({ error: "order_number and email are required" });
  }
  const order = db
    .prepare(
      `SELECT * FROM orders WHERE order_number = ? AND email = ?`
    )
    .get(order_number.toUpperCase(), email.toLowerCase());
  if (!order) {
    return res.status(404).json({ error: "No order found with those details" });
  }
  res.json(orderWithItems(order));
});

/** GET /api/orders — admin: list all orders (optionally filtered by status). */
router.get("/", adminRequired, (req, res) => {
  let sql = `SELECT * FROM orders`;
  const params = [];
  if (req.query.status) {
    sql += ` WHERE status = ?`;
    params.push(req.query.status);
  }
  sql += ` ORDER BY created_at DESC`;
  const orders = db.prepare(sql).all(...params);
  res.json(orders.map(orderWithItems));
});

/** GET /api/orders/:id — admin: single order with items. */
router.get("/:id", adminRequired, (req, res) => {
  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found" });
  res.json(orderWithItems(order));
});

/** PATCH /api/orders/:id/status — admin: update fulfillment status. */
router.patch("/:id/status", adminRequired, (req, res) => {
  const { status } = req.body || {};
  const allowed = ["processing", "tailoring", "shipped", "ready_for_pickup", "completed", "cancelled"];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${allowed.join(", ")}` });
  }
  const order = db.prepare("SELECT id FROM orders WHERE id = ?").get(req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found" });
  db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, order.id);
  res.json(orderWithItems(db.prepare("SELECT * FROM orders WHERE id = ?").get(order.id)));
});

export default router;
