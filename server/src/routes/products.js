import { Router } from "express";
import db from "../db.js";
import { adminRequired } from "../middleware/auth.js";

const router = Router();

/**
 * Attach variants + a stock summary to a product row.
 * Returns: { ...product, variants: [...], total_stock, stock_status }
 * stock_status: 'out' (0) | 'low' (<=2) | 'in' (>2)
 */
function withVariants(product) {
  if (!product) return null;
  const variants = db
    .prepare(
      `SELECT id, size, color, stock FROM product_variants
       WHERE product_id = ? ORDER BY id`
    )
    .all(product.id);
  const totalStock = variants.reduce((s, v) => s + v.stock, 0);
  const anyPositive = variants.some((v) => v.stock > 0);
  const minPositive = Math.min(
    ...variants.filter((v) => v.stock > 0).map((v) => v.stock),
    Infinity
  );
  let stock_status = "out";
  if (anyPositive) stock_status = minPositive <= 2 ? "low" : "in";
  return { ...product, variants, total_stock: totalStock, stock_status };
}

/**
 * GET /api/products?type=bridal|casual&category=&silhouette=&fabric=&color=&size=&min_price=&max_price=&search=
 * Public. Returns products (with variants) matching all provided filters.
 */
router.get("/", (req, res) => {
  const {
    type,
    category,
    silhouette,
    fabric,
    color,
    size,
    min_price,
    max_price,
    search,
  } = req.query;

  let sql = `SELECT * FROM products WHERE is_active = 1`;
  const params = [];
  if (type) {
    sql += ` AND type = ?`;
    params.push(type);
  }
  if (category) {
    sql += ` AND category = ?`;
    params.push(category);
  }
  if (silhouette) {
    sql += ` AND silhouette = ?`;
    params.push(silhouette);
  }
  if (fabric) {
    sql += ` AND fabric = ?`;
    params.push(fabric);
  }
  if (color) {
    // Match either the product's base color or any variant color.
    sql += ` AND (color = ? OR EXISTS (
      SELECT 1 FROM product_variants pv WHERE pv.product_id = products.id AND pv.color = ?))`;
    params.push(color, color);
  }
  if (size) {
    sql += ` AND EXISTS (
      SELECT 1 FROM product_variants pv WHERE pv.product_id = products.id AND pv.size = ?)`;
    params.push(size);
  }
  if (min_price != null && min_price !== "") {
    sql += ` AND price >= ?`;
    params.push(Number(min_price));
  }
  if (max_price != null && max_price !== "") {
    sql += ` AND price <= ?`;
    params.push(Number(max_price));
  }
  if (search) {
    sql += ` AND (name LIKE ? OR description LIKE ?)`;
    params.push(`%${search}%`, `%${search}%`);
  }
  sql += ` ORDER BY type, category, name`;

  const rows = db.prepare(sql).all(...params);
  res.json(rows.map(withVariants));
});

/** GET /api/products/facets?type=bridal|casual — distinct filter values for a collection. */
router.get("/facets", (req, res) => {
  const { type } = req.query;
  const baseWhere = type ? `WHERE is_active = 1 AND type = ?` : `WHERE is_active = 1`;
  const params = type ? [type] : [];
  const categories = db.prepare(`SELECT DISTINCT category FROM products ${baseWhere} ORDER BY category`).all(...params).map((r) => r.category);
  const silhouettes = db.prepare(`SELECT DISTINCT silhouette FROM products ${baseWhere} AND silhouette IS NOT NULL ORDER BY silhouette`).all(...params).map((r) => r.silhouette);
  const fabrics = db.prepare(`SELECT DISTINCT fabric FROM products ${baseWhere} AND fabric IS NOT NULL ORDER BY fabric`).all(...params).map((r) => r.fabric);
  const colors = db
    .prepare(
      `SELECT DISTINCT color FROM (
         SELECT color FROM products ${baseWhere} AND color IS NOT NULL
         UNION
         SELECT pv.color FROM product_variants pv
         JOIN products p ON p.id = pv.product_id
         ${type ? `WHERE p.is_active = 1 AND p.type = ?` : `WHERE p.is_active = 1`}
       ) ORDER BY color`
    )
    .all(...params, ...(type ? [type] : []))
    .map((r) => r.color);
  const sizes = db
    .prepare(
      `SELECT DISTINCT pv.size FROM product_variants pv
       JOIN products p ON p.id = pv.product_id
       ${type ? `WHERE p.is_active = 1 AND p.type = ?` : `WHERE p.is_active = 1`}
       ORDER BY CAST(pv.size AS INTEGER), pv.size`
    )
    .all(...params)
    .map((r) => r.size);
  res.json({ categories, silhouettes, fabrics, colors, sizes });
});

/** GET /api/products/:id — single product with variants. */
router.get("/:id", (req, res) => {
  const product = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  res.json(withVariants(product));
});

/**
 * GET /api/products/:id/stock?size=&color= — exact stock for one variant.
 * Used by the Add-to-cart flow to validate availability in real time.
 */
