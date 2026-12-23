// Fictional demo clients and sessions.

import { daysAgo } from '../utils/dates.js';
import { newId } from '../utils/text.js';

export function demoData() {
  const claire = newId('c'), marc = newId('c'), jean = newId('c');
  const data = {
    clients: [
      { id: claire, name: 'Claire Dumont', birthDate: '1984-03-12', phone: '079 000 00 00', email: 'claire@exemple.ch',
        reason: 'Stress, sommeil léger, digestion lente', history: 'Appendicectomie (2002)', treatments: 'Aucun',
        contraindications: [] },
      { id: marc, name: 'Marc Favre', birthDate: '1961-09-30', phone: '078 000 00 00', email: '',
        reason: 'Lombalgies récurrentes', history: 'Hernie discale L4-L5 (2015)', treatments: 'Anticoagulant',
        contraindications: ['anticoagulant'] },
      { id: jean, name: 'Jean Rochat', birthDate: '1975-06-02', phone: '079 111 11 11', email: '',
        reason: 'Tensions cervicales', history: '', treatments: 'Aucun', contraindications: [] },
    ],
    sessions: [
      // Claire: a longer follow-up (sensitive zones going down), plus three emotional sessions and three massages.
      ...[[126, 3], [112, 3], [98, 2], [84, 2], [70, 2], [56, 1]].map(([d, n]) => ({ id: newId('s'), clientId: claire, date: daysAgo(d), reason: 'Suivi',
        zones: { 'L:solar-plexus': 3, 'R:solar-plexus': n, 'L:stomach': n, 'R:stomach': 2, 'L:small-intestine': 2, 'R:small-intestine': n, 'L:neck': 3, 'R:neck': n, 'R:liver': 2, 'L:head': 1 },
        points: ['PC6'], notes: { before: '', observations: '', reactions: '', advice: '' } })),
      { id: newId('s'), clientId: claire, types: ['reflexology', 'emotional'], date: daysAgo(42), reason: 'Fatigue',
        emotions: ['anger', 'frustration', 'anxiety', 'worry'], feelings: 'Beaucoup de pression au travail',
        zones: { 'L:solar-plexus': 2, 'R:liver': 2, 'L:neck': 2, 'L:stomach': 1 }, points: [], notes: { before: '', observations: '', reactions: '', advice: '' } },
      { id: newId('s'), clientId: claire, types: ['reflexology', 'emotional'], date: daysAgo(28), reason: 'Suivi',
        emotions: ['anger', 'worry', 'sadness'], feelings: 'Un peu mieux, mais triste',
        zones: { 'L:solar-plexus': 2, 'R:liver': 1, 'L:neck': 1 }, points: [], notes: { before: '', observations: '', reactions: '', advice: '' } },
      { id: newId('s'), clientId: claire, types: ['reflexology', 'emotional', 'tcm'], date: daysAgo(7), reason: 'Période chargée',
        emotions: ['anger', 'worry'], feelings: 'Tensions au travail, dort mal depuis deux semaines',
        zones: { 'R:liver': 2, 'R:gallbladder': 1, 'L:stomach': 1 }, points: ['LR3'],
        notes: { before: '', observations: '', reactions: 'Respiration plus ample', advice: 'Marche dans la nature\nCoucher plus tôt' } },
      { id: newId('s'), clientId: claire, types: ['reflexology', 'massage'], date: daysAgo(3), reason: 'Détente', protocol: 'p-back', pressure: 'soft',
        body: { 'B:trapezius-l': 2, 'B:trapezius-r': 2, 'B:nape': 2, 'B:upper-back': 1, 'B:lower-back': 1 }, oils: ['sweet-almond', 'lavender'],
        zones: { 'R:liver': 1, 'L:solar-plexus': 1 }, points: [], notes: { before: '', observations: '', reactions: '', advice: 'Bien s’hydrater' } },
      { id: newId('s'), clientId: claire, types: ['massage'], date: daysAgo(24), reason: 'Nuque raide', protocol: 'p-neck', pressure: 'medium',
        body: { 'B:trapezius-l': 2, 'B:trapezius-r': 2, 'B:nape': 2, 'B:lower-back': 2, 'B:upper-back': 1 }, oils: ['sweet-almond'],
        zones: {}, points: [], notes: { before: '', observations: '', reactions: '', advice: '' } },
      { id: newId('s'), clientId: claire, types: ['massage'], date: daysAgo(52), reason: 'Dos', protocol: 'p-back', pressure: 'medium',
        body: { 'B:trapezius-r': 2, 'B:lower-back': 2, 'B:upper-back': 2 }, oils: ['sweet-almond'],
        zones: {}, points: [], notes: { before: '', observations: '', reactions: '', advice: '' } },
      { id: newId('s'), clientId: claire, date: daysAgo(42), reason: 'Suivi',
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
      { id: newId('s'), clientId: jean, date: daysAgo(63), reason: 'Tensions cervicales',
        zones: { 'L:neck': 2, 'R:neck': 2, 'L:shoulder': 1 }, points: ['GB41'],
        notes: { before: 'Nuque raide', observations: 'Tensions à la base des orteils', reactions: 'Détente profonde', advice: 'Revoir dans 3 semaines' } },
    ],
  };
  // Demo sessions with worked points are reflexology + TCM.
  data.sessions.forEach(s => { if (!s.types) s.types = s.points.length ? ['reflexology', 'tcm'] : ['reflexology']; });
  return data;
}
