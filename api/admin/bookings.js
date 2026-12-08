const { db } = require("../../lib/db");
const { validSession } = require("../../lib/auth");
const allowed = ["new", "confirmed", "completed", "cancelled"];
module.exports = async (req, res) => {
  if (!validSession(req)) return res.status(401).json({ error: "Please sign in again." });
  try {
    if (req.method === "GET") {
      const result = await db().query("SELECT id, customer_name, phone, service, location, preferred_date, preferred_time, details, status, created_at FROM bookings ORDER BY created_at DESC LIMIT 250");
      return res.status(200).json({ bookings: result.rows });
    }
    if (req.method === "PATCH") {
      const id = Number((req.body || {}).id);
      const status = String((req.body || {}).status || "");
      if (!Number.isSafeInteger(id) || id < 1 || !allowed.includes(status)) return res.status(400).json({ error: "Invalid booking update." });
      const result = await db().query("UPDATE bookings SET status=$1, updated_at=NOW() WHERE id=$2 RETURNING id,status", [status,id]);
      if (!result.rowCount) return res.status(404).json({ error: "Booking not found." });
      return res.status(200).json({ ok: true, booking: result.rows[0] });
    }
    res.setHeader("Allow", "GET, PATCH");
    return res.status(405).json({ error: "Method not allowed" });
  } catch (error) {
    console.error("admin_bookings_failed", error);
    return res.status(500).json({ error: "Could not load bookings." });
  }
};
