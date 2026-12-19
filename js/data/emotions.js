// Emotional reflexology: the five elements of Chinese medicine, their emotions and their reflex zones.
// Classic TCM correspondences (element → organs → emotion), written for this app; adapt them to your training.
//
// Element: key of ELEMENTS (js/data/meridians.js), soft colour for the foot map,
//          organs, emotion (imbalance), balance, zones (ids of js/data/foot-zones.js), points (TCM codes),
//          questions to open the conversation.
// EMOTIONS: what can be ticked in a session; element = '' when it belongs to none.
// Never change an emotion id afterwards: it is stored in the sessions.

export const EMOTION_ELEMENTS = [
  { id: 'wood', soft: '#8fc79a', organs: 'Foie et vésicule biliaire',
    emotion: 'Colère, frustration', balance: 'Élan, décision, créativité',
    zones: ['liver', 'gallbladder', 'eyes'], points: ['LR3', 'GB34'],
    questions: ['Qu’est-ce qui vous agace ou vous freine en ce moment ?', 'Avez-vous du mal à prendre des décisions ?'] },
  { id: 'fire', soft: '#ee9a8f', organs: 'Cœur et intestin grêle',
    emotion: 'Agitation, anxiété', balance: 'Joie, chaleur, lien aux autres',
    zones: ['heart', 'small-intestine'], points: ['HT7', 'PC6'],
    questions: ['Comment est votre sommeil ?', 'Avez-vous du mal à vous poser ?'] },
  { id: 'earth', soft: '#eccb7a', organs: 'Rate, estomac et pancréas',
    emotion: 'Inquiétude, rumination', balance: 'Stabilité, réflexion, soutien',
    zones: ['spleen', 'stomach', 'pancreas', 'duodenum'], points: ['ST36', 'SP6'],
    questions: ['Qu’est-ce qui vous tracasse ?', 'Prenez-vous le temps de manger ?'] },
  { id: 'metal', soft: '#c9cdd3', organs: 'Poumons et gros intestin',
    emotion: 'Tristesse, chagrin', balance: 'Lâcher-prise, respiration',
    zones: ['lungs', 'transverse-colon', 'ascending-colon', 'descending-colon', 'sigmoid-colon'], points: ['LU7', 'LI4'],
    questions: ['Avez-vous vécu une perte ou une séparation récente ?', 'Qu’est-ce qui est difficile à laisser partir ?'] },
  { id: 'water', soft: '#8fb3d9', organs: 'Reins et vessie',
    emotion: 'Peur, insécurité', balance: 'Volonté, confiance',
    zones: ['kidney', 'adrenal', 'bladder', 'ureter'], points: ['KI3'],
    questions: ['Qu’est-ce qui vous inquiète pour l’avenir ?', 'Vous sentez-vous épuisé·e ?'] },
];

export const EMOTIONS = [
  { id: 'anger', label: 'Colère', element: 'wood' },
  { id: 'frustration', label: 'Frustration', element: 'wood' },
  { id: 'agitation', label: 'Agitation', element: 'fire' },
  { id: 'anxiety', label: 'Anxiété', element: 'fire' },
  { id: 'worry', label: 'Inquiétude', element: 'earth' },
  { id: 'rumination', label: 'Rumination', element: 'earth' },
  { id: 'sadness', label: 'Tristesse', element: 'metal' },
  { id: 'grief', label: 'Chagrin', element: 'metal' },
  { id: 'fear', label: 'Peur', element: 'water' },
  { id: 'insecurity', label: 'Insécurité', element: 'water' },
  { id: 'stress', label: 'Stress', element: '' },
];

export const elementById = id => EMOTION_ELEMENTS.find(e => e.id === id);
export const emotionLabel = id => EMOTIONS.find(e => e.id === id)?.label || id;

// Elements touched by a list of emotion ids, in the order of EMOTION_ELEMENTS.
export const elementsOf = ids => EMOTION_ELEMENTS.filter(el => ids.some(id => EMOTIONS.find(e => e.id === id)?.element === el.id));

// Elements whose zones include this zone id.
export const elementsOfZone = zoneId => EMOTION_ELEMENTS.filter(el => el.zones.includes(zoneId));

// CSS that colours these elements' zones inside `scope` (one selector or a list; fill, or a dashed outline).
export function elementZonesCss(scope, elements, outline = false) {
  const scopes = [].concat(scope);
  return elements.map(el => el.zones.flatMap(z => scopes.map(sc => `${sc} [data-z$=":${z}"]:not(.line-target)`)).join(',') +
    (outline ? `{stroke:${el.soft}!important;stroke-width:3.5!important;stroke-dasharray:6 3}`
             : `{fill:${el.soft}!important;stroke:${el.soft}!important}`)).join('\n');
}
