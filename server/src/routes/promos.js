import { Router } from "express";
import db from "../db.js";
import { adminRequired } from "../middleware/auth.js";

const router = Router();

/**
 * POST /api/promos/validate — public. Validate a promo code against a subtotal.
 * Body: { code, subtotal }
 * Returns { valid, discount_type, discount_value, discount_amount, code }
 */
router.post("/validate", (req, res) => {
  const { code, subtotal } = req.body || {};
  if (!code || subtotal == null) {
    return res.status(400).json({ error: "code and subtotal are required" });
  }
  const promo = db
    .prepare("SELECT * FROM promo_codes WHERE code = ? AND active = 1")
    .get(String(code).toUpperCase());
  if (!promo) {
    return res.json({ valid: false, discount_amount: 0 });
  }
  const sub = Number(subtotal);
  const discount =
    promo.discount_type === "percent"
      ? Math.round(sub * (promo.discount_value / 100) * 100) / 100
      : Math.min(promo.discount_value, sub);
  res.json({
    valid: true,
    code: promo.code,
    discount_type: promo.discount_type,
    discount_value: promo.discount_value,
    discount_amount: discount,
  });
});

/** GET /api/promos — admin: list all promo codes. */
router.get("/", adminRequired, (_req, res) => {
  res.json(db.prepare("SELECT * FROM promo_codes ORDER BY id").all());
});

export default router;
