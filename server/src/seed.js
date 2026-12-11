/**
 * Seed script — populates the database with realistic boutique demo data:
 *  - 1 admin account
 *  - 10 bridal products (wedding gowns, bridesmaid dresses, accessories)
 *  - 10 casual-wear products (dresses, tops, sets, loungewear)
 *  - per-size/color variant stock counts (incl. low-stock & out-of-stock cases)
 *  - 3 promo codes
 *  - 3 sample orders (with line items, varied statuses)
 *  - 3 sample bridal fitting appointments
 *
 * Idempotent: wipes existing rows before inserting.
 * Run with:  npm --prefix server run seed
 */
import db from "./db.js";
import crypto from "node:crypto";

// Wipe all data (exec allows multiple statements).
db.exec(`
  DELETE FROM order_items;
  DELETE FROM orders;
  DELETE FROM appointments;
  DELETE FROM product_variants;
  DELETE FROM products;
  DELETE FROM promo_codes;
  DELETE FROM admins;
  DELETE FROM sqlite_sequence WHERE name IN
    ('admins','products','product_variants','promo_codes','orders','order_items','appointments');
`);

// --- Admin ------------------------------------------------------------------
db.prepare(
  `INSERT INTO admins (username, password, name) VALUES (?,?,?)`
).run("admin", "admin123", "Boutique Manager");

// --- Promo codes ------------------------------------------------------------
const insertPromo = db.prepare(
  `INSERT INTO promo_codes (code, discount_type, discount_value, active) VALUES (?,?,?,1)`
);
insertPromo.run("WELCOME10", "percent", 10);
insertPromo.run("BRIDE15", "percent", 15);
insertPromo.run("FREESHIP", "fixed", 15);

// --- Products + variants ----------------------------------------------------
const insertProduct = db.prepare(`
  INSERT INTO products (name, type, category, description, price, image_url, silhouette, fabric, color, is_active)
  VALUES (?,?,?,?,?,?,?,?,?,1)
`);
const insertVariant = db.prepare(`
  INSERT INTO product_variants (product_id, size, color, stock)
  VALUES (?,?,?,?)
`);

/**
 * Helper: insert a product with an array of {size, color, stock} variants.
 * Returns the new product id.
 */
function addProduct(p) {
  const info = insertProduct.run(
    p.name,
    p.type,
    p.category,
    p.description,
    p.price,
    p.image_url || null,
    p.silhouette || null,
    p.fabric || null,
    p.color || null
  );
  const productId = info.lastInsertRowid;
  for (const v of p.variants) {
    insertVariant.run(productId, v.size, v.color, v.stock);
  }
  return productId;
}

const BRIDAL_SIZES = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20];

// Helper to build bridal variants across sizes for one color.
function bridalVariants(color, stocks) {
  // stocks: array of stock counts aligned to BRIDAL_SIZES
  return BRIDAL_SIZES.map((size, i) => ({ size: String(size), color, stock: stocks[i] }));
}

