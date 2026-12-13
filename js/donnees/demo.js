// Clients et séances fictifs de démonstration.

import { ilYa } from '../outils/dates.js';
import { identifiant } from '../outils/texte.js';

export function donneesDemo() {
  const claire = identifiant('c'), marc = identifiant('c');
  return {
    clients: [
      { id: claire, nom: 'Claire Dumont', naissance: '1984-03-12', tel: '079 000 00 00', email: 'claire@exemple.ch',
        motif: 'Stress, sommeil léger, digestion lente', antecedents: 'Appendicectomie (2002)', traitements: 'Aucun',
        ci: [], consent: true, consentDate: ilYa(42) },
      { id: marc, nom: 'Marc Favre', naissance: '1961-09-30', tel: '078 000 00 00', email: '',
        motif: 'Lombalgies récurrentes', antecedents: 'Hernie discale L4-L5 (2015)', traitements: 'Anticoagulant',
        ci: ['Traitement anticoagulant'], consent: true, consentDate: ilYa(10) },
    ],
    seances: [
      { id: identifiant('s'), clientId: claire, date: ilYa(42), motif: 'Première séance',
        zones: { 'G:plexus': 3, 'D:plexus': 3, 'G:estomac': 2, 'D:estomac': 2, 'G:grele': 2, 'D:grele': 2, 'G:tete': 1, 'D:foie': 2, 'G:cou': 2 },
        points: ['PC6', 'HT7'],
        notes: { avant: 'Fatigue, stress au travail', obs: 'Pieds froids, tensions au plexus', reactions: 'Sensibilité vive au plexus solaire', conseils: 'Bien s’hydrater' } },
      { id: identifiant('s'), clientId: claire, date: ilYa(28), motif: 'Suivi',
        zones: { 'G:plexus': 2, 'D:plexus': 2, 'G:estomac': 2, 'D:estomac': 1, 'G:grele': 1, 'D:grele': 2, 'D:foie': 1, 'G:cou': 1 },
        points: ['PC6', 'ST36'],
        notes: { avant: 'Sommeil un peu meilleur', obs: 'Pieds plus chauds', reactions: 'Détente profonde', conseils: 'Marche douce' } },
      { id: identifiant('s'), clientId: claire, date: ilYa(14), motif: 'Suivi',
        zones: { 'G:plexus': 1, 'D:plexus': 1, 'G:estomac': 1, 'D:grele': 1, 'D:vb': 2, 'G:cou': 1 },
        points: ['ST36', 'LR3'],
        notes: { avant: 'Digestion plus régulière', obs: 'Sensibilité nouvelle à la vésicule biliaire', reactions: 'Bâillements', conseils: 'Revoir dans 2 semaines' } },
      { id: identifiant('s'), clientId: marc, date: ilYa(10), motif: 'Lombalgie',
        zones: { 'G:colonne': 3, 'D:colonne': 3, 'G:bassin': 2, 'D:bassin': 2, 'G:rein': 1 },
        points: ['BL23', 'BL40'],
        notes: { avant: 'Douleurs lombaires depuis 3 jours', obs: 'Callosités au talon', reactions: '', conseils: 'Repos après la séance' } },
    ],
  };
}
