// Meridians and a selection of common points (WHO codes, French abbreviations).
// Indicative content, to be checked against your references.
//
// Meridian: WHO code, frAbbr (French abbreviation), name, element (key of ELEMENTS, '' for the extraordinary vessels),
//           polarity (displayed text), hours [start, end] on the circadian clock (null for the extraordinary vessels),
//           pointCount (total on the meridian), points (selection).
// Point:    code, name (pinyin), location, caution (optional).

// Elements: displayed name and colour.
export const ELEMENTS = {
  wood:  { name: 'Bois',  color: '#4f8a5b' },
  fire:  { name: 'Feu',   color: '#d9472b' },
  earth: { name: 'Terre', color: '#d9a13b' },
  metal: { name: 'Métal', color: '#8c93a3' },
  water: { name: 'Eau',   color: '#2f5d8a' },
};

const PREGNANCY_CAUTION = 'Déconseillé pendant la grossesse selon la tradition.';

export const MERIDIANS = [
  { code: 'LU', frAbbr: 'P', name: 'Poumon', element: 'metal', polarity: 'Yin', hours: [3, 5], pointCount: 11, points: [
    { code: 'LU1', name: 'Zhongfu', location: 'Thorax, 1er espace intercostal, 6 cun latéral à la ligne médiane.' },
    { code: 'LU5', name: 'Chize', location: 'Pli du coude, côté radial du tendon du biceps.' },
    { code: 'LU7', name: 'Lieque', location: 'Bord radial de l’avant-bras, 1,5 cun au-dessus du pli du poignet.' },
    { code: 'LU9', name: 'Taiyuan', location: 'Pli du poignet, côté radial de l’artère radiale.' },
    { code: 'LU11', name: 'Shaoshang', location: 'Angle unguéal radial du pouce.' },
  ]},
  { code: 'LI', frAbbr: 'GI', name: 'Gros intestin', element: 'metal', polarity: 'Yang', hours: [5, 7], pointCount: 20, points: [
    { code: 'LI4', name: 'Hegu', location: 'Dos de la main, entre 1er et 2e métacarpien, au milieu du 2e côté radial.', caution: PREGNANCY_CAUTION },
    { code: 'LI11', name: 'Quchi', location: 'Extrémité latérale du pli du coude fléchi.' },
    { code: 'LI20', name: 'Yingxiang', location: 'Sillon nasogénien, à hauteur du milieu de l’aile du nez.' },
  ]},
  { code: 'ST', frAbbr: 'E', name: 'Estomac', element: 'earth', polarity: 'Yang', hours: [7, 9], pointCount: 45, points: [
    { code: 'ST25', name: 'Tianshu', location: '2 cun latéral à l’ombilic.' },
    { code: 'ST36', name: 'Zusanli', location: '3 cun sous ST35, un travers de doigt latéral à la crête tibiale.' },
    { code: 'ST40', name: 'Fenglong', location: '8 cun au-dessus de la malléole externe, deux travers de doigt latéral à la crête tibiale.' },
    { code: 'ST44', name: 'Neiting', location: 'Commissure entre 2e et 3e orteil.' },
  ]},
  { code: 'SP', frAbbr: 'Rt', name: 'Rate-Pancréas', element: 'earth', polarity: 'Yin', hours: [9, 11], pointCount: 21, points: [
    { code: 'SP3', name: 'Taibai', location: 'Bord médial du pied, en arrière de la 1re articulation métatarso-phalangienne.' },
    { code: 'SP6', name: 'Sanyinjiao', location: '3 cun au-dessus de la malléole interne, en arrière du bord médial du tibia.', caution: PREGNANCY_CAUTION },
    { code: 'SP9', name: 'Yinlingquan', location: 'Dépression sous le condyle médial du tibia.' },
    { code: 'SP10', name: 'Xuehai', location: '2 cun au-dessus du bord supéro-médial de la rotule.' },
  ]},
  { code: 'HT', frAbbr: 'C', name: 'Cœur', element: 'fire', polarity: 'Yin', hours: [11, 13], pointCount: 9, points: [
    { code: 'HT3', name: 'Shaohai', location: 'Extrémité médiale du pli du coude fléchi.' },
    { code: 'HT7', name: 'Shenmen', location: 'Pli du poignet, côté radial du tendon du fléchisseur ulnaire du carpe.' },
  ]},
  { code: 'SI', frAbbr: 'IG', name: 'Intestin grêle', element: 'fire', polarity: 'Yang', hours: [13, 15], pointCount: 19, points: [
    { code: 'SI3', name: 'Houxi', location: 'Bord ulnaire de la main, en arrière de la 5e articulation métacarpo-phalangienne, poing fermé.' },
    { code: 'SI19', name: 'Tinggong', location: 'Devant le tragus, dans la dépression qui se forme bouche ouverte.' },
  ]},
  { code: 'BL', frAbbr: 'V', name: 'Vessie', element: 'water', polarity: 'Yang', hours: [15, 17], pointCount: 67, points: [
    { code: 'BL23', name: 'Shenshu', location: '1,5 cun latéral au processus épineux de L2.' },
    { code: 'BL40', name: 'Weizhong', location: 'Milieu du creux poplité.' },
    { code: 'BL60', name: 'Kunlun', location: 'Entre la malléole externe et le tendon d’Achille.', caution: PREGNANCY_CAUTION },
    { code: 'BL67', name: 'Zhiyin', location: 'Angle unguéal externe du 5e orteil.', caution: PREGNANCY_CAUTION },
  ]},
  { code: 'KI', frAbbr: 'R', name: 'Rein', element: 'water', polarity: 'Yin', hours: [17, 19], pointCount: 27, points: [
    { code: 'KI1', name: 'Yongquan', location: 'Plante du pied, dépression du tiers antérieur, orteils fléchis.' },
    { code: 'KI3', name: 'Taixi', location: 'Entre la malléole interne et le tendon d’Achille.' },
    { code: 'KI6', name: 'Zhaohai', location: '1 cun sous la pointe de la malléole interne.' },
  ]},
  { code: 'PC', frAbbr: 'MC', name: 'Péricarde (Maître du cœur)', element: 'fire', polarity: 'Yin', hours: [19, 21], pointCount: 9, points: [
    { code: 'PC6', name: 'Neiguan', location: '2 cun au-dessus du pli du poignet, entre les tendons du long palmaire et du fléchisseur radial du carpe.' },
    { code: 'PC8', name: 'Laogong', location: 'Paume, entre 2e et 3e métacarpien, là où touche le majeur poing fermé.' },
  ]},
  { code: 'TE', frAbbr: 'TR', name: 'Triple réchauffeur', element: 'fire', polarity: 'Yang', hours: [21, 23], pointCount: 23, points: [
    { code: 'TE5', name: 'Waiguan', location: '2 cun au-dessus du pli dorsal du poignet, entre radius et ulna.' },
    { code: 'TE17', name: 'Yifeng', location: 'Derrière le lobe de l’oreille, entre mastoïde et mandibule.' },
  ]},
  { code: 'GB', frAbbr: 'VB', name: 'Vésicule biliaire', element: 'wood', polarity: 'Yang', hours: [23, 1], pointCount: 44, points: [
    { code: 'GB20', name: 'Fengchi', location: 'Sous l’occiput, entre le sterno-cléido-mastoïdien et le trapèze.' },
    { code: 'GB21', name: 'Jianjing', location: 'Sommet de l’épaule, à mi-chemin entre C7 et l’acromion.', caution: PREGNANCY_CAUTION },
    { code: 'GB34', name: 'Yanglingquan', location: 'Dépression en avant et sous la tête de la fibula.' },
    { code: 'GB41', name: 'Zulinqi', location: 'Dos du pied, en avant de la jonction des 4e et 5e métatarsiens.' },
  ]},
  { code: 'LR', frAbbr: 'F', name: 'Foie', element: 'wood', polarity: 'Yin', hours: [1, 3], pointCount: 14, points: [
    { code: 'LR2', name: 'Xingjian', location: 'Commissure entre 1er et 2e orteil.' },
    { code: 'LR3', name: 'Taichong', location: 'Dos du pied, dépression en avant de la jonction des 1er et 2e métatarsiens.' },
    { code: 'LR14', name: 'Qimen', location: '6e espace intercostal, 4 cun latéral à la ligne médiane.' },
  ]},
  { code: 'GV', frAbbr: 'VG', name: 'Vaisseau Gouverneur', element: '', polarity: 'Merveilleux vaisseau', hours: null, pointCount: 28, points: [
    { code: 'GV14', name: 'Dazhui', location: 'Sous le processus épineux de C7.' },
    { code: 'GV20', name: 'Baihui', location: 'Sommet du crâne, sur la ligne médiane, au niveau des apex des oreilles.' },
  ]},
  { code: 'CV', frAbbr: 'VC', name: 'Vaisseau Conception', element: '', polarity: 'Merveilleux vaisseau', hours: null, pointCount: 24, points: [
    { code: 'CV4', name: 'Guanyuan', location: '3 cun sous l’ombilic.' },
    { code: 'CV6', name: 'Qihai', location: '1,5 cun sous l’ombilic.' },
    { code: 'CV12', name: 'Zhongwan', location: '4 cun au-dessus de l’ombilic.' },
    { code: 'CV17', name: 'Danzhong', location: 'Milieu du sternum, au niveau du 4e espace intercostal.' },
  ]},
];

// All points in a flat list, each linked to its meridian.
export const POINTS = MERIDIANS.flatMap(m => m.points.map(p => ({ ...p, meridian: m })));
export const pointByCode = code => POINTS.find(p => p.code === code);

// Displayed name of a meridian's element ('' for the extraordinary vessels).
export const elementName = m => ELEMENTS[m.element]?.name || '';