const products = [
  // ---------------- Bridal: Wedding Gowns ----------------
  {
    name: "Aria Lace Gown",
    type: "bridal",
    category: "Wedding Gown",
    description:
      "A timeless A-line wedding gown crafted from delicate Chantilly lace with a sweeping ivory train. Illusion neckline and covered-button back.",
    price: 1850,
    image_url: "/images/products/aria-lace-gown.svg",
    silhouette: "A-line",
    fabric: "Lace",
    color: "Ivory",
    variants: bridalVariants("Ivory", [0, 2, 4, 5, 6, 4, 3, 2, 1, 0]),
  },
  {
    name: "Celeste Satin Ballgown",
    type: "bridal",
    category: "Wedding Gown",
    description:
      "A dramatic ballgown in lustrous mikado satin with a structured bodice and full pleated skirt. Made for grand entrances.",
    price: 2400,
    image_url: "/images/products/celeste-ballgown.svg",
    silhouette: "Ballgown",
    fabric: "Satin",
    color: "White",
    variants: bridalVariants("White", [1, 1, 2, 3, 4, 3, 2, 1, 0, 0]),
  },
  {
    name: "Elara Mermaid Gown",
    type: "bridal",
    category: "Wedding Gown",
    description:
      "A figure-hugging mermaid silhouette in stretch crepe with a scalloped lace hem. Effortlessly elegant and modern.",
    price: 1980,
    image_url: "/images/products/elara-mermaid.svg",
    silhouette: "Mermaid",
    fabric: "Crepe",
    color: "Ivory",
    variants: bridalVariants("Ivory", [2, 3, 4, 5, 4, 3, 2, 1, 1, 0]),
  },
  {
    name: "Seraphine Sheath",
    type: "bridal",
    category: "Wedding Gown",
    description:
      "A minimalist sheath gown in flowing chiffon with a soft blush undertone. Perfect for intimate and destination weddings.",
    price: 1650,
    image_url: "/images/products/seraphine-sheath.svg",
    silhouette: "Sheath",
    fabric: "Chiffon",
    color: "Blush",
    variants: bridalVariants("Blush", [1, 2, 2, 3, 3, 2, 1, 1, 0, 0]),
  },
  // ---------------- Bridal: Bridesmaid ----------------
  {
    name: "Rosalind Bridesmaid Dress",
    type: "bridal",
    category: "Bridesmaid Dress",
    description:
      "A flattering A-line bridesmaid dress in airy chiffon. Adjustable spaghetti straps and a soft sage tone that suits every season.",
    price: 220,
    image_url: "/images/products/rosalind-bridesmaid.svg",
    silhouette: "A-line",
    fabric: "Chiffon",
    color: "Sage",
    variants: bridalVariants("Sage", [4, 6, 8, 10, 8, 6, 4, 3, 2, 1]),
  },
  {
    name: "Marguerite Bridesmaid Dress",
    type: "bridal",
    category: "Bridesmaid Dress",
    description:
      "A romantic tulle bridesmaid dress with a dusty rose hue and delicate ruched bodice. Comfortable and photogenic.",
    price: 245,
    image_url: "/images/products/marguerite-bridesmaid.svg",
    silhouette: "A-line",
    fabric: "Tulle",
    color: "Dusty Rose",
    variants: bridalVariants("Dusty Rose", [3, 5, 7, 9, 7, 5, 3, 2, 1, 0]),
  },
  {
    name: "Lily Bridesmaid Dress",
    type: "bridal",
    category: "Bridesmaid Dress",
    description:
      "A modern satin bridesmaid dress with a mermaid silhouette in warm champagne. Pairs beautifully with ivory gowns.",
    price: 260,
    image_url: "/images/products/lily-bridesmaid.svg",
    silhouette: "Mermaid",
    fabric: "Satin",
    color: "Champagne",
    variants: bridalVariants("Champagne", [2, 4, 6, 8, 6, 4, 3, 2, 1, 0]),
  },
  // ---------------- Bridal: Accessories ----------------
  {
    name: "Cathedral Veil",
    type: "bridal",
    category: "Bridal Accessory",
    description:
      "A flowing cathedral-length veil with a delicate lace appliqué edge. Ivory tulle that cascades elegantly to the floor.",
    price: 180,
    image_url: "/images/products/cathedral-veil.svg",
    silhouette: null,
    fabric: "Lace",
    color: "Ivory",
    variants: [
      { size: "One Size", color: "Ivory", stock: 12 },
      { size: "One Size", color: "White", stock: 8 },
    ],
  },
  {
    name: "Pearl Bridal Sash",
    type: "bridal",
    category: "Bridal Accessory",
    description:
      "A satin bridal sash embellished with hand-strung faux pearls. Adds a touch of vintage glamour to any gown.",
    price: 120,
    image_url: "/images/products/pearl-sash.svg",
    silhouette: null,
    fabric: "Satin",
    color: "Pearl",
    variants: [
      { size: "One Size", color: "Pearl", stock: 15 },
      { size: "One Size", color: "Ivory", stock: 2 },
    ],
  },
  {
    name: "Crystal Hairpiece",
    type: "bridal",
    category: "Bridal Accessory",
    description:
      "A sparkling crystal-encrusted hairpiece on a silver comb. The perfect finishing touch for an updo.",
    price: 95,
    image_url: "/images/products/crystal-hairpiece.svg",
    silhouette: null,
    fabric: "Crystal",
    color: "Silver",
    variants: [{ size: "One Size", color: "Silver", stock: 0 }],
  },
  // ---------------- Casual: Dresses ----------------
  {
    name: "Linen Day Dress",
    type: "casual",
    category: "Dress",
    description:
      "A breezy linen-blend day dress with a relaxed fit and side pockets. A warm-weather staple in soft sage.",
    price: 78,
    image_url: "/images/products/linen-day-dress.svg",
    silhouette: null,
    fabric: "Linen",
    color: "Sage",
    variants: [
      { size: "S", color: "Sage", stock: 8 },
      { size: "M", color: "Sage", stock: 12 },
      { size: "L", color: "Sage", stock: 6 },
      { size: "XL", color: "Sage", stock: 2 },
    ],
  },
  {
    name: "Floral Wrap Dress",
    type: "casual",
    category: "Dress",
    description:
      "A flattering wrap dress with a delicate navy floral print and adjustable tie waist. Effortless from desk to dinner.",
    price: 86,
    image_url: "/images/products/floral-wrap-dress.svg",
    silhouette: null,
    fabric: "Viscose",
    color: "Navy",
    variants: [
      { size: "S", color: "Navy", stock: 5 },
      { size: "M", color: "Navy", stock: 9 },
      { size: "L", color: "Navy", stock: 4 },
      { size: "XL", color: "Navy", stock: 0 },
    ],
  },
  {
    name: "Striped Midi Dress",
    type: "casual",
    category: "Dress",
    description:
      "A classic blue-and-white striped midi dress with a button-front bodice. Comfortable, breathable, and endlessly wearable.",
    price: 74,
    image_url: "/images/products/striped-midi.svg",
    silhouette: null,
    fabric: "Cotton",
    color: "Blue",
    variants: [
      { size: "S", color: "Blue", stock: 10 },
      { size: "M", color: "Blue", stock: 14 },
      { size: "L", color: "Blue", stock: 8 },
      { size: "XL", color: "Blue", stock: 3 },
    ],
  },
  // ---------------- Casual: Tops ----------------
  {
    name: "Ruffle Sleeve Top",
    type: "casual",
    category: "Top",
    description:
      "A feminine blouse with voluminous ruffle sleeves in crisp white cotton. Easily dressed up or down.",
    price: 48,
    image_url: "/images/products/ruffle-top.svg",
    silhouette: null,
    fabric: "Cotton",
    color: "White",
    variants: [
      { size: "S", color: "White", stock: 7 },
      { size: "M", color: "White", stock: 11 },
      { size: "L", color: "White", stock: 5 },
      { size: "XL", color: "White", stock: 4 },
    ],
  },
  {
    name: "Cotton Crewneck Top",
    type: "casual",
    category: "Top",
    description:
      "A soft everyday crewneck tee in premium cotton. A wardrobe essential in classic black.",
    price: 42,
    image_url: "/images/products/crewneck-top.svg",
    silhouette: null,
    fabric: "Cotton",
    color: "Black",
    variants: [
      { size: "S", color: "Black", stock: 15 },
      { size: "M", color: "Black", stock: 20 },
      { size: "L", color: "Black", stock: 12 },
      { size: "XL", color: "Black", stock: 8 },
    ],
  },
  {
    name: "Everyday Tank Top",
    type: "casual",
    category: "Top",
    description:
      "A lightweight ribbed tank top in white. The perfect layering piece or standalone for warm days.",
    price: 28,
    image_url: "/images/products/everyday-tank.svg",
    silhouette: null,
    fabric: "Cotton",
    color: "White",
    variants: [
      { size: "S", color: "White", stock: 18 },
      { size: "M", color: "White", stock: 22 },
      { size: "L", color: "White", stock: 10 },
      { size: "XL", color: "White", stock: 6 },
    ],
  },
  // ---------------- Casual: Sets ----------------
  {
    name: "Knit Lounge Set",
    type: "casual",
    category: "Set",
    description:
      "A cozy two-piece knit lounge set with a relaxed top and matching joggers in heather grey. Weekend comfort, elevated.",
    price: 92,
    image_url: "/images/products/knit-lounge-set.svg",
    silhouette: null,
    fabric: "Knit",
    color: "Grey",
    variants: [
      { size: "S", color: "Grey", stock: 6 },
      { size: "M", color: "Grey", stock: 8 },
      { size: "L", color: "Grey", stock: 4 },
      { size: "XL", color: "Grey", stock: 1 },
    ],
  },
  {
    name: "Cozy Cardigan Set",
    type: "casual",
    category: "Set",
    description:
      "A matching cardigan and camisole set in soft cream knit. Layered comfort with a polished, put-together look.",
    price: 98,
    image_url: "/images/products/cardigan-set.svg",
    silhouette: null,
    fabric: "Knit",
    color: "Cream",
    variants: [
      { size: "S", color: "Cream", stock: 5 },
      { size: "M", color: "Cream", stock: 7 },
      { size: "L", color: "Cream", stock: 3 },
      { size: "XL", color: "Cream", stock: 2 },
    ],
  },
  // ---------------- Casual: Loungewear ----------------
  {
    name: "Wide-Leg Lounge Pant",
    type: "casual",
    category: "Loungewear",
    description:
      "Flowing wide-leg lounge pants in a soft charcoal knit with an elastic waistband. Comfortable enough for all day.",
    price: 58,
    image_url: "/images/products/lounge-pant.svg",
    silhouette: null,
    fabric: "Knit",
    color: "Charcoal",
    variants: [
      { size: "S", color: "Charcoal", stock: 9 },
      { size: "M", color: "Charcoal", stock: 12 },
      { size: "L", color: "Charcoal", stock: 7 },
      { size: "XL", color: "Charcoal", stock: 4 },
    ],
  },
  {
    name: "Cotton Sleep Shirt",
    type: "casual",
    category: "Loungewear",
    description:
      "A breezy cotton sleep shirt in soft blush with a notched collar. Gentle on skin and lovely for slow mornings.",
    price: 36,
    image_url: "/images/products/sleep-shirt.svg",
    silhouette: null,
    fabric: "Cotton",
    color: "Blush",
    variants: [
      { size: "S", color: "Blush", stock: 14 },
      { size: "M", color: "Blush", stock: 16 },
      { size: "L", color: "Blush", stock: 9 },
      { size: "XL", color: "Blush", stock: 5 },
    ],
  },
];

