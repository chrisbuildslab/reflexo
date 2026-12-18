// Worker Cloudflare du site Reflexo.
//
// - Les fichiers du site (index.html, css/, js/, assets/) sont servis directement par Cloudflare (« static assets »).
// - Ce script ne répond qu'aux adresses /api/… (voir run_worker_first dans wrangler.jsonc) :
//     PUT /api/backup   enregistre la sauvegarde CHIFFRÉE envoyée par l'app (+ une copie datée)
//     GET /api/backup   renvoie la dernière sauvegarde
//   Les deux exigent l'en-tête « Authorization: Bearer <BACKUP_KEY> ».
//
// Le worker ne reçoit jamais de données en clair : l'app chiffre tout avec le mot de passe du praticien
// avant l'envoi. Il refuse ce qui ne ressemble pas à un paquet chiffré.
//
// Liaisons (wrangler.jsonc) : BUCKET → bucket R2 « reflexo » ; LIMITEUR → au plus 20 appels par minute et par adresse IP
// (freine les essais de code en série). Secret : BACKUP_KEY (à créer dans Cloudflare).

const TAILLE_MAX = 20 * 1024 * 1024;        // 20 Mo
const DERNIERE = 'backups/latest.json';
const HISTORIQUE = 'backups/history/'; // une copie par jour (la dernière de la journée)

const json = (statut, objet) => new Response(JSON.stringify(objet), {
  status: statut,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
});

// Comparaison en temps constant, pour ne rien révéler de la clé par la durée de la réponse.
async function memeCle(recue, attendue) {
  if (!recue || !attendue) return false;
  const enc = new TextEncoder();
  const [a, b] = await Promise.all([enc.encode(recue), enc.encode(attendue)].map(x => crypto.subtle.digest('SHA-256', x)));
  const va = new Uint8Array(a), vb = new Uint8Array(b);
  let diff = 0;
  for (let i = 0; i < va.length; i++) diff |= va[i] ^ vb[i];
  return diff === 0;
}

// Un paquet chiffré de l'app : { v: 1, sel, iv, donnees, … } — rien d'autre n'est accepté.
function estPaquetChiffre(texte) {
  try {
    const p = JSON.parse(texte);
    return p && p.v === 1 && typeof p.sel === 'string' && typeof p.iv === 'string' && typeof p.donnees === 'string';
  } catch (e) { return false; }
}

async function sauvegarde(requete, env) {
  // Limiteur d'abord : chaque appel compte, réussi ou non, avant même de regarder le code.
  if (env.LIMITEUR) {
    const ip = requete.headers.get('CF-Connecting-IP') || 'inconnue';
    const { success } = await env.LIMITEUR.limit({ key: ip });
    if (!success) return json(429, { erreur: 'trop de requêtes' });
  }
  if (!env.BACKUP_KEY) return json(500, { erreur: 'BACKUP_KEY non configurée' });
  if (!env.BUCKET) return json(500, { erreur: 'liaison R2 BUCKET absente' });
  const auth = requete.headers.get('Authorization') || '';
  const cle = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!(await memeCle(cle, env.BACKUP_KEY))) return json(401, { erreur: 'clé refusée' });

  if (requete.method === 'GET') {
    const objet = await env.BUCKET.get(DERNIERE);
    if (!objet) return json(404, { erreur: 'aucune sauvegarde' });
    return new Response(objet.body, { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
  }

  if (requete.method === 'PUT') {
    const longueur = Number(requete.headers.get('Content-Length') || 0);
    if (longueur > TAILLE_MAX) return json(413, { erreur: 'trop volumineux' });
    const texte = await requete.text();
    if (texte.length > TAILLE_MAX) return json(413, { erreur: 'trop volumineux' });
    if (!estPaquetChiffre(texte)) return json(400, { erreur: 'paquet chiffré attendu' });
    const jour = new Date().toISOString().slice(0, 10);
    const meta = { httpMetadata: { contentType: 'application/json' } };
    await Promise.all([
      env.BUCKET.put(DERNIERE, texte, meta),
      env.BUCKET.put(HISTORIQUE + jour + '.json', texte, meta),
    ]);
    return json(200, { ok: true, taille: texte.length, date: new Date().toISOString() });
  }

  return json(405, { erreur: 'méthode non permise' });
}

export default {
  async fetch(requete, env) {
    const url = new URL(requete.url);
    if (url.pathname === '/api/backup') return sauvegarde(requete, env);
    if (url.pathname.startsWith('/api/')) return json(404, { erreur: 'inconnu' });
    // Tout le reste : fichiers du site.
    return env.ASSETS.fetch(requete);
  },
};
