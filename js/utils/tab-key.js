// Keeps the app unlocked across a page reload in the same tab (or the same home-screen app session),
// so refreshing the page does not ask for the password again.
//
// How: the key stays non-extractable (the browser never gives its bytes); the CryptoKey object itself
// is kept in IndexedDB, tied to a random tab id held in sessionStorage. sessionStorage disappears when
// the tab (or the home-screen app) is closed, so reopening the app still asks for the password, as before.
// The lock delay still applies: the time of the last activity is kept with the tab id.

const DB = 'reflexo-tab', STORE = 'keys', TAB = 'reflexo-tab-id', SEEN = 'reflexo-tab-seen';

function db() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function run(mode, action) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const t = d.transaction(STORE, mode);
    const req = action(t.objectStore(STORE));
    t.oncomplete = () => { d.close(); resolve(req?.result); };
    t.onerror = () => { d.close(); reject(t.error); };
  });
}

// After unlocking: keep { key, salt } for this tab.
export async function keepForTab(keyInfo) {
  try {
    const id = crypto.randomUUID();
    // One entry per open tab; entries of tabs closed long ago are dropped.
    const old = await run('readonly', s => s.getAllKeys());
    const records = await Promise.all((old || []).map(k => run('readonly', s => s.get(k)).then(r => [k, r])));
    await run('readwrite', s => {
      records.filter(([, r]) => !r?.at || Date.now() - r.at > 86400000).forEach(([k]) => s.delete(k));
      const prev = sessionStorage.getItem(TAB);
      if (prev) s.delete(prev);
      return s.put({ key: keyInfo.key, salt: keyInfo.salt, at: Date.now() }, id);
    });
    sessionStorage.setItem(TAB, id);
    seen();
  } catch (e) { /* private browsing or no IndexedDB: the password is asked after a reload, as before */ }
}

// Activity: the lock delay counts from here, also across a reload.
export function seen() {
  try { sessionStorage.setItem(SEEN, String(Date.now())); } catch (e) { /* ignored */ }
}

// At start-up: the kept key of this tab, if any and if the lock delay has not passed (minutes 0 = never).
export async function keyForTab(minutes) {
  try {
    const id = sessionStorage.getItem(TAB);
    if (!id) return null;   // new tab or app reopened: the password is asked
    const last = Number(sessionStorage.getItem(SEEN) || 0);
    if (minutes && Date.now() - last > minutes * 60000) { await dropTab(id); return null; }
    return (await run('readonly', s => s.get(id))) || null;
  } catch (e) { return null; }
}

async function dropTab(id) {
  try { sessionStorage.removeItem(TAB); sessionStorage.removeItem(SEEN); } catch (e) { /* ignored */ }
  try { await run('readwrite', s => s.delete(id)); } catch (e) { /* ignored */ }
}

// Locking (or a key that no longer opens the data): nothing is kept any more, in any tab.
export async function forgetTab() {
  try { sessionStorage.removeItem(TAB); sessionStorage.removeItem(SEEN); } catch (e) { /* ignored */ }
  try { await run('readwrite', s => s.clear()); } catch (e) { /* ignored */ }
}