for (const p of products) {
  addProduct(p);
}

// --- Sample orders ----------------------------------------------------------
const insertOrder = db.prepare(`
  INSERT INTO orders
    (order_number, email, customer_name, phone, shipping_method, address, city, state, zip,
     subtotal, discount, tax, shipping, total, promo_code, status)
  VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
`);
const insertOrderItem = db.prepare(`
  INSERT INTO order_items (order_id, product_id, product_name, size, color, quantity, unit_price)
  VALUES (?,?,?,?,?,?,?)
`);

const today = new Date();
function isoDate(offsetDays) {
  const d = new Date(today);
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

// Order 1 — shipped casual order
{
  const items = [
    { idx: 11, size: "M", color: "Sage", qty: 1, price: 78 }, // Linen Day Dress
    { idx: 14, size: "M", color: "Black", qty: 2, price: 42 }, // Cotton Crewneck Top
  ];
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = 12;
  const tax = +(subtotal * 0.08).toFixed(2);
  const total = +(subtotal + tax + shipping).toFixed(2);
  const info = insertOrder.run(
    "BB-100001", "sarah.miller@example.com", "Sarah Miller", "555-0142",
    "shipping", "123 Oak Avenue", "Portland", "OR", "97205",
    subtotal, 0, tax, shipping, total, null, "shipped"
  );
  const orderId = info.lastInsertRowid;
  for (const it of items) {
    const pid = db.prepare("SELECT id FROM products ORDER BY id LIMIT 1 OFFSET ?").get(it.idx - 1).id;
    insertOrderItem.run(orderId, pid, db.prepare("SELECT name FROM products WHERE id=?").get(pid).name, it.size, it.color, it.qty, it.price);
  }
}

// Order 2 — tailoring bridal order
{
  const items = [{ idx: 1, size: "8", color: "Ivory", qty: 1, price: 1850 }]; // Aria Lace Gown
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const discount = +(subtotal * 0.15).toFixed(2); // BRIDE15
  const afterDiscount = subtotal - discount;
  const shipping = 0;
  const tax = +(afterDiscount * 0.08).toFixed(2);
  const total = +(afterDiscount + tax + shipping).toFixed(2);
  const info = insertOrder.run(
    "BB-100002", "emma.davis@example.com", "Emma Davis", "555-0188",
    "pickup", null, null, null, null,
    subtotal, discount, tax, shipping, total, "BRIDE15", "tailoring"
  );
  const orderId = info.lastInsertRowid;
  for (const it of items) {
    const pid = db.prepare("SELECT id FROM products ORDER BY id LIMIT 1 OFFSET ?").get(it.idx - 1).id;
    insertOrderItem.run(orderId, pid, db.prepare("SELECT name FROM products WHERE id=?").get(pid).name, it.size, it.color, it.qty, it.price);
  }
}

// Order 3 — processing casual order
{
  const items = [
    { idx: 16, size: "M", color: "Grey", qty: 1, price: 92 }, // Knit Lounge Set
    { idx: 19, size: "L", color: "Blush", qty: 1, price: 36 }, // Cotton Sleep Shirt
  ];
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const discount = +(subtotal * 0.1).toFixed(2); // WELCOME10
  const afterDiscount = subtotal - discount;
  const shipping = 12;
  const tax = +(afterDiscount * 0.08).toFixed(2);
  const total = +(afterDiscount + tax + shipping).toFixed(2);
  const info = insertOrder.run(
    "BB-100003", "olivia.green@example.com", "Olivia Green", "555-0173",
    "shipping", "456 Maple Street", "Austin", "TX", "78701",
    subtotal, discount, tax, shipping, total, "WELCOME10", "processing"
  );
  const orderId = info.lastInsertRowid;
  for (const it of items) {
    const pid = db.prepare("SELECT id FROM products ORDER BY id LIMIT 1 OFFSET ?").get(it.idx - 1).id;
    insertOrderItem.run(orderId, pid, db.prepare("SELECT name FROM products WHERE id=?").get(pid).name, it.size, it.color, it.qty, it.price);
  }
}

// --- Sample bridal fitting appointments ------------------------------------
const insertAppt = db.prepare(`
  INSERT INTO appointments
    (bride_name, email, phone, appointment_date, appointment_time, preferred_styles, status, notes)
  VALUES (?,?,?,?,?,?,?,?)
`);
insertAppt.run(
  "Grace Thompson", "grace.t@example.com", "555-0201",
  isoDate(3), "14:00",
  "Aria Lace Gown, Elara Mermaid Gown", "confirmed",
  "Bringing 2 guests. Interested in A-line and mermaid silhouettes."
);
insertAppt.run(
  "Hannah Lee", "hannah.lee@example.com", "555-0202",
  isoDate(7), "11:00",
  "Celeste Satin Ballgown", "pending",
  "First-time bride, wants a grand ballgown look."
);
insertAppt.run(
  "Isabella Martinez", "isabella.m@example.com", "555-0203",
  isoDate(-2), "16:30",
  "Seraphine Sheath", "completed",
  "Purchased the Seraphine Sheath in Blush."
);

console.log("✅ Seed complete.");
console.log(`   Admins:          ${db.prepare("SELECT COUNT(*) c FROM admins").get().c}`);
console.log(`   Products:        ${db.prepare("SELECT COUNT(*) c FROM products").get().c}`);
console.log(`   Variants:        ${db.prepare("SELECT COUNT(*) c FROM product_variants").get().c}`);
console.log(`   Promo codes:     ${db.prepare("SELECT COUNT(*) c FROM promo_codes").get().c}`);
console.log(`   Orders:          ${db.prepare("SELECT COUNT(*) c FROM orders").get().c}`);
console.log(`   Order items:     ${db.prepare("SELECT COUNT(*) c FROM order_items").get().c}`);
console.log(`   Appointments:    ${db.prepare("SELECT COUNT(*) c FROM appointments").get().c}`);
console.log("");
console.log("Demo login:");
console.log("  Admin → username: admin   password: admin123");
console.log("");
console.log("Promo codes: WELCOME10 (10%), BRIDE15 (15%), FREESHIP ($15 off)");
