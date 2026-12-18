// Merging two copies of the data (this device and the online copy), record by record.
//
// - Every client and session carries updatedAt (ms), set by storage.js whenever it changes.
// - Deleted records are remembered in deleted: { id: time } so they don't come back from another device.
// - For each id, the most recent version wins (this device's on a tie); a record deleted after
//   its last change is dropped. Settings are never merged: they belong to each device.

const time = r => r.updatedAt || 0;

function mergeList(mine = [], theirs = [], deleted) {
  const byId = new Map(theirs.map(r => [r.id, r]));
  for (const r of mine) {
    const other = byId.get(r.id);
    if (!other || time(r) >= time(other)) byId.set(r.id, r);   // keeps this device's object when it wins
  }
  return [...byId.values()].filter(r => !(deleted[r.id] >= time(r)));
}

export function merge(local, remote) {
  const deleted = { ...(remote.deleted || {}) };
  for (const [id, t] of Object.entries(local.deleted || {})) if (!(deleted[id] >= t)) deleted[id] = t;
  return {
    clients: mergeList(local.clients, remote.clients, deleted),
    sessions: mergeList(local.sessions, remote.sessions, deleted),
    deleted,
  };
}

// Stable text of the shared part (sorted ids and keys), to tell whether two copies hold the same data.
function stable(value) {
  if (Array.isArray(value)) return `[${value.map(stable).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().filter(k => value[k] !== undefined).map(k => `${JSON.stringify(k)}:${stable(value[k])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}
const byId = list => (list || []).slice().sort((a, b) => (a.id < b.id ? -1 : 1));
export const sharedText = db => stable({ clients: byId(db.clients), sessions: byId(db.sessions), deleted: db.deleted || {} });
