import { Router } from "express";
import db from "../db.js";
import { createToken, verifyToken } from "../middleware/auth.js";

const router = Router();

/**
 * POST /api/auth/login
 * Body: { username, password }
 */
router.post("/login", (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: "username and password are required" });
  }
  const admin = db
    .prepare("SELECT * FROM admins WHERE username = ? AND password = ?")
    .get(username, password);
  if (!admin) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  const token = createToken({ id: admin.id, username: admin.username, name: admin.name });
  res.json({
    token,
    admin: { id: admin.id, username: admin.username, name: admin.name },
  });
});

/** GET /api/auth/me — current admin profile from the token. */
router.get("/me", (req, res) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  const payload = verifyToken(token);
  if (!payload) return res.status(401).json({ error: "Not authenticated" });
  const admin = db
    .prepare("SELECT id, username, name FROM admins WHERE id = ?")
    .get(payload.id);
  if (!admin) return res.status(404).json({ error: "Admin not found" });
  res.json(admin);
});

export default router;
