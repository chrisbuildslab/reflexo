# Reflexo — contexte du projet

Ce fichier garde le contexte et la mémoire du projet, pour reprendre le travail depuis une autre discussion.
**À mettre à jour à chaque changement notable** (section « Journal des décisions » et « Prochaines étapes »).

## Le projet

Site web (d'abord pensé comme web app iPhone) pour praticiens en **réflexologie, médecine chinoise (MTC) et approches assimilées**.
Contexte suisse romand : facturation Tarif 590, LPD (données de santé = données sensibles).

- Fichier unique : `index.html` (HTML + CSS + JS, sans dépendance ni build).
- Données en `localStorage` (clé `carnet-soins-v1`), clients **fictifs** de démonstration.
- Version publiée aussi comme artefact Claude : https://claude.ai/artifact/T6939UoSftRozz5L3fVBxp
- Langue de l'interface et des échanges : **français**.

## Préférences de travail de l'utilisateur

- **Changement visuel important** → montrer d'abord une ou plusieurs **maquettes**, attendre son choix.
- **Gros chantier** (comptes, serveur, refonte des données…) → **prévenir avant** et attendre l'accord.
- Petites retouches → faire directement et dire ce qui a changé.
- Pousser sur GitHub quand une version est jugée correcte, et tenir ce fichier à jour.

## Fonctionnalités en place

1. **Clients** : liste, recherche, fiche (coordonnées, motif, antécédents, traitements), contre-indications (alerte en séance), consentement daté. Export JSON (copie), réinitialisation de la démo.
2. **Séance** : carte plantaire cliquable (4 niveaux : aucune / légère / modérée / forte), points MTC travaillés, notes en 4 rubriques avec mots-modèles.
3. **Évolution** : barres des zones sensibles par séance, comparaison A/B (cartes + listes améliorées / aggravées / nouvelles).
4. **Carte du pied** (onglet) : deux modes séparés (choix de l'utilisateur) :
   - *Zones réflexes* : deux plantes (gauche/droite), recherche, fiche de zone (système, nb de séances).
   - *Points MTC* : vue du dessus (cheville option C : malléoles dans le contour + repères tendineux en pointillé) et plante, même taille. Points : LR2, LR3, ST44, GB41, SP3, BL67 (dessus), KI1 (plante, indique la zone réflexe recouverte).
5. **Atlas des méridiens** : horloge circadienne (12 méridiens colorés par élément), ~40 points usuels avec localisation, recherche, précautions grossesse.
6. **Révision** : quiz réflexologie / MTC / mélangé (noms des zones masqués dans le quiz).

## Choix de design

- Style du pied : **B « trait fin »** (contour fin, zones en pointillé, noms des grandes zones). Le style C (couleurs par système) reste dans le code : `const STYLE='B'` → mettre `'C'` pour y revenir.
- Sensibilité en **gamme de rose** (`#ED93B1`, `#D4537E`, `#72243E`) pour ne pas se confondre avec les couleurs par système.
- Bandeau bleu nuit `#1f2a44`, accent vermillon `#d9472b`, polices Outfit + Inter.
- Convention des vues plantaires : pied gauche à gauche, gros orteils vers l'intérieur.
- Les tracés réflexes sont **schématiques** (d'après les planches courantes) et varient selon les écoles : à valider par l'utilisateur.

## Repères techniques

- Zones : objet `Z` (`common`, `D`, `G`), formes `['e'|'c'|'r'|'p', …]` en coordonnées 200×470, pied droit avec bord médial à gauche ; le pied gauche est un miroir. Clé de zone : `'G:foie'`, `'D:plexus'`.
- Systèmes des zones : `ZS` et `SYS`.
- Méridiens et points : tableau `M`, liste à plat `PTS`. Points du pied : `FP`.
- Contours : `OUT` (plante), `DOS` (dessus avec cheville), `TEND` (repères).
- Routage par hash : `#clients`, `#client-ID`, `#seance-ID`, `#carte`, `#atlas`, `#quiz`.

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
- 2026-12-13 : premier prototype ; style du pied C puis **B** ; onglet Carte du pied ; essai superposition zones/points puis retour aux **modes séparés** ; vue du dessus **option C** ; création du repo.

## Prochaines étapes possibles

- Vues de côté (intérieur / extérieur) pour KI3, KI6, SP6, BL60 — plus long, maquette d'abord.
- Cartes des mains et des oreilles — maquette d'abord.
- Zones réflexes du dessus du pied (écartées pour l'instant).
- Question ouverte : usage personnel ou produit pour d'autres praticiens ? (conditionne comptes, hébergement, LPD).
