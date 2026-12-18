/* ============================================================
   DerjApp — l'alphabet arabe, tel qu'il sert à écrire la derja.

   Les lettres sont rangées par FAMILLES : même squelette, seuls les
   points changent (ب ت ث, ج ح خ…). C'est l'ordre d'enseignement
   classique, et c'est aussi là que se font les confusions — les QCM
   piochent donc leurs pièges dans la même famille (discrimination
   fine : on apprend mieux une distinction en confrontant les deux).

   son  : l'étiquette affichée, unique (sert de réponse dans les QCM)
   arz  : la ou les graphies arabizi correspondantes
   lie  : false si la lettre ne s'attache jamais à la suivante
   ============================================================ */
export const LETTERS = [
  // --- le squelette « ب » ---
  { ch:'ب', nom:'ba',   son:'b',  arz:'b',  fam:'b',  lie:true,  aide:'Comme en français.' },
  { ch:'ت', nom:'ta',   son:'t',  arz:'t',  fam:'b',  lie:true,  aide:'Comme en français. Deux points au-dessus.' },
  { ch:'ث', nom:'tha',  son:'th', arz:'th', fam:'b',  lie:true,  aide:'Le « th » anglais de think. En derja, souvent prononcé t.' },
  { ch:'ن', nom:'noun', son:'n',  arz:'n',  fam:'b',  lie:true,  aide:'Comme en français. Un point au-dessus, plus arrondie en fin de mot.' },
  { ch:'ي', nom:'ya',   son:'y / i', arz:'y, i', fam:'b', lie:true, aide:'« y » devant une voyelle, « i » long sinon. Deux points dessous.' },
  // --- le squelette « ج » ---
  { ch:'ج', nom:'jim',  son:'j',  arz:'j, dj', fam:'j', lie:true, aide:'« j » de jour, ou « dj ». Un point dessous.' },
  { ch:'ح', nom:'ha',   son:'7',  arz:'7, h', fam:'j',  lie:true,  aide:'Un « h » soufflé fort, gorge serrée. Aucun point.' },
  { ch:'خ', nom:'kha',  son:'kh', arz:'kh, 5', fam:'j', lie:true,  aide:'La jota espagnole. Un point au-dessus.' },
  // --- paires qui ne s'attachent pas à gauche ---
  { ch:'د', nom:'dal',  son:'d',  arz:'d',  fam:'d',  lie:false, aide:'Comme en français.' },
  { ch:'ذ', nom:'dhal', son:'dh', arz:'dh, d', fam:'d', lie:false, aide:'Le « th » anglais de this. En derja, souvent d.' },
  { ch:'ر', nom:'ra',   son:'r',  arz:'r',  fam:'r',  lie:false, aide:'R roulé, jamais le r français.' },
  { ch:'ز', nom:'zay',  son:'z',  arz:'z',  fam:'r',  lie:false, aide:'Comme en français.' },
  { ch:'و', nom:'waw',  son:'w / ou', arz:'w, ou, o', fam:'w', lie:false, aide:'« w » devant une voyelle, « ou » long sinon.' },
  { ch:'ا', nom:'alif', son:'a',  arz:'a',  fam:'a',  lie:false, aide:'Le « a » long. Ne s\'attache jamais à la lettre suivante.' },
  // --- dents ---
  { ch:'س', nom:'sin',  son:'s',  arz:'s',  fam:'s',  lie:true,  aide:'Comme en français.' },
  { ch:'ش', nom:'chin', son:'ch', arz:'ch, sh', fam:'s', lie:true, aide:'« ch » de chat. Trois points.' },
  // --- emphatiques ---
  { ch:'ص', nom:'sad',  son:'s emphatique', arz:'s', fam:'sad', lie:true, aide:'Un s « gros », langue plate et reculée.' },
  { ch:'ض', nom:'dad',  son:'d emphatique', arz:'d', fam:'sad', lie:true, aide:'Un d « gros ». Un point au-dessus du ص.' },
  { ch:'ط', nom:'ta',   son:'t emphatique', arz:'t, 6', fam:'ta', lie:true, aide:'Un t « gros ».' },
  { ch:'ظ', nom:'dha',  son:'dh emphatique', arz:'dh', fam:'ta', lie:true, aide:'Un dh « gros ». Un point au-dessus du ط.' },
  // --- gorge ---
  { ch:'ع', nom:'ayn',  son:'3',  arz:'3',  fam:'ayn', lie:true, aide:'Gorge serrée, comme pour soulever une charge, puis « a ».' },
  { ch:'غ', nom:'ghayn', son:'gh', arz:'gh', fam:'ayn', lie:true, aide:'Le r français de « Paris ». Un point au-dessus.' },
  // --- boucles ---
  { ch:'ف', nom:'fa',   son:'f',  arz:'f',  fam:'f',  lie:true,  aide:'Comme en français. Un point au-dessus.' },
  { ch:'ق', nom:'qaf',  son:'q',  arz:'q, 9, g', fam:'f', lie:true, aide:'Un k du fond de la gorge. Souvent « g » en algérois. Deux points.' },
  // --- les autres ---
  { ch:'ك', nom:'kaf',  son:'k',  arz:'k',  fam:'k',  lie:true,  aide:'Comme en français.' },
  { ch:'ل', nom:'lam',  son:'l',  arz:'l',  fam:'l',  lie:true,  aide:'Comme en français. لا = l + a, une ligature à part.' },
  { ch:'م', nom:'mim',  son:'m',  arz:'m',  fam:'m',  lie:true,  aide:'Comme en français.' },
  { ch:'ه', nom:'ha',   son:'h',  arz:'h',  fam:'h',  lie:true,  aide:'Un h léger, comme en anglais. Change beaucoup de forme selon la position.' },
  // --- propres au Maghreb ---
  { ch:'ڨ', nom:'gaf',  son:'g',  arz:'g',  fam:'f',  lie:true,  aide:'Lettre maghrébine : le « g » de gare (ڨاع, tout). Trois points.' },
  { ch:'ڤ', nom:'vé',   son:'v',  arz:'v',  fam:'f',  lie:true,  aide:'Pour les mots empruntés : ڤيلو (vélo). Trois points.' }
];

