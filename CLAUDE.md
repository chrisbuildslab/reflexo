# Reflexo — contexte du projet

Ce fichier garde le contexte et la mémoire du projet, pour reprendre le travail depuis une autre discussion.
**À mettre à jour à chaque changement notable** (section « Journal des décisions » et « Prochaines étapes »).

## Le projet

Site web (d'abord pensé comme web app iPhone) pour praticiens en **réflexologie, médecine chinoise (MTC) et approches assimilées**.
Contexte suisse romand : facturation Tarif 590, LPD (données de santé = données sensibles).

- HTML + CSS + modules JavaScript, **sans dépendance ni build**. Voir `README.md` (« Où modifier quoi »).
- **En ligne : https://reflexo.chrisbuildslab.workers.dev/** (worker Cloudflare « reflexo », fichiers du site servis en « static assets »).
- Données **chiffrées** dans le navigateur (`localStorage`, clé `reflexo-data` ; avant le 2026-12-18 : `carnet-soins-v2`, déplacée automatiquement), sauvegardes chiffrées vers le bucket R2 « reflexo » ou en fichier. Démo : clients fictifs.
- Version publiée aussi comme artefact Claude : https://claude.ai/artifact/T6939UoSftRozz5L3fVBxp
- Langue de l'interface et des échanges : **français**.

## Préférences de travail de l'utilisateur

- **Changement visuel important** → montrer d'abord une ou plusieurs **maquettes**, attendre son choix.
- **Gros chantier** (comptes, serveur, refonte des données…) → **prévenir avant** et attendre l'accord.
- Petites retouches → faire directement et dire ce qui a changé.
- Pousser sur GitHub quand une version est jugée correcte, et tenir ce fichier à jour.
- **Interface en français, en langage courant** : aucun message technique ni jargon à l'écran (pas de « worker », « bucket », « serveur », « clé secrète », noms de variables…).
- **Code entièrement en anglais** (dossiers, fichiers, identifiants, commentaires) : fait le 2026-12-18. L'interface reste en français.

## Fonctionnalités en place

1. **Clients** : liste, recherche, fiche (coordonnées, motif, antécédents, traitements), contre-indications (alerte en séance). Pas de case de consentement (retirée à la demande de l'utilisateur). Copie de sauvegarde chiffrée et réinitialisation de la démo dans l'écran *Sauvegarde et sécurité*.
2. **Séance** : carte plantaire cliquable (4 niveaux : aucune / légère / modérée / forte) ; les **pastilles des zones notées** changent aussi la sensibilité au toucher (même cycle, effacée après « forte ») ; points MTC travaillés (**carte des points** dessus + plante : toucher = cocher/décocher ; **recherche avec suggestions maison**, pas de `<datalist>` qui ne marche pas sur iPhone ni dans l'aperçu) ; points au repos **bleu ardoise** (`--point-idle`), travaillés/sélectionnés en **rose** ; ligne « Autres points travaillés (hors pied) » sous le dessin (ex. BL23, BL40), notes en 4 rubriques avec mots-modèles.
3. **Suivi** (fiche client) : bloc *Dernière séance* (zones sensibles + tendance Mieux / Stable / Plus sensible / Nouvelle vs séance d'avant, chiffres mieux / nouvelles / disparues) et tableau *Suivi zone par zone* (une case par séance, 8 dernières ; toucher une ligne → zone allumée sur le pied + parcours). Les barres de comptage et la comparaison A/B ont été retirées.
   - En séance : **rappel** en contour pointillé rose des zones sensibles de la séance précédente (si pas encore notées).
4. **Carte du pied** (onglet) : deux modes séparés (choix de l'utilisateur) :
   - *Zones réflexes* : deux plantes (gauche/droite) avec lignes repères, recherche, fiche de zone (système, nb de séances).
   - Toucher à nouveau la zone / le point sélectionné le **désélectionne** ; rien n'est sélectionné à l'ouverture.
   - Sur téléphone (≤ 600 px), toucher un pied ouvre la **loupe** (option C choisie) : pied agrandi, défilable, zones notées dedans ; idem en séance.
   - *Points MTC* : vue du dessus (mêmes orteils séparés que la plante, cheville avec malléoles, repères tendineux en pointillé) et plante, même taille. Position du nom de chaque point réglable (`label` dans `foot-points.js`). Points : LR2, LR3, ST44, GB41, SP3, BL67 (dessus), KI1 (plante, indique la zone réflexe recouverte).
5. **Atlas des méridiens** : horloge circadienne (12 méridiens colorés par élément), ~40 points usuels avec localisation, recherche, précautions grossesse.
6. **Révision** : quiz réflexologie / MTC / mélangé (noms des zones masqués dans le quiz).

## Choix de design

- Interface **style C « clair et graphique »** (choisi le 2026-12-16) : fond blanc (noir en mode sombre), grands titres gras, blocs gris arrondis, **tuiles de couleur** (corail `#ff6b4a`, nuit `#1f2a44`, jaune `#ffd84d`, menthe `#7ad3b0`), police système (San Francisco sur iPhone), sélecteurs à segments façon iOS, **onglets en bas** sur téléphone (en haut à partir de 900 px), icônes SVG maison (`js/components/icons.js`).
- **Accueil** : « Bonjour » + date (**pas de prénom**, choix de l'utilisateur), tuiles Nouvelle séance / Carte / Atlas / Révision, méridien de l'heure, clients récents. Pas d'agenda : on affiche la dernière séance.
- Zones du pied : style **« plein »** (zones pleines **bleu ardoise** `#d4dcea` / sombre `#34405a`, lignes `#aab6cc`, nom au toucher ; choisi le 2026-12-17 car le gris se confondait avec le fond). Autres styles disponibles via `CONFIG.mapStyle` : `'outline'` trait fin avec noms, `'system'` couleurs par système (défaut `'filled'`).
- Sensibilité en **gamme de rose** (`#ED93B1`, `#D4537E`, `#72243E`).
- Notes de séance : les mots proposés se cochent/décochent (pastille jaune quand le mot est dans le texte).
- Convention des vues plantaires : pied gauche à gauche, gros orteils vers l'intérieur.
- **Pied réaliste** (2026-12-17) : semelle + 5 orteils séparés, ombre de voûte, zones aux contours libres (`path()`) calées sur 4 lignes repères (base des orteils 103, diaphragme 172, taille 258, talon 364). Lignes : colonne, uretère, nerf sciatique (`line()`), avec une zone de toucher invisible plus large (`.line-target`, 18 unités). Pas de planche de référence fournie : tracés d'après les planches courantes (Ingham / Marquardt).
- Les tracés réflexes sont **schématiques** et varient selon les écoles : à valider par l'utilisateur.

## iPhone / responsive

- Testé à 375 et 390 px (Chrome en mode iPhone ; pas de moteur Safari disponible dans l'environnement de test).
- Pas de `light-dark()` (non reconnu avant iOS 17.5) : couleurs claires dans `:root`, sombres dans `@media (prefers-color-scheme: dark)` (`css/theme.css`).
- Marges de sécurité (encoche, barre d'accueil) : variables `--safe-top/bottom/left/right`, `viewport-fit=cover`.
- Écran d'accueil : `manifest.json`, `assets/icon-180/192/512.png`, balises Apple dans `index.html` (fonctionne depuis GitHub Pages, pas depuis l'artefact).
- Onglets en bas (fixes, flou d'arrière-plan si disponible), marge pour la barre d'accueil.
- Loupe : `js/components/magnifier.js` (`enableMagnifier`, `isSmallScreen`, `magnifierHelp`).

## Sécurité des données (2026-12-18)

- **Chiffrement** `js/utils/crypto.js` : PBKDF2-SHA-256 (600 000 tours, sel 16 octets) → AES-GCM 256, IV aléatoire 12 octets à chaque écriture. Clé non extractible, uniquement en mémoire pendant que l'app est déverrouillée. Format de paquet `{ v: 2, algo, iter, salt, iv, data }` (stockage local, R2 et fichiers) ; les paquets `v: 1` (`sel`, `donnees`) restent lisibles (app et worker).
- **Stockage** `js/utils/storage.js` : `storageState`, `createPassword` (migre l'ancien format en clair `carnet-soins-v1` puis l'efface), `unlock`, `lock`, `save` (file d'attente, rechiffre à chaque appel), `changePassword`, `replaceData`, `resetToDemo`, `eraseAll`. `db.settings = { autoBackup, backupKey }` (le code de sauvegarde est chiffré avec le reste).
- **Format des données (schéma 2, 2026-12-18)** : `{ schema: 2, clients: [{ id, name, birthDate, phone, email, reason, history, treatments, contraindications: [id] }], sessions: [{ id, clientId, date, reason, zones: { 'R:liver': 1..3 }, points, notes: { before, observations, reactions, advice } }], settings }`. **Conversion** `js/utils/migrate.js` : l'ancien format français (`seances`, `nom`, `ci` en texte, zones `'G:foie'`, `notes.avant/obs/conseils`, `reglages`) est converti à chaque chargement (déverrouillage, récupération en ligne ou fichier). Ses tables de correspondance sont figées. Testé : données locales, sauvegarde en ligne et fichier créés avec l'ancienne version s'ouvrent dans la nouvelle.
- **Verrouillage** `js/views/lock.js` : création du mot de passe (12 caractères min. pour un nouveau mot de passe ; les anciens restent valables) au premier lancement, déverrouillage, « mot de passe oublié » → tout effacer. Verrouillage auto après 5 min sans activité (`CONFIG.lockMinutes`), géré dans `js/app.js`.
- **Sauvegarde** `js/utils/backup.js` + écran `js/views/backup.js` (route `#backup`, accès depuis Clients) : envoi auto 3 s après chaque modification si un code de sauvegarde est saisi, bouton manuel, récupération (demande le mot de passe de la sauvegarde), copie fichier (feuille de partage iOS → Fichiers / iCloud Drive, sinon téléchargement), changement de mot de passe, verrouiller, remplacer par la démo.
- **Worker** `worker/index.js` + `wrangler.jsonc` + `.assetsignore` : `PUT`/`GET /api/backup` avec `Authorization: Bearer <BACKUP_KEY>` (comparaison en temps constant), limiteur Cloudflare `RATE_LIMITER` (20 appels / 60 s / IP, réponse 429 → message « patientez une minute »), n'accepte que des paquets chiffrés (≤ 20 Mo), écrit `backups/latest.json` + `backups/history/AAAA-MM-JJ.json`. Liaison R2 `BUCKET` → bucket `reflexo` (privé). Secret `BACKUP_KEY` à créer dans Cloudflare, jamais dans le dépôt.
- Dans l'artefact Claude, la sauvegarde en ligne ne peut pas fonctionner (autre adresse) : seul le fichier marche.
- Qualité : projet SonarQube Cloud `chrisbuildslab_reflexo` (org `chrisbuildslab`) ; les 8 alertes S9383 (promesses non attendues) corrigées le 2026-12-18 : `save()` lance l'écriture avec `void`, l'interne `writeData()` est attendu. Nouvelle analyse à relancer après la traduction du code.
- Recommandé à l'utilisateur : double authentification sur GitHub et Cloudflare (le vrai point faible : qui modifie le code du site peut capter le mot de passe).
- Limites : ne protège pas d'un appareil compromis ni d'un mot de passe faible ; mot de passe oublié = données irrécupérables.

## Organisation du code

```
index.html              squelette (<nav id="nav">, <main id="app">), charge js/app.js
manifest.json           installation sur l'écran d'accueil
css/theme.css           variables : couleurs (clair/sombre), polices, mesures
css/base.css            éléments et composants communs (boutons, champs, cartes, pastilles, tuiles…)
css/views.css           onglets, dessins du pied, suivi, atlas, révision, loupe, verrouillage
js/app.js               TABS et SCREENS, navigation par hash, verrouillage auto
js/config.js            CONFIG (style de carte, clés de stockage, sécurité, sauvegarde), SENSITIVITY, POINT
js/i18n/                fr.js (objet T : tous les textes de l'interface) ; index.js choisit la langue
js/data/
  foot-zones.js         SYSTEMS, GUIDE_LINES, FOOT_ZONES { L, R } : { id, name, system, shapes }
  foot-outlines.js      SOLE, TOES, SOLE_OUTLINE, ARCH, TOP_BODY, TOP_OUTLINE, TOP_GUIDES, NAILS
  meridians.js          ELEMENTS { wood: { name, color }… }, MERIDIANS, POINTS, pointByCode, elementName
  foot-points.js        FOOT_POINTS : { code, view: 'top'|'sole', x, y, label? }
  practice.js           CONTRAINDICATIONS [{ id, label }], contraindicationLabel, NOTE_TEMPLATES
  demo.js               demoData()
js/utils/               shapes.js (rect/ellipse/circle/line/path), dates.js, text.js (esc, plural, newId), random.js,
                        dom.js, storage.js, crypto.js, migrate.js (anciennes données), backup.js
js/components/          foot.js (sole, bothFeet, topView, pointsSvg, sensitivityLegend, zoneName, zoneAt…),
                        clock.js (horloge des méridiens), magnifier.js (loupe), icons.js (icon(name))
js/views/               home, clients, client, session, new-session, map, atlas, quiz, lock, backup — chacune exporte showX()
worker/index.js         worker Cloudflare (API de sauvegarde ; le reste = fichiers du site)
wrangler.jsonc          configuration du worker (assets, liaison R2)
.assetsignore           fichiers du dépôt non servis en ligne (worker, CLAUDE.md, README…)
assets/                 icônes de l'app, CREDITS.md (licences)
```

Conventions :
- Repère des dessins du pied : 200 × 470, **pied droit, bord intérieur à gauche** ; le pied gauche est un miroir.
- **Code entièrement en anglais** (identifiants, commentaires, classes CSS, clés des textes) ; textes affichés et contenus (noms des zones, localisations) en français.
- Clé de zone dans les séances : `'L:liver'`, `'R:solar-plexus'` → **ne jamais renommer un `id` de zone** sans ajouter une conversion dans `migrate.js`.
- Contre-indications : on enregistre l'`id` ; le `label` peut changer librement. Ne jamais changer un `id`.
- Changement du format des données → augmenter `SCHEMA_VERSION` et ajouter l'étape de conversion dans `migrate.js`.
- Toute donnée saisie passe par `esc()` avant d'être insérée en HTML.
- Routes : `#home` (défaut ; une adresse inconnue, dont les anciennes en français, ouvre l'accueil), `#clients`, `#client-ID`, `#session-ID`, `#new-session`, `#backup`, `#map`, `#atlas`, `#quiz`.
- Tester : `python3 -m http.server` (la sauvegarde en ligne ne répond pas en local) ; tests Playwright : création du mot de passe, verrouillage, mauvais mot de passe, sauvegarde/récupération avec un faux serveur, export/import, verrouillage auto, conversion des données de l'ancienne version, puis chaque écran (téléphone clair/sombre, ordinateur).

## Publication

- GitHub : https://github.com/chrisbuildslab/reflexo (branche `main`).
- Site : worker Cloudflare `reflexo` (https://reflexo.chrisbuildslab.workers.dev/), bucket R2 `reflexo` (privé).
- **Déploiement automatique** : le worker est relié au dépôt GitHub (2026-12-18) ; chaque push sur `main` reconstruit et met en ligne (Wrangler lit `wrangler.jsonc`). Le secret `BACKUP_KEY` se crée dans Cloudflare (Settings → Variables and Secrets) une fois que le worker a son script — tant qu'il n'a que des fichiers statiques, Cloudflare refuse les variables.
- Artefact Claude (aperçu) : publié depuis les fichiers (index.html, css/, js/, assets/, manifest.json).

## Ressources visuelles (licences)

- Utilisables : **Servier Medical Art** (CC BY 4.0, usage commercial ok avec crédit) ; **Wellcome Collection** planche acu-moxa jambe et pied (domaine public) ; **BodyParts3D** (annoncé CC BY 4.0, anciens fichiers CC BY-SA : à vérifier).
- À éviter (non commercial) : planches de réflexologie Wellcome (Robert Paul), modèle d'acupuncture du Science Museum (Sketchfab).
- Aucune carte de réflexologie libre de bonne qualité trouvée → dessins vectoriels maison.

## Points d'attention

- Données de santé (LPD, données sensibles) : chiffrement local + sauvegardes chiffrées en place. R2 = sous-traitant hors de Suisse possible (données illisibles pour lui) ; un hébergeur suisse reste à envisager pour un usage professionnel à plus grande échelle. Je ne suis pas juriste.
- Contenu MTC indicatif, à relire avec les références de l'utilisateur.
- Facturation Tarif 590 : écartée pour l'instant.

## Journal des décisions

- 2026-12-10 : choix de faire un site web ; fonctionnalités retenues 1, 2, 3, 4, 5, 8 (carte, atlas, fiche, notes, évolution, révision).
- 2026-12-13 : premier prototype ; style du pied C puis **B** ; onglet Carte du pied ; essai superposition zones/points puis retour aux **modes séparés** ; vue du dessus **option C** ; création du repo ; **refonte du code en modules** (thème, textes, données, composants, vues séparés), sans changement visuel.
- 2026-12-16 : adaptation iPhone (compatibilité iOS anciens, encoche, icône d'écran d'accueil, onglets défilants) ; carte au doigt : **loupe** (option C). Nouvelle interface **style C** (tuiles, onglets en bas, accueil, zones grises pleines, mode sombre), pas de prénom, pas d'agenda.
- 2026-12-17 : **consentement retiré** de la fiche client (case, date, alerte). **Pieds réalistes** (orteils séparés, zones anatomiques, lignes repères ; nouvelles zones uretère et nerf sciatique). Carte : **désélection** au second toucher. Fiche : nouveau **suivi** (dernière séance + tableau zone par zone), rappel en séance. Dessus du pied redessiné comme la plante.
- 2026-12-18 : **chiffrement des données** (mot de passe, verrouillage auto), **sauvegarde** en ligne (R2 via le worker) et sur fichier (iCloud Drive) ; messages en langage courant ; dossiers/fichiers du code renommés en anglais. Worker relié au dépôt GitHub.
- 2026-12-18 (soir) : limite de 20 essais par minute sur la sauvegarde, mots de passe de 12 caractères, alertes SonarQube corrigées. **Code traduit en anglais** (identifiants, commentaires, classes CSS, routes, format des données) avec conversion automatique des anciennes données et sauvegardes (option 1 choisie par l'utilisateur).

## Prochaines étapes possibles

- Vues de côté (intérieur / extérieur) pour KI3, KI6, SP6, BL60 — plus long, maquette d'abord.
- Cartes des mains et des oreilles — maquette d'abord.
- Zones réflexes du dessus du pied (écartées pour l'instant).
- Question ouverte : usage personnel ou produit pour d'autres praticiens ? (conditionne comptes, hébergement, LPD).
