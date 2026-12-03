// Vercel Routing Middleware: every file of the dashboard needs a valid signed login cookie.
import { next } from '@vercel/functions';
import crypto from 'node:crypto';

export const config = { matcher: ['/((?!login\\.html|api/auth|logo\\.png|favicon\\.ico).*)'] };

function valid(req) {
  try {
    const m = /(?:^|;\s*)mepauth=([^;]+)/.exec(req.headers.get('cookie') || '');
    if (!m) return false;
    const [body, mac] = m[1].split('.');
    const want = crypto.createHmac('sha256', process.env.AUTH_SECRET || '').update(body).digest('base64url');
    const a = Buffer.from(mac || ''), b = Buffer.from(want);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
    return JSON.parse(Buffer.from(body, 'base64url').toString()).exp > Date.now() / 1000;
  } catch (e) { return false; }
}

export default function middleware(request) {
  if (!process.env.AUTH_SECRET || process.env.AUTH_SECRET.length < 16) return new Response('AUTH_SECRET is not set on this Vercel project', { status: 500 });
  if (valid(request)) return next();
  const url = new URL(request.url);
  if (url.pathname.startsWith('/api/')) return new Response(JSON.stringify({ error: 'Not signed in' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
  const back = url.pathname === '/' || url.pathname === '/index.html' ? '' : '?next=' + encodeURIComponent(url.pathname + url.search);
  return new Response(null, { status: 302, headers: { Location: '/login.html' + back, 'Cache-Control': 'no-store' } });
}
