# Reflexo — contexte du projet

Ce fichier garde le contexte et la mémoire du projet, pour reprendre le travail depuis une autre discussion.
**À mettre à jour à chaque changement notable** (section « Journal des décisions » et « Prochaines étapes »).

## Le projet

Site web (d'abord pensé comme web app iPhone) pour praticiens en **réflexologie, médecine chinoise (MTC) et approches assimilées**.
Contexte suisse romand : facturation Tarif 590, LPD (données de santé = données sensibles).

- HTML + CSS + modules JavaScript, **sans dépendance ni build**. Voir `README.md` (« Où modifier quoi »).
- **En ligne : https://reflexo.chrisbuildslab.workers.dev/** (worker Cloudflare « reflexo », fichiers du site servis en « static assets »).
- Données **chiffrées** dans le navigateur (`localStorage`, clé `reflexo-data`), sauvegardes chiffrées vers le bucket R2 « reflexo » ou en fichier. Démo : clients fictifs.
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

1. **Clients** : liste, recherche, fiche (coordonnées, motif, antécédents, traitements ; à côté du **téléphone** et de l'**e-mail**, un bouton rond « Appeler » (`tel:`) / « Écrire un e-mail » (`mailto:`), masqué si le champ est vide, demande de l'utilisateur 2026-12-19), contre-indications (alerte en séance). **Nouveau client = brouillon** (`store.clientDraft`) jusqu'à « Enregistrer » : seule la fiche est affichée, bouton « Annuler » ; rien n'est créé si on abandonne. Pas de case de consentement (retirée à la demande de l'utilisateur).
0. **Réglages** (2026-12-19 : d'abord une roue dentée sur l'accueil, puis **5ᵉ onglet en bas** à la demande de l'utilisateur, « plus facile à trouver » ; la roue dentée a été retirée) : route `#settings` (`js/views/settings.js`) — *Apparence* Auto / Clair / Sombre (`js/utils/theme.js`, clé `localStorage` `reflexo-theme` non chiffrée car appliquée dès l'écran de verrouillage ; `data-theme` sur `<html>`, appliqué avant le premier affichage par un petit script dans `index.html` ; couleur de la barre d'état suivie), *Sauvegarde et synchronisation* (→ `#backup`, retour vers Réglages), *Sécurité* (changer le mot de passe, verrouiller), *Données de démonstration*. La ligne « Sauvegarde et sécurité » de Clients a été retirée.
2. **Séance** : carte plantaire cliquable (4 niveaux : aucune / légère / modérée / forte) ; les **pastilles des zones notées** changent aussi la sensibilité au toucher (même cycle, effacée après « forte ») ; points MTC travaillés (**carte des points** dessus + plante : toucher = cocher/décocher ; **recherche avec suggestions maison**, pas de `<datalist>` qui ne marche pas sur iPhone ni dans l'aperçu) ; points au repos **bleu ardoise** (`--point-idle`), travaillés/sélectionnés en **rose** ; ligne « Autres points travaillés (hors pied) » sous le dessin (ex. BL23, BL40), notes en 4 rubriques avec mots-modèles.
3. **Suivi** (fiche client) : bloc *Dernière séance* (zones sensibles + tendance Mieux / Stable / Plus sensible / Nouvelle vs séance d'avant, chiffres mieux / nouvelles / disparues) et tableau *Suivi zone par zone* (une case par séance, 8 dernières ; toucher une ligne → zone allumée sur le pied + parcours). Les barres de comptage et la comparaison A/B ont été retirées.
   - En séance : **rappel** en contour pointillé rose des zones sensibles de la séance précédente (si pas encore notées).
4. **Réflexologie** (onglet « Réflexo », titre « Réflexologie », route `#map`, `js/views/map.js` ; renommé le 2026-12-19 : « Carte » prêtait à confusion, l'onglet MTC a aussi des cartes) : **réflexologie seule** depuis le 2026-12-19 (les points MTC du pied sont passés dans l'onglet MTC) :
   - *Zones réflexes* : deux plantes (gauche/droite) avec lignes repères, recherche, fiche de zone (système, nb de séances).
   - Toucher à nouveau la zone / le point sélectionné le **désélectionne** ; rien n'est sélectionné à l'ouverture.
   - Sur téléphone (≤ 600 px), toucher un pied ouvre la **loupe** (option C choisie) : pied agrandi, défilable, zones notées dedans ; idem en séance.
   - *Points du pied* (dans l'onglet **MTC**, voir 5) : vue du dessus (mêmes orteils séparés que la plante, cheville avec malléoles, repères tendineux en pointillé) et plante, même taille. Position du nom de chaque point réglable (`label` dans `foot-points.js`). Points : LR2, LR3, ST44, GB41, SP3, BL67 (dessus), KI1 (plante, indique la zone réflexe recouverte).
5. **MTC** (onglet, `#atlas`, `js/views/atlas.js`, titre « Médecine chinoise » ; un onglet par discipline, choix de l'utilisateur le 2026-12-19 parmi : tout dans la Carte, garder séparé) : deux modes *Méridiens* (horloge circadienne, 12 méridiens colorés par élément, ~40 points usuels avec localisation, recherche, précautions grossesse ; « Voir sur le pied › » sur les points du pied) et *Points du pied* (dessus + plante, fiche du point).
7. **Pratiques** (onglet, 2026-12-19, option **B** choisie par l'utilisateur parmi A « modes dans les onglets » / B « un onglet Pratiques ») : `js/views/practices.js`, route `#practices`, une ligne par pratique (`PRACTICES` : réflexologie plantaire → `#map`, réflexologie émotionnelle, médecine chinoise → `#atlas`, massage bien-être) ; `ready: false` = « Bientôt » tant que l'écran n'existe pas. Réflexo et MTC ont un lien retour « Pratiques ». **4 onglets** : Accueil, Clients, Pratiques, Réglages.
8. **Réflexologie émotionnelle** (2026-12-19, maquette validée ; inspirée de la MTC, réf. de l'utilisateur : Jenny Talkington — son contenu n'est pas repris) : page `#emotional` (`js/views/emotional.js`, depuis Pratiques) : 5 éléments (Bois, Feu, Terre, Métal, Eau) → organes, émotion en déséquilibre, qualités en équilibre, zones du pied allumées dans la couleur douce de l'élément, pistes (points MTC, questions). **Zoom et sélection dans les deux sens** (demande de l'utilisateur 2026-12-19) : sur téléphone, toucher un pied ouvre la loupe ; toucher une zone la cerne en noir et affiche son nom, son élément, ses organes et son émotion (et bascule sur cet élément ; « aucun élément » sinon) ; toucher un organe (puce) cerne sa zone sur les deux pieds (`elementsOfZone`). Données `js/data/emotions.js` (`EMOTION_ELEMENTS`, `EMOTIONS` cochables en séance, `elementZonesCss`) : correspondances classiques de la MTC écrites pour l'app, à adapter par l'utilisateur.
9. **Type de séance** (2026-12-19) : démarrer une séance (accueil, fiche client, Nouvelle séance) ouvre une feuille « Quel soin pour … ? » (`askChoice` dans `js/components/confirm.js`, types dans `js/data/session-types.js` : `reflexology`, `emotional`, `tcm`, `massage`). Séance émotionnelle : carte « Émotions exprimées » (puces), éléments concernés, « Ce que la personne a confié », zones des éléments entourées en pointillé de leur couleur sur la carte du pied. Étiquette du type dans la liste des séances et sous le titre.
10. **Massage bien-être** (2026-12-19, étape 2, maquette validée) : page `#massage` (`js/views/massage.js`, depuis Pratiques), segments *Protocoles* (4 exemples intégrés non modifiables — Relaxant du dos, Nuque et épaules, Jambes légères (déconseillé si thrombose), Massage complet — « Copier pour l'adapter » ; protocoles perso créés / modifiés / supprimés, éditeur `#protocol-ID` / `#protocol-new` : nom, durée, pression, étapes une par ligne, huiles conseillées) et *Huiles* (6 huiles de base, 6 huiles essentielles avec usage et précautions courantes). Données `js/data/massage.js` (`PRESSURES`, `OILS` avec `avoid` = contre-indications, `oilWarnings`, `BUILTIN_PROTOCOLS`). **Séance massage** (`js/views/session-massage.js`, branchée dans session.js à la place de la carte du pied et des points) : protocole (choisir un protocole propose sa pression et ses huiles), pression, **silhouette face / dos** (`js/components/body.js`, zones dans `js/data/body-zones.js`, dessin 120 × 260, zones paires en miroir avec gauche / droite de la personne ; toucher : travaillée → tension → rien), huiles utilisées avec alerte si une contre-indication du client s'y oppose.
6. **Révision** : quiz réflexologie / MTC / mélangé (noms des zones masqués dans le quiz). **Plus d'onglet** depuis le 2026-12-19 (jugée secondaire par l'utilisateur ; options proposées : dans l'Atlas, dans la Carte, dans les Réglages → choisi **Réglages**, section « Apprendre ») : route `#quiz`, retour vers Réglages. (voir 7 pour les onglets)

## Choix de design

- Interface **style C « clair et graphique »** (choisi le 2026-12-16) : grands titres gras, blocs arrondis teintés. **Couleurs pastel** (2026-12-19, demande de l'utilisateur : « plus doux… pour faire plus soins » ; 5 thèmes montrés en maquette) : **Sauge** par défaut, puis Lavande, Pêche, Ciel, Rose poudré, au choix dans Réglages → Apparence → Couleurs (`setPalette` dans `js/utils/theme.js`, clé `localStorage` `reflexo-palette`, attribut `data-palette` sur `<html>`, appliqué avant l'affichage par `index.html`). Chaque palette fixe les mêmes rôles `--p-bg / --p-card / --p-acc / --p-acc-ink / --p-text / --p-soft / --p-soft-ink / --p-zone` (`css/theme.css`) ; boutons pleins = pastel avec texte foncé (`--acc-bg` / `--acc-ink`), liens et onglet actif = teinte plus foncée (`--acc`) ; en sombre, fonds noirs neutres et accent = le pastel. Les anciennes couleurs vives (corail `#ff6b4a`…) ont été abandonnées, pas gardées en 6ᵉ choix (choix de l'utilisateur). Anciens noms de variables `--coral / --yellow / --mint / --night` gardés, branchés sur la palette ; police système (San Francisco sur iPhone), sélecteurs à segments façon iOS, **onglets en bas** sur téléphone ; sur ordinateur (≥ 900 px) **barre latérale fine à gauche** (icônes + nom dessous, maquette B choisie le 2026-12-19, `--side-width`), icônes SVG maison (`js/components/icons.js`).
- **Accueil** (refait le 2026-12-19, maquette **A** choisie parmi A « clients récents » / B « choisir le client sur l'accueil » / C « cartes de suivi ») : « Bonjour » + date (**pas de prénom**), gros bouton **Nouvelle séance** (→ `#new-session` : liste des clients avec recherche, toucher = la séance s'ouvre), **Clients récents** (3, `CONFIG.recentClients` ; ligne = fiche, bouton corail « Séance » = séance directe ; dernière séance, zones sensibles, contre-indications), **À revoir** (dernière séance > 6 semaines, `CONFIG.reviewAfterDays` / `reviewMax`, hors clients récents ; masqué si vide). Les tuiles Carte / Atlas / Révision et le méridien de l'heure ont été retirés (doublons du menu du bas, remarque de l'utilisateur). Pas d'agenda.
- Zones du pied : style **« plein »** (zones pleines **bleu ardoise** `#d4dcea` / sombre `#34405a`, lignes `#aab6cc`, nom au toucher ; choisi le 2026-12-17 car le gris se confondait avec le fond). Autres styles disponibles via `CONFIG.mapStyle` : `'outline'` trait fin avec noms, `'system'` couleurs par système (défaut `'filled'`).
- Sensibilité en **gamme de rose** (`#ED93B1`, `#D4537E`, `#72243E`).
- Notes de séance : les mots proposés se cochent/décochent (pastille jaune quand le mot est dans le texte).
- Convention des vues plantaires : pied gauche à gauche, gros orteils vers l'intérieur.
- **Pied réaliste** (2026-12-17) : semelle + 5 orteils séparés, ombre de voûte, zones aux contours libres (`path()`) calées sur 4 lignes repères (base des orteils 103, diaphragme 172, taille 258, talon 364). Lignes : colonne, uretère, nerf sciatique (`line()`), avec une zone de toucher invisible plus large (`.line-target`, 18 unités). **Méthode Ingham** (choix de l'utilisateur 2026-12-19) : emplacements d'après le manuel de Dwight Byers, *Better Health with Foot Reflexology* (Ingham Publishing, 10ᵉ éd. 2001), tels que décrits dans la thèse Somchock (Flinders, 2006) ; ajustés le 2026-12-19 : surrénales / reins / uretères vers l'intérieur (zones 2-3, à cheval sur la taille), vésicule biliaire (zones 3-4, un tiers au-dessus de la taille), foie élargi, valve iléo-cæcale remontée (zones 4-5, mi-chemin taille-bassin) et côlon ascendant raccourci, estomac droit réduit à la zone 1, pancréas déplacés, sigmoïde sur la ligne du talon (pied gauche), nerf sciatique plus bas sur le talon. Planche de l'école de l'utilisateur non fournie (à demander pour affiner).
- Les tracés réflexes sont **schématiques** et varient selon les écoles : à valider par l'utilisateur.

## Ordinateur (2026-12-19, maquette validée)

- **Barre latérale fine** (≥ 900 px) à la place des onglets du haut.
- **≥ 1100 px** : Clients = **liste à gauche + fiche à droite** (`renderSplit` dans `app.js` ; `app('list')` / `app('detail')` dans `js/utils/dom.js` : sans écran large, les deux visent toute la zone) ; client ouvert entouré dans la liste ; enregistrer une fiche rafraîchit la liste (évènement `clients-changed`) ; chaque volet défile seul. **Séance sur deux colonnes** : `.session-layout` = `.s-head` (titre, date, motif, émotions) + `.s-visual` (pieds et points, ou protocole / silhouette / huiles du massage) fixe à gauche + `.s-notes` à droite ; sur téléphone, même ordre empilé.
- **Noms au survol** (2026-12-19, `js/components/tooltip.js`, `enableTooltips()` dans app.js) : sur ordinateur (souris), survoler une zone du pied, un point MTC ou une zone du corps affiche aussitôt son nom près du curseur (+ l'élément sur la page émotionnelle) ; rien sur écran tactile.
- **Hors connexion** (2026-12-20, point 9) : `sw.js` (service worker, enregistré dans app.js en https / localhost) garde une copie des fichiers de l'app : réseau d'abord (toujours la dernière version en ligne), copie si pas de réseau ; seules les réponses 200 « basic » sont gardées (jamais la page du code d'accès), `/api/` jamais ; les pages sont rangées sous `/` ; au premier passage la page envoie au service worker la liste des fichiers déjà chargés (`postMessage`) pour qu'ils soient copiés aussi. Les données restent chiffrées dans le navigateur (rien de nouveau) ; hors ligne, pastille « Hors connexion · enregistré sur cet appareil » en haut (`body.offline`), synchronisation relancée au retour du réseau. Changer le nom du cache (`CACHE` dans sw.js) efface les anciennes copies.
- Suite prévue (choix de l'utilisateur) : 6 compte rendu client, 7 suivi plus visuel, 10 mains / oreilles / vues de côté.

## iPhone / responsive

- Testé à 375 et 390 px (Chrome en mode iPhone ; pas de moteur Safari disponible dans l'environnement de test).
- Pas de `light-dark()` (non reconnu avant iOS 17.5) : couleurs claires dans `:root`, sombres dans `@media (prefers-color-scheme: dark)` (`css/theme.css`).
- Marges de sécurité (encoche, barre d'accueil) : variables `--safe-top/bottom/left/right`, `viewport-fit=cover`.
- Écran d'accueil : `manifest.json`, `assets/icon-180/192/512.png`, balises Apple dans `index.html` (fonctionne depuis GitHub Pages, pas depuis l'artefact).
- Onglets en bas (fixes, flou d'arrière-plan si disponible), marge pour la barre d'accueil.
- Loupe : `js/components/magnifier.js` (`enableMagnifier`, `isSmallScreen`, `magnifierHelp`).
- Appui long : plus de sélection de texte ni de menu « Copier / Chercher » (`user-select: none` + `-webkit-touch-callout: none` sur `body`, les champs restent sélectionnables) — signalé par l'utilisateur sur la loupe, 2026-12-19.
- Champs date : Safari iOS leur impose une largeur minimale et un texte centré (débordaient de la fiche client) → `appearance: none`, `min-width: 0`, texte à gauche, `.grid > * { min-width: 0 }`. Non reproductible dans Chrome : à vérifier sur iPhone.

## Sécurité des données (2026-12-18)

- **Chiffrement** `js/utils/crypto.js` : PBKDF2-SHA-256 (600 000 tours, sel 16 octets) → AES-GCM 256, IV aléatoire 12 octets à chaque écriture. Clé non extractible, uniquement en mémoire pendant que l'app est déverrouillée. Format de paquet `{ v: 1, algo, iter, salt, iv, data }` (stockage local, R2 et fichiers).
- **Stockage** `js/utils/storage.js` : `storageState`, `createPassword` (part des données de démo), `unlock`, `lock`, `save` (file d'attente, rechiffre à chaque appel), `changePassword`, `replaceData`, `resetToDemo`, `eraseAll`. `db.settings = { autoBackup, cloudLinked }` (chiffré avec le reste).
- **Format des données** : `{ protocols: [{ id, name, minutes, pressure, steps, oils, updatedAt }], clients: [{ id, name, birthDate, phone, email, reason, history, treatments, contraindications: [id], updatedAt }], sessions: [{ id, clientId, type?: 'reflexology'|'emotional'|'tcm'|'massage' (absent = reflexology), emotions?: [id], feelings?, protocol?, pressure?, body?: { 'B:calf-l': 1|2 }, oils?: [id], date, reason, zones: { 'R:liver': 1..3 }, points, notes: { before, observations, reactions, advice }, updatedAt }], deleted: { id: date }, settings }`. `updatedAt` et `deleted` sont remplis automatiquement à chaque écriture (`stamp()` compare chaque fiche à son dernier contenu connu, `remember()`) : les écrans modifient `store.db` puis appellent `save()`, rien d'autre. **Aucun code de compatibilité** (choix de l'utilisateur, 2026-12-18 : pas d'anciennes données). Si le format change un jour alors que des données réelles existent, prévoir une conversion.
- **Verrouillage** `js/views/lock.js` : création du mot de passe (12 caractères min. pour un nouveau mot de passe ; les anciens restent valables) au premier lancement, déverrouillage, « mot de passe oublié » → tout effacer. Verrouillage auto après **15 min / 1 h (défaut) / jamais** sans activité (5 min retiré et 1 h par défaut le 2026-12-19, demande de l'utilisateur ; un ancien choix « 5 min » revient au défaut) (Réglages → Verrouiller après, `localStorage` `reflexo-lock-minutes`, défaut `CONFIG.lockMinutes`), géré dans `js/app.js` ; rouvrir l'app demande toujours de déverrouiller. **Rechargement de la page sans mot de passe** (demande de l'utilisateur 2026-12-19) : `js/utils/tab-key.js` garde l'objet clé (toujours non extractible) dans IndexedDB `reflexo-tab`, lié à un identifiant d'onglet en `sessionStorage` (`reflexo-tab-id`, + `reflexo-tab-seen` = dernière activité) ; au démarrage `resumeTab()` (storage.js) rouvre si l'onglet est le même et que le délai de verrouillage n'est pas dépassé. Fermer l'onglet / l'app (sessionStorage vidé), « Verrouiller », le verrouillage auto ou un délai dépassé → mot de passe (ou Face ID). Une entrée par onglet, effacées après 24 h ; verrouiller efface tout. Face ID ne se lance seul que dans les 5 s qui suivent le chargement ou au retour sur l'app.
- **Déverrouillage rapide** (2026-12-19, demandé par l'utilisateur : ne pas retaper le mot de passe toutes les 5 min) `js/utils/biometric.js` : clé d'accès WebAuthn de l'appareil (plateforme, vérification utilisateur) avec l'extension **PRF** ; le secret PRF (obtenu seulement après Face ID / Touch ID) chiffre le mot de passe (HKDF → AES-GCM), seule la copie chiffrée est gardée (`localStorage` `reflexo-biometric`). Activation dans Réglages → Déverrouillage (mot de passe vérifié d'abord ; Safari demande Face ID deux fois). Nom et icône selon l'appareil (`biometricKind()` : Face ID sur iPhone / iPad, **Touch ID sur Mac** — remarque de l'utilisateur —, « l'empreinte ou le visage » ailleurs). Changer le mot de passe désactive le déverrouillage rapide (à réactiver) ; s'il ne correspond plus (mot de passe changé ailleurs), il se désactive avec un message. iOS 18+ / Safari ou Chrome récents. **Bitwarden** (gestionnaire de l'utilisateur) enregistre la clé mais ne fournit pas le secret PRF → l'activation échoue : message clair invitant à enregistrer la clé dans « Mots de passe » d'Apple, et demande au navigateur d'oublier la clé inutile (`signalUnknownCredential`, si disponible) (2026-12-19). **Face ID se lance tout seul** à l'ouverture de l'app et au retour sur l'écran (remarque de l'utilisateur : toucher le bouton à chaque fois « pas top ») ; pas après « Verrouiller maintenant » ni après un verrouillage pendant l'utilisation ; si le navigateur exige un toucher, le bouton reste là. iOS affiche toujours sa propre fenêtre « Utiliser la clé d'accès » avant Face ID (impossible à retirer depuis un site). Testé avec l'authentificateur virtuel de Chrome (PRF).
- **Synchronisation entre appareils** (2026-12-18) `js/utils/backup.js` + `js/utils/merge.js` + écran `js/views/backup.js` (route `#backup`, accès depuis Clients). Un appareil est « relié » (`cloudLinked`) après avoir récupéré la copie en ligne ou envoyé la sienne (« Envoyer les données de cet appareil » ; remplacer une copie existante demande une confirmation). `syncNow()` : GET (`If-None-Match` → 304 si rien n'a changé), déchiffrement, **fusion fiche par fiche** (la version la plus récente gagne, à égalité celle de l'appareil ; une suppression notée dans `deleted` l'emporte si elle est postérieure à la dernière modification), puis PUT avec `X-Base-Version` ; si un autre appareil a écrit entre-temps → 409 → on recommence (4 essais). Déclenchée au déverrouillage, au retour sur l'app (`visibilitychange`), 3 s après chaque modification (case « Synchroniser automatiquement ») et par le bouton. L'écran se rafraîchit quand des données arrivent (`onRemoteData`), sauf fiche client, séance et sauvegarde en cours d'édition. **Même mot de passe sur tous les appareils** : un appareil relié prend la clé (sel) de la copie en ligne ; après un changement de mot de passe, l'ancienne clé reste en mémoire (`store.previousKey`) jusqu'à ce que la copie en ligne soit rechiffrée ; les autres appareils affichent « Mot de passe changé sur un autre appareil » et demandent le nouveau. Restaurer un fichier sur un appareil relié se propage aux autres ; « Remplacer par la démo » délie l'appareil. Pas de temps réel. Testé avec deux et trois navigateurs (ajouts croisés, suppression, conflit, changement de mot de passe, démo, remplacement) ; récupération (demande le mot de passe de la sauvegarde), copie fichier (feuille de partage iOS → Fichiers / iCloud Drive, sinon téléchargement), changement de mot de passe, verrouiller, remplacer par la démo.
- **Site privé** `worker/gate.js` (2026-12-18, même principe que l'app Hippo de l'utilisateur) : le worker passe en premier pour tout (`run_worker_first: true`) ; secret `SITE_KEY` (tant qu'il n'existe pas, le site reste ouvert). Sans le bon cookie : page « Code d'accès » (401, noindex, champ mot de passe pour le trousseau iOS) ; le bon code pose un cookie HttpOnly `rk` = SHA-256 du code, valable un an et renouvelé à chaque chargement (Safari et l'app d'écran d'accueil le demandent chacun une fois). Essais limités (`RATE_LIMITER` + 0,8 s de délai). Restent publics : `manifest.json` et les icônes. **Le cookie d'accès est la seule protection de l'API de sauvegarde** (code de sauvegarde `BACKUP_KEY` retiré le 2026-12-19 à la demande de l'utilisateur : le mot de passe protège le contenu ; sans le code de sauvegarde, quelqu'un qui aurait le code d'accès pourrait au pire abîmer la copie en ligne, réparable depuis un appareil). Sans `SITE_KEY`, l'API répond 403 (sauvegarde fermée) ; 401 côté app → « accès expiré ».
- **Worker** `worker/index.js` + `wrangler.jsonc` + `.assetsignore` : `PUT`/`GET /api/backup` (derrière le verrou d'accès), versions = etag R2 renvoyé dans `X-Version`, écriture conditionnelle (`X-Base-Version` : version de départ, `none`, ou `*` pour remplacer ; sinon 409, `onlyIf.etagMatches`), limiteur Cloudflare `RATE_LIMITER` (60 appels / 60 s / IP, porté de 20 à 60 pour la synchronisation, réponse 429 → message « patientez une minute »), n'accepte que des paquets chiffrés (≤ 20 Mo), écrit `backups/latest.json` + `backups/history/AAAA-MM-JJ.json`. Liaison R2 `BUCKET` → bucket `reflexo` (privé). Seul secret : `SITE_KEY`, à créer dans Cloudflare, jamais dans le dépôt.
- Dans l'artefact Claude, la sauvegarde en ligne ne peut pas fonctionner (autre adresse) : seul le fichier marche.
- Qualité : projet SonarQube Cloud `chrisbuildslab_reflexo` (org `chrisbuildslab`) ; les 8 alertes S9383 (promesses non attendues) corrigées le 2026-12-18 : `save()` lance l'écriture avec `void`, l'interne `writeData()` est attendu. Alerte S2871 (tri sans comparaison dans merge.js) corrigée le 2026-12-19 : ordre explicite par point de code, identique sur tous les appareils.
- Recommandé à l'utilisateur : double authentification sur GitHub et Cloudflare (le vrai point faible : qui modifie le code du site peut capter le mot de passe).
- Limites : ne protège pas d'un appareil compromis ni d'un mot de passe faible ; mot de passe oublié = données irrécupérables.

## Organisation du code

```
sw.js                   copie des fichiers pour l'usage hors connexion (service worker)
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
  emotions.js           EMOTION_ELEMENTS, EMOTIONS, elementsOf, elementZonesCss (réflexo émotionnelle)
  session-types.js      SESSION_TYPES, typeOf
  massage.js            PRESSURES, OILS, oilWarnings, BUILTIN_PROTOCOLS
  body-zones.js         BODY_VIEWS (silhouette face / dos), bodyZoneName, pairKey
js/utils/               shapes.js (rect/ellipse/circle/line/path), dates.js, text.js (esc, plural, newId), random.js,
                        dom.js, storage.js, crypto.js, tab-key.js (rester déverrouillé au rechargement), backup.js (synchronisation, fichier), merge.js (fusion de deux copies)
js/components/          foot.js (sole, bothFeet, topView, pointsSvg, sensitivityLegend, zoneName, zoneAt…),
                        clock.js (horloge des méridiens), tooltip.js (noms au survol), body.js (silhouette, bodyViews), confirm.js (askConfirm, askChoice, setLeaveGuard), magnifier.js (loupe), icons.js (icon(name))
js/views/               home, clients, client, session, new-session, practices, map, emotional, massage (+ showProtocol), session-massage, atlas, quiz, lock, backup, settings — chacune exporte showX()
worker/index.js         worker Cloudflare (API de sauvegarde ; le reste = fichiers du site)
worker/gate.js          verrou d'accès au site (secret SITE_KEY, cookie)
wrangler.jsonc          configuration du worker (assets, liaison R2)
.assetsignore           fichiers du dépôt non servis en ligne (worker, CLAUDE.md, README…)
assets/                 icônes de l'app, CREDITS.md (licences)
```

Conventions :
- Repère des dessins du pied : 200 × 470, **pied droit, bord intérieur à gauche** ; le pied gauche est un miroir.
- **Code entièrement en anglais** (identifiants, commentaires, classes CSS, clés des textes) ; textes affichés et contenus (noms des zones, localisations) en français.
- Clé de zone dans les séances : `'L:liver'`, `'R:solar-plexus'` → **ne jamais renommer un `id` de zone** (données existantes).
- Contre-indications : on enregistre l'`id` ; le `label` peut changer librement. Ne jamais changer un `id`.
- Toute donnée saisie passe par `esc()` avant d'être insérée en HTML.
- Routes : `#practices`, `#emotional`, `#massage`, `#protocol-ID`, `#home` (défaut ; une adresse inconnue, dont les anciennes en français, ouvre l'accueil), `#clients`, `#client-ID`, `#session-ID`, `#new-session`, `#settings`, `#backup`, `#map`, `#atlas`, `#quiz`.
- Tester : `python3 -m http.server` (la sauvegarde en ligne ne répond pas en local) ; tests Playwright : création du mot de passe, verrouillage, mauvais mot de passe, sauvegarde/récupération avec un faux serveur, export/import, verrouillage auto, puis chaque écran (téléphone clair/sombre, ordinateur).

## Publication

- GitHub : https://github.com/chrisbuildslab/reflexo (branche `main`).
- Site : worker Cloudflare `reflexo` (https://reflexo.chrisbuildslab.workers.dev/), bucket R2 `reflexo` (privé).
- **Déploiement automatique** : le worker est relié au dépôt GitHub (2026-12-18) ; chaque push sur `main` reconstruit et met en ligne (Wrangler lit `wrangler.jsonc`). Le secret `SITE_KEY` se crée dans Cloudflare (Settings → Variables and Secrets) une fois que le worker a son script — tant qu'il n'a que des fichiers statiques, Cloudflare refuse les variables.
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
- 2026-12-19 : **un onglet par discipline** : Carte = réflexologie (zones), MTC = méridiens + points du pied (avant : points du pied dans la Carte, Atlas à part).
- 2026-12-19 : **Révision** déplacée dans les Réglages (4 onglets en bas).
- 2026-12-19 : **Face ID / Touch ID** pour déverrouiller, et délai de verrouillage au choix (15 min / 1 h par défaut / jamais ; 5 min retiré).
- 2026-12-19 : **nouvel accueil** (maquette A) : bouton Nouvelle séance, clients récents avec bouton « Séance », clients à revoir ; tuiles et méridien de l'heure retirés. Démo : 3ᵉ client (Jean Rochat, vu il y a 2 mois).
- 2026-12-19 : écran **Réglages** (roue dentée sur l'accueil) avec **thème Auto / Clair / Sombre** ; sauvegarde, mot de passe et démo y sont regroupés. Corrections iPhone : appui long (sélection de texte), largeur des champs date.
- 2026-12-19 : **code de sauvegarde retiré** : la sauvegarde en ligne est protégée par le code d'accès du site, le contenu par le mot de passe.
- 2026-12-18 (nuit) : **synchronisation entre appareils** (fusion fiche par fiche, écritures conditionnelles côté site).
- 2026-12-18 (nuit) : **site privé par code d'accès** (secret `SITE_KEY`, cookie d'un an), repris de l'app Hippo.
- 2026-12-18 (nuit) : correction d'un risque de perte : un nouveau navigateur envoyait ses données de démo en ligne dès la saisie du code, avant récupération. Désormais : pas d'envoi auto avant récupération ou remplacement confirmé (testé avec deux navigateurs).
- 2026-12-18 (soir) : limite de 20 essais par minute sur la sauvegarde, mots de passe de 12 caractères, alertes SonarQube corrigées. **Code traduit en anglais** (identifiants, commentaires, classes CSS, routes, format des données) ; l'utilisateur n'ayant pas d'anciennes données, tout code de compatibilité a été retiré.

- 2026-12-20 : **hors connexion** (copie des fichiers de l'app, pastille hors connexion, synchro au retour du réseau).
- 2026-12-19 : **rechargement de la page sans redemander le mot de passe** (même onglet, dans le délai de verrouillage).
- 2026-12-19 : **noms au survol de la souris** (point 4).
- 2026-12-19 : **version ordinateur** (étape 1-2 de la liste d'améliorations) : barre latérale fine, clients liste + fiche, séance sur deux colonnes.
- 2026-12-19 : réflexo émotionnelle : **loupe** et **sélection zone ↔ organe / élément**.
- 2026-12-19 : **massage bien-être** (étape 2) : protocoles (exemples + perso, synchronisés : `db.protocols`, fusion et suivi des changements comme clients / séances), huiles et précautions, séance massage avec silhouette face / dos.
- 2026-12-19 : **réflexo émotionnelle** (page + séance) et **choix du type de soin** au début d'une séance (étape 1 du chantier validé sur maquettes ; étape 2 = massage bien-être : protocoles, silhouette face/dos, huiles, pression).
- 2026-12-19 : **zones réflexes calées sur la méthode Ingham** (maquette avant / après validée) ; **onglet Pratiques** (option B) regroupant réflexo plantaire, réflexo émotionnelle (à venir), MTC, massage bien-être (à venir). Demandé ensuite : réflexo émotionnelle inspirée de la MTC (zones liées aux émotions, réf. Jenny Talkington, *Emotional Reflexology – A Practical Guide*, 2ᵉ éd. 2021 ; ne pas reproduire son contenu) et massage bien-être (protocoles, silhouette du corps, huiles) : maquettes d'abord.
- 2026-12-19 : **protection contre les fausses manips** (demande de l'utilisateur) : « Annuler » sur un nouveau client ou une séance, et toute sortie (lien retour, onglet) d'une fiche ou d'une séance modifiée sans enregistrer, demandent confirmation dans une feuille en bas de l'écran (`js/components/confirm.js` : `askConfirm`, `setLeaveGuard` ; vérifié dans `app.js` à chaque changement d'adresse). Rien de saisi = pas de question. Les contre-indications de la fiche s'enregistrent maintenant avec le bouton « Enregistrer » (avant : tout de suite).
- 2026-12-19 : **couleurs pastel**, 5 thèmes au choix (Sauge par défaut) ; boutons Appeler / Écrire sur la fiche client ; verrouillage auto **1 h par défaut**, choix 5 min retiré.
- 2026-12-19 : **Réglages devient un onglet** (5ᵉ, roue dentée retirée) ; onglet **Carte renommé « Réflexo »** (titre « Réflexologie ») ; Face ID se lance tout seul à l'ouverture ; message clair quand Bitwarden garde la clé (pas de PRF).

## Prochaines étapes possibles

- Vues de côté (intérieur / extérieur) pour KI3, KI6, SP6, BL60 — plus long, maquette d'abord.
- Cartes des mains et des oreilles — maquette d'abord.
- Zones réflexes du dessus du pied (écartées pour l'instant).
- Question ouverte : usage personnel ou produit pour d'autres praticiens ? (conditionne comptes, hébergement, LPD).
