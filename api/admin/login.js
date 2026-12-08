const crypto = require("crypto");
const { issueSession, setSession } = require("../../lib/auth");
module.exports = async (req, res) => {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ error: "Method not allowed" }); }
  const supplied = String((req.body || {}).password || "");
  const expected = String(process.env.ADMIN_PASSWORD || "");
  if (!expected || !process.env.ADMIN_SESSION_SECRET) return res.status(503).json({ error: "Admin access is not configured yet." });
  const a = Buffer.from(supplied);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(401).json({ error: "Incorrect password." });
  setSession(res, issueSession());
  return res.status(200).json({ ok: true });
};
