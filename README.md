# Reflexo — Carnet de soins

Prototype de site pour praticiens en réflexologie et médecine chinoise : fiches clients, séances notées sur une carte plantaire, évolution, carte du pied (zones réflexes et points MTC), atlas des méridiens, révision.

## Ouvrir le site

En ligne : https://reflexo.chrisbuildslab.workers.dev/ (sur iPhone : Partager → « Sur l'écran d'accueil »).

En local (le code est découpé en modules, un double-clic sur `index.html` ne suffit pas) :

```sh
python3 -m http.server 8000
# puis ouvrir http://localhost:8000  (la sauvegarde en ligne ne répond qu'en ligne)
```

## Mise en ligne (Cloudflare)

1. Le bucket R2 `reflexo` doit exister (privé).
2. Créer les secrets du worker, une seule fois (tableau de bord → Workers → reflexo → Settings → Variables and Secrets → Add → type *Secret*,
   ou `npx wrangler secret put NOM`) :
   - `SITE_KEY` : code d'accès au site. Tant qu'il n'existe pas, le site est ouvert à tous et la sauvegarde en ligne
     reste fermée. Il protège aussi la sauvegarde en ligne (pas de code de sauvegarde séparé, choix du 2026-12-19).
   Utiliser un long code aléatoire.
3. Déployer : `npx wrangler deploy` depuis ce dossier, ou automatiquement si le worker est relié à ce dépôt GitHub.

## Où modifier quoi

| Je veux changer… | Fichier |
|---|---|
| Couleurs, polices, tailles | `css/theme.css` |
| Un texte de l'interface | `js/i18n/fr.js` |
| Une zone réflexe (position, nom, système) | `js/data/foot-zones.js` (formes `path('M… Z')`, lignes `line('M…')`) |
| Le dessin du pied | `js/data/foot-outlines.js` |
| Un méridien ou un point MTC | `js/data/meridians.js` |
| La position d'un point sur le pied | `js/data/foot-points.js` |
| Contre-indications, mots des notes | `js/data/practice.js` |
| Clients de démonstration | `js/data/demo.js` |
| Style de carte (`mapStyle` : `filled`, `outline`, `system`), couleurs de sensibilité | `js/config.js` |
| Messages de sauvegarde, verrouillage | `js/i18n/fr.js` (sections `lock`, `backup`) |
| Durée avant verrouillage, longueur du mot de passe | `js/config.js` |
| Format des données | `js/utils/storage.js` |
| Synchronisation entre appareils (fusion) | `js/utils/backup.js`, `js/utils/merge.js` |
| API de sauvegarde | `worker/index.js`, `wrangler.jsonc` |
| Page « Code d'accès » (site privé) | `worker/gate.js` |
| Ajouter un onglet | `js/app.js` + une vue dans `js/views/` + une icône dans `js/components/icons.js` |
| Couleurs des tuiles | `css/theme.css` (`--coral`, `--night`, `--yellow`, `--mint`) |

## Organisation

```
index.html          squelette de la page
css/                theme (variables) · base (composants) · views (écrans et dessins)
js/app.js           onglets, navigation, verrouillage automatique
js/config.js        réglages
js/i18n/            textes de l'interface (français)
js/data/            contenus : zones et contours du pied, méridiens, points, listes du cabinet, démo
js/utils/           dates, texte, formes SVG, stockage chiffré, chiffrement, sauvegarde, raccourcis DOM, hasard
js/components/      dessins réutilisables : pied, horloge, loupe, icônes
js/views/           un fichier par écran
worker/             worker Cloudflare (API de sauvegarde)
assets/             icônes de l'app et licences (CREDITS.md)
```

Le code (noms, commentaires) est en anglais ; l'interface est en français.

Les données sont chiffrées dans le navigateur avec le mot de passe du praticien ; les sauvegardes (en ligne ou fichier) restent chiffrées.
