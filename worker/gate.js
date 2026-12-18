// Private website: an access key kept in a cookie (same approach as the owner's Hippo app).
//
// The key is the secret SITE_KEY (Cloudflare dashboard → Worker reflexo → Settings → Variables and Secrets).
// While it is not set, the site stays open.
// A device without the key gets a small "Code d'accès" page; the right key sets an HttpOnly cookie for a year
// (renewed on every page load), so Safari and the home-screen app (which has its own cookies) each ask once.
// Only a SHA-256 of the key is stored in the cookie. The app's data (encrypted in the browser) is never touched.

const COOKIE = 'rk', YEAR = 365 * 24 * 3600;
// Files that stay public: the home-screen icons and manifest (iOS may fetch them without the cookie).
const PUBLIC = new Set(['/manifest.json', '/assets/icon-180.png', '/assets/icon-192.png', '/assets/icon-512.png']);

async function token(key) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('reflexo-gate:' + key));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function cookieOf(request, name) {
  const c = (request.headers.get('Cookie') || '').split(/;\s*/).find(x => x.startsWith(name + '='));
  return c ? c.slice(name.length + 1) : '';
}

// Constant-time comparison of two hex strings.
function same(a, b) {
  if (a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}

const isPage = request => request.headers.get('Sec-Fetch-Mode') === 'navigate' || (request.headers.get('Accept') || '').includes('text/html');
const setCookie = t => `${COOKIE}=${t}; Max-Age=${YEAR}; Path=/; Secure; HttpOnly; SameSite=Lax`;

// Access page, in the app's look (style C) and in French like the rest of the interface.
function gatePage(error, status = 401) {
  const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex">
<title>Carnet de soins</title>
<style>
*{box-sizing:border-box}
:root{--bg:#fff;--card:#f2f2f7;--ink:#1c1c1e;--muted:#6e6e73;--field:#fff;--line:#d1d1d6}
@media (prefers-color-scheme:dark){:root{--bg:#000;--card:#1c1c1e;--ink:#f2f2f7;--muted:#98989f;--field:#2c2c2e;--line:#3a3a3c}}
body{margin:0;min-height:100vh;display:grid;place-items:center;background:var(--bg);color:var(--ink);
font:17px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;padding:24px}
form{width:100%;max-width:360px;background:var(--card);border-radius:24px;padding:28px 22px;text-align:center}
h1{font-size:28px;font-weight:800;margin:0 0 6px}p{margin:0 0 18px;color:var(--muted)}
input{width:100%;font-size:18px;padding:14px 16px;border-radius:14px;border:1.5px solid var(--line);background:var(--field);color:inherit;outline:none}
input:focus{border-color:#ff6b4a}
button{width:100%;margin-top:12px;font:inherit;font-weight:700;padding:15px;border:0;border-radius:14px;background:#ff6b4a;color:#fff}
.e{color:#d93d1a;margin:12px 0 0;font-weight:600}
</style></head><body><form method="post" action="/__key">
<h1>Code d’accès</h1><p>Ce carnet est privé.</p>
<input type="hidden" name="username" value="reflexo" autocomplete="username">
<input name="k" type="password" placeholder="Code d’accès" autocomplete="current-password" autofocus required>
<button>Entrer</button>${error ? `<p class="e">${error}</p>` : ''}</form></body></html>`;
  return new Response(html, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
}

/**
 * Checks access before anything else.
 * Returns a Response when the request must stop here (access page, key form, refusal),
 * or null when it may go on; `afterwards(response)` then renews the cookie on page loads.
 */
export async function checkAccess(request, env) {
  const key = env.SITE_KEY;
  if (!key) return { response: null, afterwards: r => r };   // not configured: the site stays open
  const url = new URL(request.url), want = await token(key);

  if (url.pathname === '/__key' && request.method === 'POST') {
    if (env.RATE_LIMITER) {
      const { success } = await env.RATE_LIMITER.limit({ key: request.headers.get('CF-Connecting-IP') || 'unknown' });
      if (!success) return { response: gatePage('Trop d’essais en peu de temps. Patientez une minute, puis réessayez.', 429) };
    }
    const form = await request.formData().catch(() => null), k = form ? String(form.get('k') || '') : '';
    if (k && same(await token(k), want)) {
      return { response: new Response(null, { status: 303, headers: { Location: '/', 'Set-Cookie': setCookie(want), 'Cache-Control': 'no-store' } }) };
    }
    await new Promise(r => setTimeout(r, 800));   // slows down guessing
    return { response: gatePage('Ce code n’est pas le bon.') };
  }

  if (PUBLIC.has(url.pathname)) return { response: null, afterwards: r => r };
  if (!same(cookieOf(request, COOKIE), want)) {
    if (isPage(request)) return { response: gatePage('') };
    return { response: new Response('Private', { status: 401, headers: { 'Cache-Control': 'no-store' } }) };
  }
  // Allowed: a page load renews the cookie for another year.
  return {
    response: null,
    afterwards: res => {
      if (!isPage(request) || !res.ok) return res;
      const out = new Response(res.body, res);
      out.headers.append('Set-Cookie', setCookie(want));
      return out;
    },
  };
}
