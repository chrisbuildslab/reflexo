// Cloudflare worker of the Reflexo site.
//
// - Every request goes through this script first (run_worker_first in wrangler.jsonc):
//   worker/gate.js keeps the site private with an access key (secret SITE_KEY; while it is not set, the site is open).
// - The site files (index.html, css/, js/, assets/) are then served from Cloudflare's "static assets".
// - The script itself answers the /api/… addresses:
//     GET /api/backup   returns the online copy, with its version in the X-Version header
//                       (If-None-Match: <version> → 304 when it has not changed)
//     PUT /api/backup   stores the ENCRYPTED copy sent by the app (+ a dated copy), only if the header
//                       X-Base-Version matches the current version ('none' = no copy yet, '*' = replace anyway):
//                       otherwise 409, and the app merges the newer copy first (synchronisation between devices)
//   Both require the header "Authorization: Bearer <BACKUP_KEY>".
//
// The worker never receives readable data: the app encrypts everything with the practitioner's password
// before sending. Anything that does not look like an encrypted packet is refused.
//
// Bindings (wrangler.jsonc): BUCKET → R2 bucket "reflexo"; RATE_LIMITER → at most 60 calls per minute per IP address
// (slows down repeated code guessing). Secrets: SITE_KEY and BACKUP_KEY (to be created in Cloudflare).

import { checkAccess } from './gate.js';

const MAX_SIZE = 20 * 1024 * 1024;        // 20 MB
const LATEST = 'backups/latest.json';
const HISTORY = 'backups/history/';       // one copy per day (the last one of the day)

const json = (status, body) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
});

// Constant-time comparison, so the response time reveals nothing about the key.
async function sameKey(received, expected) {
  if (!received || !expected) return false;
  const enc = new TextEncoder();
  const [a, b] = await Promise.all([enc.encode(received), enc.encode(expected)].map(x => crypto.subtle.digest('SHA-256', x)));
  const va = new Uint8Array(a), vb = new Uint8Array(b);
  let diff = 0;
  for (let i = 0; i < va.length; i++) diff |= va[i] ^ vb[i];
  return diff === 0;
}

// An encrypted packet from the app { v: 1, salt, iv, data, … } — nothing else is accepted.
function isEncryptedPacket(text) {
  try {
    const p = JSON.parse(text);
    const str = x => typeof x === 'string';
    return !!p && p.v === 1 && str(p.salt) && str(p.iv) && str(p.data);
  } catch (e) { return false; }
}

async function backup(request, env) {
  // Rate limiter first: every call counts, successful or not, before the code is even checked.
  if (env.RATE_LIMITER) {
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const { success } = await env.RATE_LIMITER.limit({ key: ip });
    if (!success) return json(429, { error: 'too many requests' });
  }
  if (!env.BACKUP_KEY) return json(500, { error: 'BACKUP_KEY not configured' });
  if (!env.BUCKET) return json(500, { error: 'R2 binding BUCKET missing' });
  const auth = request.headers.get('Authorization') || '';
  const key = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!(await sameKey(key, env.BACKUP_KEY))) return json(401, { error: 'key refused' });

  if (request.method === 'GET') {
    const known = request.headers.get('If-None-Match');
    if (known) {
      const head = await env.BUCKET.head(LATEST);
      if (head && head.etag === known) return new Response(null, { status: 304, headers: { 'X-Version': head.etag, 'Cache-Control': 'no-store' } });
    }
    const object = await env.BUCKET.get(LATEST);
    if (!object) return json(404, { error: 'no backup' });
    return new Response(object.body, { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Version': object.etag } });
  }

  if (request.method === 'PUT') {
    const length = Number(request.headers.get('Content-Length') || 0);
    if (length > MAX_SIZE) return json(413, { error: 'too large' });
    const text = await request.text();
    if (text.length > MAX_SIZE) return json(413, { error: 'too large' });
    if (!isEncryptedPacket(text)) return json(400, { error: 'encrypted packet expected' });
    const base = request.headers.get('X-Base-Version');
    if (!base) return json(428, { error: 'X-Base-Version required' });
    const current = await env.BUCKET.head(LATEST);
    if (base === 'none' ? current : base !== '*' && (!current || current.etag !== base)) return json(409, { error: 'newer version online' });
    const meta = { httpMetadata: { contentType: 'application/json' } };
    // Conditional write: if another device wrote in between, R2 refuses (null) and we answer 409.
    const written = await env.BUCKET.put(LATEST, text, current && base !== '*' ? { ...meta, onlyIf: { etagMatches: current.etag } } : meta);
    if (!written) return json(409, { error: 'newer version online' });
    const day = new Date().toISOString().slice(0, 10);
    await env.BUCKET.put(HISTORY + day + '.json', text, meta);
    return json(200, { ok: true, version: written.etag, size: text.length });
  }

  return json(405, { error: 'method not allowed' });
}

export default {
  async fetch(request, env) {
    const { response, afterwards } = await checkAccess(request, env);
    if (response) return response;
    const url = new URL(request.url);
    if (url.pathname === '/api/backup') return backup(request, env);
    if (url.pathname.startsWith('/api/')) return json(404, { error: 'unknown' });
    // Everything else: site files.
    return afterwards(await env.ASSETS.fetch(request));
  },
};
