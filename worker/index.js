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
//   Both are reached only through the access gate (gate.js, secret SITE_KEY): only a device that entered the
//   access code has the cookie. Without SITE_KEY the site is open, so the backup stays closed (403).
//
// The worker never receives readable data: the app encrypts everything with the practitioner's password
// before sending. Anything that does not look like an encrypted packet is refused.
//
// Bindings (wrangler.jsonc): BUCKET → R2 bucket "reflexo"; RATE_LIMITER → at most 60 calls per minute per IP address
// (slows down repeated code guessing). Secret: SITE_KEY (to be created in Cloudflare).

import { checkAccess } from './gate.js';

const MAX_SIZE = 20 * 1024 * 1024;        // 20 MB
const LATEST = 'backups/latest.json';
const HISTORY = 'backups/history/';       // one copy per day (the last one of the day)

const json = (status, body) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
});

// An encrypted packet from the app { v: 1, salt, iv, data, … } — nothing else is accepted.
function isEncryptedPacket(text) {
  try {
    const p = JSON.parse(text);
    const str = x => typeof x === 'string';
    return !!p && p.v === 1 && str(p.salt) && str(p.iv) && str(p.data);
  } catch (e) { return false; }
}

async function backup(request, env) {
  // Rate limiter first: every call counts.
  if (env.RATE_LIMITER) {
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const { success } = await env.RATE_LIMITER.limit({ key: ip });
    if (!success) return json(429, { error: 'too many requests' });
  }
  // The access gate already checked the cookie; without SITE_KEY anyone could reach this, so it stays closed.
  if (!env.SITE_KEY) return json(403, { error: 'SITE_KEY not configured: online backup closed' });
  if (!env.BUCKET) return json(500, { error: 'R2 binding BUCKET missing' });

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