router.get("/:id/stock", (req, res) => {
  const { size, color } = req.query;
  if (!size || !color) {
    return res.status(400).json({ error: "size and color are required" });
  }
  const variant = db
    .prepare(
      "SELECT id, size, color, stock FROM product_variants WHERE product_id = ? AND size = ? AND color = ?"
    )
    .get(req.params.id, size, color);
  if (!variant) {
    return res.json({ stock: 0, available: false });
  }
  res.json({ stock: variant.stock, available: variant.stock > 0 });
});

// ---- Admin-only CRUD below -------------------------------------------------

/** POST /api/products — create a product with variants. */
router.post("/", adminRequired, (req, res) => {
  const { name, type, category, description, price, image_url, silhouette, fabric, color, variants } =
    req.body || {};
  if (!name || !type || !category) {
    return res.status(400).json({ error: "name, type, and category are required" });
  }
  const create = db.transaction(() => {
    const info = db
      .prepare(
        `INSERT INTO products (name, type, category, description, price, image_url, silhouette, fabric, color, is_active)
         VALUES (?,?,?,?,?,?,?,?,?,1)`
      )
      .run(
        name,
        type,
        category,
        description || null,
        Number(price) || 0,
        image_url || null,
        silhouette || null,
        fabric || null,
        color || null
      );
    const productId = info.lastInsertRowid;
    if (Array.isArray(variants)) {
      const stmt = db.prepare(
        `INSERT OR IGNORE INTO product_variants (product_id, size, color, stock) VALUES (?,?,?,?)`
      );
      for (const v of variants) {
        stmt.run(productId, v.size, v.color, Number(v.stock) || 0);
      }
    }
    return productId;
  });
  try {
    const id = create();
    res.status(201).json(withVariants(db.prepare("SELECT * FROM products WHERE id = ?").get(id)));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/** PUT /api/products/:id — update product fields. */
router.put("/:id", adminRequired, (req, res) => {
  const product = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  const {
    name,
    type,
    category,
    description,
    price,
    image_url,
    silhouette,
    fabric,
    color,
    is_active,
  } = req.body || {};
  db.prepare(
    `UPDATE products SET
       name = ?, type = ?, category = ?, description = ?, price = ?, image_url = ?,
       silhouette = ?, fabric = ?, color = ?, is_active = ?
     WHERE id = ?`
  ).run(
    name ?? product.name,
    type ?? product.type,
    category ?? product.category,
    description ?? product.description,
    price != null ? Number(price) : product.price,
    image_url !== undefined ? image_url : product.image_url,
    silhouette !== undefined ? silhouette : product.silhouette,
    fabric !== undefined ? fabric : product.fabric,
    color !== undefined ? color : product.color,
    is_active != null ? (is_active ? 1 : 0) : product.is_active,
    product.id
  );
  res.json(withVariants(db.prepare("SELECT * FROM products WHERE id = ?").get(product.id)));
});

/**
 * PUT /api/products/:id/variants — replace all variants for a product.
 * Body: { variants: [{ size, color, stock }] }
 */
router.put("/:id/variants", adminRequired, (req, res) => {
  const product = db.prepare("SELECT id FROM products WHERE id = ?").get(req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  const { variants } = req.body || {};
  if (!Array.isArray(variants)) {
    return res.status(400).json({ error: "variants must be an array" });
  }
  const replace = db.transaction(() => {
    db.prepare("DELETE FROM product_variants WHERE product_id = ?").run(product.id);
    const stmt = db.prepare(
      `INSERT INTO product_variants (product_id, size, color, stock) VALUES (?,?,?,?)`
    );
    for (const v of variants) {
      stmt.run(product.id, v.size, v.color, Number(v.stock) || 0);
    }
  });
  replace();
  res.json(withVariants(db.prepare("SELECT * FROM products WHERE id = ?").get(product.id)));
});

/**
 * PATCH /api/products/:id/stock — adjust a single variant's stock.
 * Body: { size, color, stock }   (stock is the new absolute count)
 */
router.patch("/:id/stock", adminRequired, (req, res) => {
  const { size, color, stock } = req.body || {};
  if (!size || !color || stock == null) {
    return res.status(400).json({ error: "size, color, and stock are required" });
  }
  const result = db
    .prepare(
      `UPDATE product_variants SET stock = ? WHERE product_id = ? AND size = ? AND color = ?`
    )
    .run(Number(stock), req.params.id, size, color);
  if (result.changes === 0) {
    // Variant doesn't exist yet — create it.
    db.prepare(
      `INSERT INTO product_variants (product_id, size, color, stock) VALUES (?,?,?,?)`
    ).run(req.params.id, size, color, Number(stock));
  }
  res.json(withVariants(db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id)));
});

/** DELETE /api/products/:id — soft delete (deactivate). */
router.delete("/:id", adminRequired, (req, res) => {
  const product = db.prepare("SELECT id FROM products WHERE id = ?").get(req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  db.prepare("UPDATE products SET is_active = 0 WHERE id = ?").run(product.id);
  res.json({ success: true });
});

export default router;
