const { db } = require("../lib/db");
const digits = s => String(s || "").replace(/\D/g, "");
module.exports = async (req, res) => {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ error: "Method not allowed" }); }
  try {
    const b = req.body || {};
    if (b.website) return res.status(200).json({ ok: true });
    const name = String(b.name || "").trim().slice(0, 120);
    const phone = String(b.phone || "").trim().slice(0, 40);
    const service = String(b.service || "").trim().slice(0, 120);
    const location = String(b.location || "").trim().slice(0, 180);
    const date = String(b.date || "").trim();
    const time = String(b.time || "").trim().slice(0, 40);
    const details = String(b.details || "").trim().slice(0, 2500);
    if (!name || !phone || digits(phone).length < 7 || !service || !location) return res.status(400).json({ error: "Please complete your name, valid phone number, service and project location." });
    if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) return res.status(400).json({ error: "Please choose a valid preferred date." });
    const result = await db().query(
      "INSERT INTO bookings (customer_name, phone, service, location, preferred_date, preferred_time, details) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id, created_at",
      [name, phone, service, location, date || null, time || null, details || null]
    );
    const booking = result.rows[0];
    const message = [
      "NEW PROJECT BOOKING — MR BISHOP",
      "Reference: MB-" + booking.id,
      "Name: " + name,
      "Phone: " + phone,
      "Service: " + service,
      "Location: " + location,
      "Preferred date: " + (date || "Flexible"),
      "Preferred time: " + (time || "Flexible"),
      "Details: " + (details || "Not provided")
    ].join("\n");
    return res.status(201).json({ ok: true, reference: "MB-" + booking.id, whatsappUrl: "https://wa.me/2347034339538?text=" + encodeURIComponent(message) });
  } catch (error) {
    console.error("booking_create_failed", error);
    return res.status(500).json({ error: "We could not save your booking right now. Please contact Mr Bishop on WhatsApp." });
  }
};
