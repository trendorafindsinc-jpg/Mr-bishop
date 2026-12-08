const crypto = require("crypto");
const COOKIE = "bishop_admin";
function sign(value) {
  return crypto.createHmac("sha256", process.env.ADMIN_SESSION_SECRET || "").update(value).digest("base64url");
}
function issueSession() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + 7 * 24 * 60 * 60 * 1000, role: "admin" })).toString("base64url");
  return payload + "." + sign(payload);
}
function validSession(req) {
  const raw = (req.headers.cookie || "").split(";").map(v => v.trim()).find(v => v.startsWith(COOKIE + "="));
  if (!raw || !process.env.ADMIN_SESSION_SECRET) return false;
  const token = decodeURIComponent(raw.slice(COOKIE.length + 1));
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const expected = sign(parts[0]);
  const a = Buffer.from(parts[1]);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try { const data = JSON.parse(Buffer.from(parts[0], "base64url").toString()); return data.role === "admin" && data.exp > Date.now(); } catch { return false; }
}
function setSession(res, token) {
  res.setHeader("Set-Cookie", COOKIE + "=" + encodeURIComponent(token) + "; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800");
}
function clearSession(res) {
  res.setHeader("Set-Cookie", COOKIE + "=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0");
}
module.exports = { issueSession, validSession, setSession, clearSession };
