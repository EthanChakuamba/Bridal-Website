import express from "express";
import cors from "cors";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import fs from "fs";
import db from "./db.js";
import authRoutes from "./routes/auth.js";
import productRoutes from "./routes/products.js";
import orderRoutes from "./routes/orders.js";
import appointmentRoutes from "./routes/appointments.js";
import promoRoutes from "./routes/promos.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

const app = express();
const PORT = process.env.PORT || 4001;

app.use(cors());
app.use(express.json());

// Request logger — handy when running locally.
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()}  ${req.method} ${req.url}`);
  next();
});

// Serve static placeholder product images (SVGs) so cards render without uploads.
const publicDir = join(__dirname, "..", "..", "client", "public");
app.use("/images", express.static(join(publicDir, "images")));

// Health check.
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    time: new Date().toISOString(),
    counts: {
      admins: db.prepare("SELECT COUNT(*) c FROM admins").get().c,
      products: db.prepare("SELECT COUNT(*) c FROM products WHERE is_active = 1").get().c,
      variants: db.prepare("SELECT COUNT(*) c FROM product_variants").get().c,
      orders: db.prepare("SELECT COUNT(*) c FROM orders").get().c,
      appointments: db.prepare("SELECT COUNT(*) c FROM appointments").get().c,
    },
  });
});

// API routes.
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/promos", promoRoutes);

// In production, serve the built client.
const clientDist = join(__dirname, "..", "..", "client", "dist");
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get("*", (req, res, next) => {
    if (req.url.startsWith("/api") || req.url.startsWith("/images")) return next();
    res.sendFile(join(clientDist, "index.html"));
  });
}

app.use((err, _req, res, _next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`\n🛍️  Bridal Boutique API running at http://localhost:${PORT}`);
  console.log(`   Health check:  http://localhost:${PORT}/api/health`);
  console.log(`   Admin login:    admin / admin123\n`);
});
