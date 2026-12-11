import { Router } from "express";
import db from "../db.js";
import { adminRequired } from "../middleware/auth.js";

const router = Router();

/**
 * POST /api/appointments — public. Book a bridal fitting.
 * Body: { bride_name, email, phone, appointment_date, appointment_time, preferred_styles, notes }
 */
router.post("/", (req, res) => {
  const { bride_name, email, phone, appointment_date, appointment_time, preferred_styles, notes } =
    req.body || {};
  if (!bride_name || !email || !appointment_date || !appointment_time) {
    return res.status(400).json({
      error: "bride_name, email, appointment_date, and appointment_time are required",
    });
  }
  // Prevent double-booking the exact same slot.
  const clash = db
    .prepare(
      `SELECT id FROM appointments
       WHERE appointment_date = ? AND appointment_time = ? AND status != 'cancelled'`
    )
    .get(appointment_date, appointment_time);
  if (clash) {
    return res.status(409).json({
      error: "That date and time is already booked. Please choose another slot.",
    });
  }
  const info = db
    .prepare(
      `INSERT INTO appointments
        (bride_name, email, phone, appointment_date, appointment_time, preferred_styles, status, notes)
       VALUES (?,?,?,?,?,?, 'pending', ?)`
    )
    .run(
      bride_name,
      email,
      phone || null,
      appointment_date,
      appointment_time,
      preferred_styles || null,
      notes || null
    );
  res.status(201).json(db.prepare("SELECT * FROM appointments WHERE id = ?").get(info.lastInsertRowid));
});

/** GET /api/appointments — admin: list all upcoming/past appointments. */
router.get("/", adminRequired, (req, res) => {
  let sql = `SELECT * FROM appointments`;
  const params = [];
  if (req.query.status) {
    sql += ` WHERE status = ?`;
    params.push(req.query.status);
  }
  sql += ` ORDER BY appointment_date DESC, appointment_time DESC`;
  res.json(db.prepare(sql).all(...params));
});

/** GET /api/appointments/:id — admin. */
router.get("/:id", adminRequired, (req, res) => {
  const appt = db.prepare("SELECT * FROM appointments WHERE id = ?").get(req.params.id);
  if (!appt) return res.status(404).json({ error: "Appointment not found" });
  res.json(appt);
});

/** PATCH /api/appointments/:id/status — admin: confirm/cancel/complete. */
router.patch("/:id/status", adminRequired, (req, res) => {
  const { status } = req.body || {};
  const allowed = ["pending", "confirmed", "completed", "cancelled"];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${allowed.join(", ")}` });
  }
  const appt = db.prepare("SELECT id FROM appointments WHERE id = ?").get(req.params.id);
  if (!appt) return res.status(404).json({ error: "Appointment not found" });
  db.prepare("UPDATE appointments SET status = ? WHERE id = ?").run(status, appt.id);
  res.json(db.prepare("SELECT * FROM appointments WHERE id = ?").get(appt.id));
});

export default router;
