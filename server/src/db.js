import Database from "better-sqlite3";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import fs from "fs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataDir = join(__dirname, "..", "data");

// Ensure the data directory exists so SQLite can write the .db file.
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = join(dataDir, "boutique.db");
const db = new Database(dbPath);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

/**
 * Apply the schema idempotently (CREATE TABLE IF NOT EXISTS), so it is safe to
 * run on every server boot as well as from the dedicated seed script.
 *
 * Stock is tracked PER VARIANT (product × size × color), which lets the
 * storefront show exact availability and the order flow deduct the right count.
 */
export function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      username    TEXT NOT NULL UNIQUE,
      password    TEXT NOT NULL,
      name        TEXT NOT NULL,
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      name        TEXT NOT NULL,
      type        TEXT NOT NULL CHECK (type IN ('bridal','casual')),
      category    TEXT NOT NULL,
      description TEXT,
      price       REAL NOT NULL DEFAULT 0,
      image_url   TEXT,
      silhouette  TEXT,
      fabric      TEXT,
      color       TEXT,
      is_active   INTEGER NOT NULL DEFAULT 1,
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS product_variants (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id  INTEGER NOT NULL,
      size        TEXT NOT NULL,
      color       TEXT NOT NULL,
      stock       INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
      UNIQUE (product_id, size, color)
    );

    CREATE TABLE IF NOT EXISTS promo_codes (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      code          TEXT NOT NULL UNIQUE,
      discount_type TEXT NOT NULL CHECK (discount_type IN ('percent','fixed')),
      discount_value REAL NOT NULL,
      active        INTEGER NOT NULL DEFAULT 1,
      created_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number    TEXT NOT NULL UNIQUE,
      email           TEXT NOT NULL,
      customer_name   TEXT NOT NULL,
      phone           TEXT,
      shipping_method TEXT NOT NULL CHECK (shipping_method IN ('shipping','pickup')),
      address         TEXT,
      city            TEXT,
      state           TEXT,
      zip             TEXT,
      subtotal        REAL NOT NULL DEFAULT 0,
      discount        REAL NOT NULL DEFAULT 0,
      tax             REAL NOT NULL DEFAULT 0,
      shipping        REAL NOT NULL DEFAULT 0,
      total           REAL NOT NULL DEFAULT 0,
      promo_code      TEXT,
      status          TEXT NOT NULL DEFAULT 'processing'
                      CHECK (status IN ('processing','tailoring','shipped','ready_for_pickup','completed','cancelled')),
      created_at      TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id      INTEGER NOT NULL,
      product_id    INTEGER,
      product_name  TEXT NOT NULL,
      size          TEXT,
      color         TEXT,
      quantity      INTEGER NOT NULL DEFAULT 1,
      unit_price    REAL NOT NULL DEFAULT 0,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      bride_name      TEXT NOT NULL,
      email           TEXT NOT NULL,
      phone           TEXT,
      appointment_date TEXT NOT NULL,
      appointment_time TEXT NOT NULL,
      preferred_styles TEXT,
      status          TEXT NOT NULL DEFAULT 'pending'
                      CHECK (status IN ('pending','confirmed','completed','cancelled')),
      notes           TEXT,
      created_at      TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

initSchema();

export default db;
