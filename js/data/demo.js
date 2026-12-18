// Fictional demo clients and sessions.

import { daysAgo } from '../utils/dates.js';
import { newId } from '../utils/text.js';
import { SCHEMA_VERSION } from '../utils/migrate.js';

export function demoData() {
  const claire = newId('c'), marc = newId('c');
  return {
    schema: SCHEMA_VERSION,
    clients: [
      { id: claire, name: 'Claire Dumont', birthDate: '1984-03-12', phone: '079 000 00 00', email: 'claire@exemple.ch',
        reason: 'Stress, sommeil léger, digestion lente', history: 'Appendicectomie (2002)', treatments: 'Aucun',
        contraindications: [] },
      { id: marc, name: 'Marc Favre', birthDate: '1961-09-30', phone: '078 000 00 00', email: '',
        reason: 'Lombalgies récurrentes', history: 'Hernie discale L4-L5 (2015)', treatments: 'Anticoagulant',
        contraindications: ['anticoagulant'] },
    ],
    sessions: [
      { id: newId('s'), clientId: claire, date: daysAgo(42), reason: 'Première séance',
        zones: { 'L:solar-plexus': 3, 'R:solar-plexus': 3, 'L:stomach': 2, 'R:stomach': 2, 'L:small-intestine': 2, 'R:small-intestine': 2, 'L:head': 1, 'R:liver': 2, 'L:neck': 2 },
        points: ['PC6', 'HT7'],
        notes: { before: 'Fatigue, stress au travail', observations: 'Pieds froids, tensions au plexus', reactions: 'Sensibilité vive au plexus solaire', advice: 'Bien s’hydrater' } },
      { id: newId('s'), clientId: claire, date: daysAgo(28), reason: 'Suivi',
        zones: { 'L:solar-plexus': 2, 'R:solar-plexus': 2, 'L:stomach': 2, 'R:stomach': 1, 'L:small-intestine': 1, 'R:small-intestine': 2, 'R:liver': 1, 'L:neck': 1 },
        points: ['PC6', 'ST36'],
        notes: { before: 'Sommeil un peu meilleur', observations: 'Pieds plus chauds', reactions: 'Détente profonde', advice: 'Marche douce' } },
      { id: newId('s'), clientId: claire, date: daysAgo(14), reason: 'Suivi',
        zones: { 'L:solar-plexus': 1, 'R:solar-plexus': 1, 'L:stomach': 1, 'R:small-intestine': 1, 'R:gallbladder': 2, 'L:neck': 1 },
        points: ['ST36', 'LR3'],
        notes: { before: 'Digestion plus régulière', observations: 'Sensibilité nouvelle à la vésicule biliaire', reactions: 'Bâillements', advice: 'Revoir dans 2 semaines' } },
      { id: newId('s'), clientId: marc, date: daysAgo(10), reason: 'Lombalgie',
        zones: { 'L:spine': 3, 'R:spine': 3, 'L:pelvis': 2, 'R:pelvis': 2, 'L:kidney': 1 },
        points: ['BL23', 'BL40'],
        notes: { before: 'Douleurs lombaires depuis 3 jours', observations: 'Callosités au talon', reactions: '', advice: 'Repos après la séance' } },
    ],
  };
}
