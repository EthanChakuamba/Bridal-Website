/**
 * Simple admin token auth (HMAC-signed), consistent with a demo/local app.
 * Token = base64url(payload) + "." + HMAC-SHA256(payload).
 */
import crypto from "node:crypto";

const SECRET = process.env.AUTH_SECRET || "boutique-demo-secret-change-me";

function b64url(input) {
  return Buffer.from(input).toString("base64url");
}
function b64urlDecode(str) {
  return Buffer.from(str, "base64url").toString("utf8");
}

export function createToken(admin) {
  const payload = {
    id: admin.id,
    username: admin.username,
    name: admin.name,
    role: "admin",
  };
  const body = b64url(JSON.stringify(payload));
  const sig = crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verifyToken(token) {
  if (!token || !token.includes(".")) return null;
  const [body, sig] = token.split(".");
  const expected = crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    return JSON.parse(b64urlDecode(body));
  } catch {
    return null;
  }
}

/** Reads the Bearer token and attaches req.admin. Rejects if missing/invalid. */
export function adminRequired(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ error: "Admin authentication required" });
  }
  req.admin = payload;
  next();
}
