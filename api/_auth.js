// Shared auth helpers: password hashing (scrypt) + signed session cookie (HMAC-SHA256). No external deps.
const crypto = require('crypto');
const COOKIE = 'mepauth';
const TTL = 24 * 3600; // seconds

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 16) throw new Error('AUTH_SECRET env var missing (min 16 chars)');
  return s;
}
const b64u = b => Buffer.from(b).toString('base64url');

function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const h = crypto.scryptSync(String(pw), salt, 64);
  return 's1$' + salt.toString('base64') + '$' + h.toString('base64');
}
function checkPassword(pw, stored) {
  try {
    const [v, s, h] = String(stored).split('$');
    if (v !== 's1') return false;
    const got = crypto.scryptSync(String(pw), Buffer.from(s, 'base64'), 64);
    const want = Buffer.from(h, 'base64');
    return got.length === want.length && crypto.timingSafeEqual(got, want);
  } catch (e) { return false; }
}
function sign(payload) {
  const body = b64u(JSON.stringify(payload));
  const mac = crypto.createHmac('sha256', secret()).update(body).digest('base64url');
  return body + '.' + mac;
}
function verify(token) {
  try {
    const [body, mac] = String(token).split('.');
    const want = crypto.createHmac('sha256', secret()).update(body).digest('base64url');
    const a = Buffer.from(mac), b = Buffer.from(want);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const p = JSON.parse(Buffer.from(body, 'base64url').toString());
    return p.exp > Math.floor(Date.now() / 1000) ? p : null;
  } catch (e) { return null; }
}
function sessionToken(u) { return sign({ id: u.id, uid: u.uid, name: u.name, role: u.role, exp: Math.floor(Date.now() / 1000) + TTL }); }
function readCookie(req) {
  const m = /(?:^|;\s*)mepauth=([^;]+)/.exec(req.headers.cookie || '');
  return m ? m[1] : '';
}
function cookieHeader(token, clear) {
  return `${COOKIE}=${clear ? '' : token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${clear ? 0 : TTL}`;
}
function currentUser(req) { return verify(readCookie(req)); }
function json(res, code, obj) { res.statusCode = code; res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(obj)); }
async function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch (e) { return {}; } }
  return await new Promise(r => { let d = ''; req.on('data', c => d += c); req.on('end', () => { try { r(JSON.parse(d || '{}')); } catch (e) { r({}); } }); });
}
module.exports = { hashPassword, checkPassword, sign, verify, sessionToken, readCookie, cookieHeader, currentUser, json, body, COOKIE, TTL };
