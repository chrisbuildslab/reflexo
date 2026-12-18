// Méridiens et sélection de points usuels (codes OMS, abréviations françaises).
// Contenu indicatif, à relire avec vos références.
//
// Méridien : code OMS, abreviation française, nom, element, yinYang,
//            heures [début, fin] sur l'horloge circadienne (null pour les merveilleux vaisseaux),
//            nbPoints (total du méridien), points (sélection).
// Point    : code, nom (pinyin), loc (localisation), precaution (facultatif).

// Éléments et leur couleur.
export const ELEMENTS = {
  'Bois':  '#4f8a5b',
  'Feu':   '#d9472b',
  'Terre': '#d9a13b',
  'Métal': '#8c93a3',
  'Eau':   '#2f5d8a',
};

const GROSSESSE = 'Déconseillé pendant la grossesse selon la tradition.';

export const MERIDIENS = [
  { code: 'LU', abreviation: 'P', nom: 'Poumon', element: 'Métal', yinYang: 'Yin', heures: [3, 5], nbPoints: 11, points: [
    { code: 'LU1', nom: 'Zhongfu', loc: 'Thorax, 1er espace intercostal, 6 cun latéral à la ligne médiane.' },
    { code: 'LU5', nom: 'Chize', loc: 'Pli du coude, côté radial du tendon du biceps.' },
    { code: 'LU7', nom: 'Lieque', loc: 'Bord radial de l’avant-bras, 1,5 cun au-dessus du pli du poignet.' },
    { code: 'LU9', nom: 'Taiyuan', loc: 'Pli du poignet, côté radial de l’artère radiale.' },
    { code: 'LU11', nom: 'Shaoshang', loc: 'Angle unguéal radial du pouce.' },
  ]},
  { code: 'LI', abreviation: 'GI', nom: 'Gros intestin', element: 'Métal', yinYang: 'Yang', heures: [5, 7], nbPoints: 20, points: [
    { code: 'LI4', nom: 'Hegu', loc: 'Dos de la main, entre 1er et 2e métacarpien, au milieu du 2e côté radial.', precaution: GROSSESSE },
    { code: 'LI11', nom: 'Quchi', loc: 'Extrémité latérale du pli du coude fléchi.' },
    { code: 'LI20', nom: 'Yingxiang', loc: 'Sillon nasogénien, à hauteur du milieu de l’aile du nez.' },
  ]},
  { code: 'ST', abreviation: 'E', nom: 'Estomac', element: 'Terre', yinYang: 'Yang', heures: [7, 9], nbPoints: 45, points: [
    { code: 'ST25', nom: 'Tianshu', loc: '2 cun latéral à l’ombilic.' },
    { code: 'ST36', nom: 'Zusanli', loc: '3 cun sous ST35, un travers de doigt latéral à la crête tibiale.' },
    { code: 'ST40', nom: 'Fenglong', loc: '8 cun au-dessus de la malléole externe, deux travers de doigt latéral à la crête tibiale.' },
    { code: 'ST44', nom: 'Neiting', loc: 'Commissure entre 2e et 3e orteil.' },
  ]},
  { code: 'SP', abreviation: 'Rt', nom: 'Rate-Pancréas', element: 'Terre', yinYang: 'Yin', heures: [9, 11], nbPoints: 21, points: [
    { code: 'SP3', nom: 'Taibai', loc: 'Bord médial du pied, en arrière de la 1re articulation métatarso-phalangienne.' },
    { code: 'SP6', nom: 'Sanyinjiao', loc: '3 cun au-dessus de la malléole interne, en arrière du bord médial du tibia.', precaution: GROSSESSE },
    { code: 'SP9', nom: 'Yinlingquan', loc: 'Dépression sous le condyle médial du tibia.' },
    { code: 'SP10', nom: 'Xuehai', loc: '2 cun au-dessus du bord supéro-médial de la rotule.' },
  ]},
  { code: 'HT', abreviation: 'C', nom: 'Cœur', element: 'Feu', yinYang: 'Yin', heures: [11, 13], nbPoints: 9, points: [
    { code: 'HT3', nom: 'Shaohai', loc: 'Extrémité médiale du pli du coude fléchi.' },
    { code: 'HT7', nom: 'Shenmen', loc: 'Pli du poignet, côté radial du tendon du fléchisseur ulnaire du carpe.' },
  ]},
  { code: 'SI', abreviation: 'IG', nom: 'Intestin grêle', element: 'Feu', yinYang: 'Yang', heures: [13, 15], nbPoints: 19, points: [
    { code: 'SI3', nom: 'Houxi', loc: 'Bord ulnaire de la main, en arrière de la 5e articulation métacarpo-phalangienne, poing fermé.' },
    { code: 'SI19', nom: 'Tinggong', loc: 'Devant le tragus, dans la dépression qui se forme bouche ouverte.' },
  ]},
  { code: 'BL', abreviation: 'V', nom: 'Vessie', element: 'Eau', yinYang: 'Yang', heures: [15, 17], nbPoints: 67, points: [
    { code: 'BL23', nom: 'Shenshu', loc: '1,5 cun latéral au processus épineux de L2.' },
    { code: 'BL40', nom: 'Weizhong', loc: 'Milieu du creux poplité.' },
    { code: 'BL60', nom: 'Kunlun', loc: 'Entre la malléole externe et le tendon d’Achille.', precaution: GROSSESSE },
    { code: 'BL67', nom: 'Zhiyin', loc: 'Angle unguéal externe du 5e orteil.', precaution: GROSSESSE },
  ]},
  { code: 'KI', abreviation: 'R', nom: 'Rein', element: 'Eau', yinYang: 'Yin', heures: [17, 19], nbPoints: 27, points: [
    { code: 'KI1', nom: 'Yongquan', loc: 'Plante du pied, dépression du tiers antérieur, orteils fléchis.' },
    { code: 'KI3', nom: 'Taixi', loc: 'Entre la malléole interne et le tendon d’Achille.' },
    { code: 'KI6', nom: 'Zhaohai', loc: '1 cun sous la pointe de la malléole interne.' },
  ]},
  { code: 'PC', abreviation: 'MC', nom: 'Péricarde (Maître du cœur)', element: 'Feu', yinYang: 'Yin', heures: [19, 21], nbPoints: 9, points: [
    { code: 'PC6', nom: 'Neiguan', loc: '2 cun au-dessus du pli du poignet, entre les tendons du long palmaire et du fléchisseur radial du carpe.' },
    { code: 'PC8', nom: 'Laogong', loc: 'Paume, entre 2e et 3e métacarpien, là où touche le majeur poing fermé.' },
  ]},
  { code: 'TE', abreviation: 'TR', nom: 'Triple réchauffeur', element: 'Feu', yinYang: 'Yang', heures: [21, 23], nbPoints: 23, points: [
    { code: 'TE5', nom: 'Waiguan', loc: '2 cun au-dessus du pli dorsal du poignet, entre radius et ulna.' },
    { code: 'TE17', nom: 'Yifeng', loc: 'Derrière le lobe de l’oreille, entre mastoïde et mandibule.' },
  ]},
  { code: 'GB', abreviation: 'VB', nom: 'Vésicule biliaire', element: 'Bois', yinYang: 'Yang', heures: [23, 1], nbPoints: 44, points: [
    { code: 'GB20', nom: 'Fengchi', loc: 'Sous l’occiput, entre le sterno-cléido-mastoïdien et le trapèze.' },
    { code: 'GB21', nom: 'Jianjing', loc: 'Sommet de l’épaule, à mi-chemin entre C7 et l’acromion.', precaution: GROSSESSE },
    { code: 'GB34', nom: 'Yanglingquan', loc: 'Dépression en avant et sous la tête de la fibula.' },
    { code: 'GB41', nom: 'Zulinqi', loc: 'Dos du pied, en avant de la jonction des 4e et 5e métatarsiens.' },
  ]},
  { code: 'LR', abreviation: 'F', nom: 'Foie', element: 'Bois', yinYang: 'Yin', heures: [1, 3], nbPoints: 14, points: [
    { code: 'LR2', nom: 'Xingjian', loc: 'Commissure entre 1er et 2e orteil.' },
    { code: 'LR3', nom: 'Taichong', loc: 'Dos du pied, dépression en avant de la jonction des 1er et 2e métatarsiens.' },
    { code: 'LR14', nom: 'Qimen', loc: '6e espace intercostal, 4 cun latéral à la ligne médiane.' },
  ]},
  { code: 'GV', abreviation: 'VG', nom: 'Vaisseau Gouverneur', element: '', yinYang: 'Merveilleux vaisseau', heures: null, nbPoints: 28, points: [
    { code: 'GV14', nom: 'Dazhui', loc: 'Sous le processus épineux de C7.' },
    { code: 'GV20', nom: 'Baihui', loc: 'Sommet du crâne, sur la ligne médiane, au niveau des apex des oreilles.' },
  ]},
  { code: 'CV', abreviation: 'VC', nom: 'Vaisseau Conception', element: '', yinYang: 'Merveilleux vaisseau', heures: null, nbPoints: 24, points: [
    { code: 'CV4', nom: 'Guanyuan', loc: '3 cun sous l’ombilic.' },
    { code: 'CV6', nom: 'Qihai', loc: '1,5 cun sous l’ombilic.' },
    { code: 'CV12', nom: 'Zhongwan', loc: '4 cun au-dessus de l’ombilic.' },
    { code: 'CV17', nom: 'Danzhong', loc: 'Milieu du sternum, au niveau du 4e espace intercostal.' },
  ]},
];

// Tous les points à plat, chacun relié à son méridien.
export const POINTS = MERIDIENS.flatMap(m => m.points.map(p => ({ ...p, meridien: m })));
export const pointParCode = code => POINTS.find(p => p.code === code);
