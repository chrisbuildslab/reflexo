# Reflexo — Carnet de soins

Prototype de site pour praticiens en réflexologie et médecine chinoise : fiches clients, séances notées sur une carte plantaire, évolution, carte du pied (zones réflexes et points MTC), atlas des méridiens, révision.

## Ouvrir le site

Le code est découpé en modules JavaScript : un double-clic sur `index.html` ne suffit pas, il faut un petit serveur.

```sh
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

Ou en ligne via GitHub Pages (Réglages du dépôt → Pages → branche `main`, dossier racine).

## Où modifier quoi

| Je veux changer… | Fichier |
|---|---|
| Couleurs, polices, tailles | `css/theme.css` |
| Un texte de l'interface | `js/textes/fr.js` |
| Une zone réflexe (position, nom, système) | `js/donnees/zones-pied.js` (formes `chemin('M… Z')`, lignes `trace('M…')`) |
| Le dessin du pied | `js/donnees/contours-pied.js` |
| Un méridien ou un point MTC | `js/donnees/meridiens.js` |
| La position d'un point sur le pied | `js/donnees/points-pied.js` |
| Contre-indications, mots des notes | `js/donnees/cabinet.js` |
| Clients de démonstration | `js/donnees/demo.js` |
| Style de carte (trait fin / coloré), couleurs de sensibilité | `js/config.js` |
| Ajouter un onglet | `js/app.js` + une vue dans `js/vues/` + une icône dans `js/composants/icones.js` |
| Couleurs des tuiles | `css/theme.css` (`--corail`, `--nuit`, `--jaune`, `--menthe`) |

## Organisation

```
index.html          squelette de la page
css/                theme (variables) · base (composants) · vues (écrans et dessins)
js/app.js           en-tête, onglets, navigation
js/config.js        réglages
js/textes/          textes de l'interface (fr)
js/donnees/         contenus : zones, contours, méridiens, points, listes du cabinet, démo
js/outils/          dates, texte, formes SVG, stockage, raccourcis DOM, hasard
js/composants/      dessins réutilisables : pied, horloge
js/vues/            un fichier par écran
assets/             images futures et leurs licences (CREDITS.md)
```

Les données restent dans le navigateur (`localStorage`). Prototype : pas de vraies données clients.