/* regroupements affichés dans la grille, dans l'ordre d'apprentissage */
export const GROUPS = [
  [['b'],                 'Même squelette, seuls les points changent'],
  [['j'],                 'Le crochet'],
  [['d', 'r', 'w', 'a'],  'Ne s\'attachent jamais à la lettre suivante'],
  [['s'],                 'Les dents'],
  [['sad', 'ta'],         'Les emphatiques'],
  [['ayn'],               'La gorge'],
  [['f'],                 'La boucle — ڨ et ڤ sont propres au Maghreb'],
  [['k', 'l', 'm', 'h'],  'Les autres']
];

/* Les quatre formes d'une lettre. Le navigateur fait la jonction lui-même :
   un « liant de largeur nulle » (ZWJ) de chaque côté suffit à obtenir la
   forme initiale, médiane ou finale, sans dessiner chaque glyphe. Une lettre
   qui ne s'attache pas à gauche n'a que deux formes réelles. */
const ZWJ = '\u200D';
export function forms(l) {
  return {
    isolee: l.ch,
    debut:  l.lie ? l.ch + ZWJ : l.ch,
    milieu: l.lie ? ZWJ + l.ch + ZWJ : ZWJ + l.ch,
    fin:    ZWJ + l.ch
  };
}
export const POSITIONS = [['isolee', 'isolée'], ['debut', 'en début'], ['milieu', 'au milieu'], ['fin', 'en fin']];

/* Trois pièges pour un QCM : d'abord la famille (les plus utiles),
   puis le reste au hasard. `key` dit ce qui est comparé (son ou ch). */
export function distractors(l, key, rnd = Math.random) {
  const fam = LETTERS.filter(x => x !== l && x.fam === l.fam && x[key] !== l[key]);
  const autres = LETTERS.filter(x => x !== l && x.fam !== l.fam && x[key] !== l[key]);
  const mix = a => a.map(x => [rnd(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
  const out = [...mix(fam).slice(0, 2)];
  for (const x of mix(autres)) { if (out.length >= 3) break; if (!out.some(o => o[key] === x[key])) out.push(x); }
  return out;
}
