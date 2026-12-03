// Tiny user store. Postgres (Neon via DATABASE_URL) in production; in-memory when AUTH_MEM=1 (tests only).
let sql = null, mem = null, ready = false;
function client() {
  if (process.env.AUTH_MEM === '1') { mem = mem || { rows: [], seq: 1 }; return null; }
  if (!sql) {
    const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!url) throw new Error('DATABASE_URL env var missing (connect a Neon/Postgres database in Vercel Storage)');
    sql = require('@neondatabase/serverless').neon(url);
  }
  return sql;
}
async function ensure() {
  const q = client(); if (ready) return; ready = true;
  if (q) await q`CREATE TABLE IF NOT EXISTS mep_users (id SERIAL PRIMARY KEY, uid TEXT UNIQUE NOT NULL, name TEXT NOT NULL, pass_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'viewer', created_at TIMESTAMPTZ DEFAULT now())`;
}
const norm = s => String(s || '').trim().toLowerCase();
const pub = r => r && ({ id: r.id, uid: r.uid, name: r.name, role: r.role, created_at: r.created_at });
async function count() { await ensure(); const q = client(); if (!q) return mem.rows.length; return Number((await q`SELECT count(*) c FROM mep_users`)[0].c); }
async function list() { await ensure(); const q = client(); if (!q) return mem.rows.map(pub); return await q`SELECT id,uid,name,role,created_at FROM mep_users ORDER BY id`; }
async function byUid(uid) { await ensure(); const q = client(); uid = norm(uid); if (!q) return mem.rows.find(r => r.uid === uid) || null; return (await q`SELECT * FROM mep_users WHERE uid=${uid}`)[0] || null; }
async function byId(id) { await ensure(); const q = client(); id = Number(id); if (!q) return mem.rows.find(r => r.id === id) || null; return (await q`SELECT * FROM mep_users WHERE id=${id}`)[0] || null; }
async function create(u) {
  await ensure(); const q = client(); const uid = norm(u.uid);
  if (!q) { const r = { id: mem.seq++, uid, name: u.name, pass_hash: u.pass_hash, role: u.role, created_at: new Date().toISOString() }; mem.rows.push(r); return pub(r); }
  return (await q`INSERT INTO mep_users (uid,name,pass_hash,role) VALUES (${uid},${u.name},${u.pass_hash},${u.role}) RETURNING id,uid,name,role,created_at`)[0];
}
async function update(id, f) {
  await ensure(); const q = client(); id = Number(id); const cur = await byId(id); if (!cur) return null;
  const n = { uid: f.uid != null ? norm(f.uid) : cur.uid, name: f.name != null ? f.name : cur.name, role: f.role != null ? f.role : cur.role, pass_hash: f.pass_hash || cur.pass_hash };
  if (!q) { Object.assign(cur, n); return pub(cur); }
  return (await q`UPDATE mep_users SET uid=${n.uid},name=${n.name},role=${n.role},pass_hash=${n.pass_hash} WHERE id=${id} RETURNING id,uid,name,role,created_at`)[0];
}
async function remove(id) { await ensure(); const q = client(); id = Number(id); if (!q) { mem.rows = mem.rows.filter(r => r.id !== id); return; } await q`DELETE FROM mep_users WHERE id=${id}`; }
async function admins() { await ensure(); const q = client(); if (!q) return mem.rows.filter(r => r.role === 'admin').length; return Number((await q`SELECT count(*) c FROM mep_users WHERE role='admin'`)[0].c); }
module.exports = { count, list, byUid, byId, create, update, remove, admins, norm };
