const A = require('./_auth'), db = require('./_db');
const sleep = ms => new Promise(r => setTimeout(r, ms));
module.exports = async (req, res) => {
  try {
    if (req.method === 'GET') {
      const u = A.currentUser(req);
      return u ? A.json(res, 200, { user: { id: u.id, uid: u.uid, name: u.name, role: u.role } }) : A.json(res, 401, { error: 'Not signed in' });
    }
    if (req.method !== 'POST') return A.json(res, 405, { error: 'Method not allowed' });
    const b = await A.body(req);
    if (b.action === 'logout') { res.setHeader('Set-Cookie', A.cookieHeader('', true)); return A.json(res, 200, { ok: true }); }
    const uid = db.norm(b.uid), pass = String(b.password || '');
    if (!uid || !pass) return A.json(res, 400, { error: 'Enter user id and password' });
    // first-ever login: create the admin from env vars
    if ((await db.count()) === 0 && process.env.ADMIN_USER && process.env.ADMIN_PASS) {
      await db.create({ uid: process.env.ADMIN_USER, name: process.env.ADMIN_NAME || 'Admin', pass_hash: A.hashPassword(process.env.ADMIN_PASS), role: 'admin' });
    }
    const u = await db.byUid(uid);
    if (!u || !A.checkPassword(pass, u.pass_hash)) { await sleep(600); return A.json(res, 401, { error: 'Wrong user id or password' }); }
    res.setHeader('Set-Cookie', A.cookieHeader(A.sessionToken(u)));
    return A.json(res, 200, { user: { id: u.id, uid: u.uid, name: u.name, role: u.role } });
  } catch (e) { console.error(e); return A.json(res, 500, { error: String(e.message || e) }); }
};
