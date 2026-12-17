# Reflexo — contexte du projet

Ce fichier garde le contexte et la mémoire du projet, pour reprendre le travail depuis une autre discussion.
**À mettre à jour à chaque changement notable** (section « Journal des décisions » et « Prochaines étapes »).

## Le projet

Site web (d'abord pensé comme web app iPhone) pour praticiens en **réflexologie, médecine chinoise (MTC) et approches assimilées**.
Contexte suisse romand : facturation Tarif 590, LPD (données de santé = données sensibles).

- HTML + CSS + modules JavaScript, **sans dépendance ni build**. Voir `README.md` (« Où modifier quoi »).
- Ouverture : serveur local (`python3 -m http.server`) ou GitHub Pages ; pas de double-clic (modules ES).
- Données en `localStorage` (clé `carnet-soins-v1`), clients **fictifs** de démonstration.
- Version publiée aussi comme artefact Claude : https://claude.ai/artifact/T6939UoSftRozz5L3fVBxp
- Langue de l'interface et des échanges : **français**.

## Préférences de travail de l'utilisateur

- **Changement visuel important** → montrer d'abord une ou plusieurs **maquettes**, attendre son choix.
- **Gros chantier** (comptes, serveur, refonte des données…) → **prévenir avant** et attendre l'accord.
- Petites retouches → faire directement et dire ce qui a changé.
- Pousser sur GitHub quand une version est jugée correcte, et tenir ce fichier à jour.

## Fonctionnalités en place

1. **Clients** : liste, recherche, fiche (coordonnées, motif, antécédents, traitements), contre-indications (alerte en séance). Pas de case de consentement (retirée à la demande de l'utilisateur). Export JSON (copie), réinitialisation de la démo.
2. **Séance** : carte plantaire cliquable (4 niveaux : aucune / légère / modérée / forte) ; les **pastilles des zones notées** changent aussi la sensibilité au toucher (même cycle, effacée après « forte ») ; points MTC travaillés (**carte des points** dessus + plante : toucher = cocher/décocher ; **recherche avec suggestions maison**, pas de `<datalist>` qui ne marche pas sur iPhone ni dans l'aperçu) ; points au repos **bleu ardoise** (`--point-repos`), travaillés/sélectionnés en **rose** ; ligne « Autres points travaillés (hors pied) » sous le dessin (ex. BL23, BL40), notes en 4 rubriques avec mots-modèles.
3. **Suivi** (fiche client) : bloc *Dernière séance* (zones sensibles + tendance Mieux / Stable / Plus sensible / Nouvelle vs séance d'avant, chiffres mieux / nouvelles / disparues) et tableau *Suivi zone par zone* (une case par séance, 8 dernières ; toucher une ligne → zone allumée sur le pied + parcours). Les barres de comptage et la comparaison A/B ont été retirées.
   - En séance : **rappel** en contour pointillé rose des zones sensibles de la séance précédente (si pas encore notées).
4. **Carte du pied** (onglet) : deux modes séparés (choix de l'utilisateur) :
   - *Zones réflexes* : deux plantes (gauche/droite) avec lignes repères, recherche, fiche de zone (système, nb de séances).
   - Toucher à nouveau la zone / le point sélectionné le **désélectionne** ; rien n'est sélectionné à l'ouverture.
   - Sur téléphone (≤ 600 px), toucher un pied ouvre la **loupe** (option C choisie) : pied agrandi, défilable, zones notées dedans ; idem en séance.
   - *Points MTC* : vue du dessus (mêmes orteils séparés que la plante, cheville avec malléoles, repères tendineux en pointillé) et plante, même taille. Position du nom de chaque point réglable (`etiquette` dans `points-pied.js`). Points : LR2, LR3, ST44, GB41, SP3, BL67 (dessus), KI1 (plante, indique la zone réflexe recouverte).
5. **Atlas des méridiens** : horloge circadienne (12 méridiens colorés par élément), ~40 points usuels avec localisation, recherche, précautions grossesse.
6. **Révision** : quiz réflexologie / MTC / mélangé (noms des zones masqués dans le quiz).

## Choix de design

- Interface **style C « clair et graphique »** (choisi le 2026-12-16) : fond blanc (noir en mode sombre), grands titres gras, blocs gris arrondis, **tuiles de couleur** (corail `#ff6b4a`, nuit `#1f2a44`, jaune `#ffd84d`, menthe `#7ad3b0`), police système (San Francisco sur iPhone), sélecteurs à segments façon iOS, **onglets en bas** sur téléphone (en haut à partir de 900 px), icônes SVG maison (`js/composants/icones.js`).
- **Accueil** : « Bonjour » + date (**pas de prénom**, choix de l'utilisateur), tuiles Nouvelle séance / Carte / Atlas / Révision, méridien de l'heure, clients récents. Pas d'agenda : on affiche la dernière séance.
- Zones du pied : style **« plein »** (zones pleines **bleu ardoise** `#d4dcea` / sombre `#34405a`, lignes `#aab6cc`, nom au toucher ; choisi le 2026-12-17 car le gris se confondait avec le fond). Autres styles disponibles via `CONFIG.styleCarte` : `'B'` trait fin avec noms, `'C'` couleurs par système.
- Sensibilité en **gamme de rose** (`#ED93B1`, `#D4537E`, `#72243E`).
- Notes de séance : les mots proposés se cochent/décochent (pastille jaune quand le mot est dans le texte).
- Convention des vues plantaires : pied gauche à gauche, gros orteils vers l'intérieur.
- **Pied réaliste** (2026-12-17) : semelle + 5 orteils séparés, ombre de voûte, zones aux contours libres (`chemin()`) calées sur 4 lignes repères (base des orteils 103, diaphragme 172, taille 258, talon 364). Lignes : colonne, uretère, nerf sciatique (`trace()`), avec une zone de toucher invisible plus large (`.trait-cible`, 18 unités). Pas de planche de référence fournie : tracés d'après les planches courantes (Ingham / Marquardt).
- Les tracés réflexes sont **schématiques** et varient selon les écoles : à valider par l'utilisateur.

## iPhone / responsive

- Testé à 375 et 390 px (Chrome en mode iPhone ; pas de moteur Safari disponible dans l'environnement de test).
- Pas de `light-dark()` (non reconnu avant iOS 17.5) : couleurs claires dans `:root`, sombres dans `@media (prefers-color-scheme: dark)` (`css/theme.css`).
- Marges de sécurité (encoche, barre d'accueil) : variables `--sur-haut/bas/gauche/droite`, `viewport-fit=cover`.
- Écran d'accueil : `manifest.json`, `assets/icone-180/192/512.png`, balises Apple dans `index.html` (fonctionne depuis GitHub Pages, pas depuis l'artefact).
- Onglets en bas (fixes, flou d'arrière-plan si disponible), marge pour la barre d'accueil.
- Loupe : `js/composants/loupe.js` (`activerLoupe`, `petitEcran`, `aideLoupe`).

## Organisation du code

```
index.html            squelette (en-tête, <main id="app">), charge js/app.js
css/theme.css         variables : couleurs (clair/sombre), polices, mesures
css/base.css          éléments et composants communs (boutons, champs, cartes, pastilles…)
css/vues.css          en-tête, dessins du pied, légendes, évolution, atlas, révision
js/app.js             ONGLETS (id, nom, icône, vue) et ECRANS (#client-ID, #seance-ID, #nouvelle), navigation par hash
js/config.js          CONFIG (style de carte, clé de stockage, langue), SENSIBILITE, POINT
js/textes/fr.js       objet T : tous les textes ; js/textes/index.js choisit la langue
js/donnees/
  zones-pied.js       SYSTEMES, LIGNES_REPERES, ZONES_PIED { G, D } : { id, nom, systeme, formes }
  contours-pied.js    SEMELLE, ORTEILS, CONTOUR_PLANTE (semelle + orteils), VOUTE, CONTOUR_DESSUS, REPERES_DESSUS, ONGLES
  meridiens.js        ELEMENTS, MERIDIENS (code, abreviation, nom, element, yinYang, heures, nbPoints, points), POINTS, pointParCode
  points-pied.js      POINTS_PIED : { code, vue: 'dessus'|'plante', x, y }
  cabinet.js          CONTRE_INDICATIONS, MODELES_NOTES
  demo.js             donneesDemo()
js/outils/            formes.js (rect/ellipse/cercle/trace/chemin → SVG, surface, centre, contient), dates.js, texte.js (esc, pluriel, identifiant),
                      stockage.js (store.db, store.brouillon, enregistrer, reinitialiser, client, seance, seancesDe), dom.js, hasard.js
js/composants/        pied.js (plante, deuxPieds, dessus, pointsSvg, legendeSensibilite, nomZone, zoneSous…), horloge.js, loupe.js, icones.js (icone(nom))
js/vues/              accueil, clients (ligneClient, nouveauClient, initiales), client (commencerSeance), seance, nouvelle-seance, carte, atlas, revision (scoreRevision) — chacune exporte afficherX()
assets/CREDITS.md     licences des images
```

Conventions :
- Repère des dessins du pied : 200 × 470, **pied droit, bord intérieur à gauche** ; le pied gauche est un miroir.
- Clé de zone dans les séances : `'G:foie'`, `'D:plexus'` → **ne jamais renommer un `id` de zone** (données existantes).
- Les textes de contre-indications servent de valeur enregistrée : les changer décoche chez les clients existants.
- Toute donnée saisie passe par `esc()` avant d'être insérée en HTML.
- Routes : `#accueil` (défaut), `#clients`, `#client-ID`, `#seance-ID`, `#nouvelle`, `#carte`, `#atlas`, `#quiz`.
- Tester : `python3 -m http.server` puis parcourir chaque onglet (un test Playwright a servi lors de la refonte).

## Publication

- GitHub : https://github.com/chrisbuildslab/reflexo (branche `main`).
- Artefact Claude (aperçu) : publié depuis les fichiers (index.html, css/, js/).

## Ressources visuelles (licences)

- Utilisables : **Servier Medical Art** (CC BY 4.0, usage commercial ok avec crédit) ; **Wellcome Collection** planche acu-moxa jambe et pied (domaine public) ; **BodyParts3D** (annoncé CC BY 4.0, anciens fichiers CC BY-SA : à vérifier).
- À éviter (non commercial) : planches de réflexologie Wellcome (Robert Paul), modèle d'acupuncture du Science Museum (Sketchfab).
- Aucune carte de réflexologie libre de bonne qualité trouvée → dessins vectoriels maison.

## Points d'attention

- Prototype : **pas de vraies données clients** tant qu'il n'y a pas de comptes et d'hébergement sécurisé (LPD, données sensibles).
- Contenu MTC indicatif, à relire avec les références de l'utilisateur.
- Facturation Tarif 590 : écartée pour l'instant.

## Journal des décisions

- 2026-12-10 : choix de faire un site web ; fonctionnalités retenues 1, 2, 3, 4, 5, 8 (carte, atlas, fiche, notes, évolution, révision).
- 2026-12-13 : premier prototype ; style du pied C puis **B** ; onglet Carte du pied ; essai superposition zones/points puis retour aux **modes séparés** ; vue du dessus **option C** ; création du repo ; **refonte du code en modules** (thème, textes, données, composants, vues séparés), sans changement visuel.
- 2026-12-16 : adaptation iPhone (compatibilité iOS anciens, encoche, icône d'écran d'accueil, onglets défilants) ; carte au doigt : **loupe** (option C). Nouvelle interface **style C** (tuiles, onglets en bas, accueil, zones grises pleines, mode sombre), pas de prénom, pas d'agenda.
- 2026-12-17 : **consentement retiré** de la fiche client (case, date, alerte). **Pieds réalistes** (orteils séparés, zones anatomiques, lignes repères ; nouvelles zones uretère et nerf sciatique). Carte : **désélection** au second toucher. Fiche : nouveau **suivi** (dernière séance + tableau zone par zone), rappel en séance. Dessus du pied redessiné comme la plante.

## Prochaines étapes possibles

- Vues de côté (intérieur / extérieur) pour KI3, KI6, SP6, BL60 — plus long, maquette d'abord.
- Cartes des mains et des oreilles — maquette d'abord.
- Zones réflexes du dessus du pied (écartées pour l'instant).
- Question ouverte : usage personnel ou produit pour d'autres praticiens ? (conditionne comptes, hébergement, LPD).
