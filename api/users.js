const A = require('./_auth'), db = require('./_db');
const ROLES = ['admin', 'viewer'];
const okUid = s => /^[a-z0-9._@-]{3,40}$/.test(s);
module.exports = async (req, res) => {
  try {
    const me = A.currentUser(req);
    if (!me) return A.json(res, 401, { error: 'Not signed in' });
    const cur = await db.byId(me.id);                      // re-check against the database every call
    if (!cur || cur.role !== 'admin') return A.json(res, 403, { error: 'Admin only' });
    if (req.method === 'GET') return A.json(res, 200, { users: await db.list(), me: cur.id });
    const b = await A.body(req);
    if (req.method === 'POST') {
      const uid = db.norm(b.uid), name = String(b.name || '').trim(), pw = String(b.password || ''), role = ROLES.includes(b.role) ? b.role : 'viewer';
      if (!okUid(uid)) return A.json(res, 400, { error: 'User id: 3-40 characters, letters/numbers . _ - @ only' });
      if (!name) return A.json(res, 400, { error: 'Enter a name' });
      if (pw.length < 6) return A.json(res, 400, { error: 'Password must be at least 6 characters' });
      if (await db.byUid(uid)) return A.json(res, 409, { error: 'That user id already exists' });
      return A.json(res, 200, { user: await db.create({ uid, name, role, pass_hash: A.hashPassword(pw) }) });
    }
    if (req.method === 'PUT') {
      const t = await db.byId(b.id); if (!t) return A.json(res, 404, { error: 'User not found' });
      const f = {};
      if (b.name != null) { f.name = String(b.name).trim(); if (!f.name) return A.json(res, 400, { error: 'Enter a name' }); }
      if (b.uid != null) { f.uid = db.norm(b.uid); if (!okUid(f.uid)) return A.json(res, 400, { error: 'User id: 3-40 characters, letters/numbers . _ - @ only' }); const o = await db.byUid(f.uid); if (o && o.id !== t.id) return A.json(res, 409, { error: 'That user id already exists' }); }
      if (b.role != null) { if (!ROLES.includes(b.role)) return A.json(res, 400, { error: 'Bad role' }); if (t.role === 'admin' && b.role !== 'admin' && (await db.admins()) <= 1) return A.json(res, 400, { error: 'Cannot remove the last admin' }); f.role = b.role; }
      if (b.password) { if (String(b.password).length < 6) return A.json(res, 400, { error: 'Password must be at least 6 characters' }); f.pass_hash = A.hashPassword(b.password); }
      return A.json(res, 200, { user: await db.update(t.id, f) });
    }
    if (req.method === 'DELETE') {
      const id = Number(b.id || (req.query && req.query.id)); const t = await db.byId(id); if (!t) return A.json(res, 404, { error: 'User not found' });
      if (t.id === cur.id) return A.json(res, 400, { error: 'You cannot delete yourself' });
      if (t.role === 'admin' && (await db.admins()) <= 1) return A.json(res, 400, { error: 'Cannot remove the last admin' });
      await db.remove(t.id); return A.json(res, 200, { ok: true });
    }
    return A.json(res, 405, { error: 'Method not allowed' });
  } catch (e) { console.error(e); return A.json(res, 500, { error: String(e.message || e) }); }
};
