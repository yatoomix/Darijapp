/* Nouveau vocabulaire — décembre 2026.
   But : que la séance de 20 questions ait toujours des mots neufs à proposer
   une fois les révisions faites, plutôt que de rabâcher des cartes fraîches.

   Arabe algérien courant (registre algérois quand les usages divergent).
   verified = false : à relire par un locuteur, comme le contenu initial.

   Usage : node db/content/vocabulaire-2026-12.mjs > /tmp/vocab.sql
   Dédoublonné le 18/12/2026 contre les 259 mots en base (orthographes
   voisines comprises) ; la base ignore de toute façon un français identique. */

// [catégorie, niveau, français, arabizi, arabe, note]
export const WORDS = [
  // ---------- Maison ----------
  ['Maison', 2, 'lumière, électricité', 'dow', 'ضو', 'd emphatique'],
  // ---------- Corps ----------
  // ---------- Couleurs ----------
  ['Couleurs', 1, 'couleur', 'lon', 'لون', ''],
  // ---------- Vêtements ----------
  ['Vêtements', 2, 'vêtements, affaires', '7wayej', 'حوايج', ''],
  ['Vêtements', 2, 'chaussures', 'sebbat', 'صباط', ''],
  // ---------- Ville ----------
  ['Ville', 2, 'rue, ruelle', 'zenqa', 'زنقة', ''],
  ['Ville', 2, 'quartier', '7ouma', 'حومة', ''],
  ['Ville', 2, 'ville', 'mdina', 'مدينة', ''],
  ['Ville', 2, 'bus, car', 'kar', 'كار', ''],
  ['Ville', 2, 'à droite', '3la limen', 'على ليمن', ''],
  ['Ville', 2, 'à gauche', '3la lisar', 'على ليسار', ''],
  ['Ville', 2, 'tout droit', 'nichan', 'نيشان', ''],
  ['Ville', 1, 'loin', 'b3id', 'بعيد', ''],
  ['Ville', 1, 'près', 'qrib', 'قريب', ''],
  ['Ville', 2, 'mosquée', 'jame3', 'جامع', ''],
  ['Ville', 3, 'boulangerie', 'koucha', 'كوشة', 'aussi « le four »'],
  // ---------- Temps et météo ----------
  // ---------- États et émotions ----------
  ['Émotions', 2, 'j\'ai sommeil', 'rani na3es', 'راني ناعس', ''],
  ['Émotions', 3, 'énervé, agacé', 'mqalleq', 'مقلق', 'très algérien'],
  // ---------- Santé ----------
  ['Santé', 2, 'médecin', 'tbib', 'طبيب', ''],
  ['Santé', 2, 'médicament', 'dwa', 'دوا', ''],
  ['Santé', 3, 'j\'ai mal ici', 'yqarasni hna', 'يقرصني هنا', 'littéralement « ça me pince ici »'],
  ['Santé', 3, 'je suis enrhumé', 'rani mzakkem', 'راني مزكم', ''],
  ['Santé', 3, 'prompt rétablissement', 'lbas 3lik', 'لاباس عليك', 'à un malade'],
  ['Santé', 4, 'blessure', 'jor7', 'جرح', ''],
  // ---------- Métiers ----------
  ['Métiers', 2, 'professeur', 'ostad', 'أستاذ', ''],
  ['Métiers', 2, 'élève', 'tilmid', 'تلميذ', ''],
  ['Métiers', 3, 'chauffeur', 'chifour', 'شيفور', ''],
  ['Métiers', 3, 'policier', 'chorti', 'شرطي', ''],
  ['Métiers', 3, 'boulanger', 'khebbaz', 'خباز', ''],
  ['Métiers', 3, 'boucher', 'gessab', 'قصاب', 'q prononcé g'],
  ['Métiers', 3, 'épicier', '7anouti', 'حانوتي', 'de 7anout, la boutique'],
  ['Métiers', 3, 'j\'étudie', 'rani nagra', 'راني نقرا', 'aussi « je lis »'],
  ['Métiers', 4, 'je cherche du travail', 'rani nlawwej 3la khedma', 'راني نلوج على خدمة', ''],
  // ---------- Mots de liaison ----------
  ['Mots de liaison', 2, 'parce que', 'khater', 'خاطر', ''],
  ['Mots de liaison', 2, 'c\'est-à-dire, enfin', 'ya3ni', 'يعني', 'le tic de langage le plus courant'],
  ['Mots de liaison', 2, 'quand, lorsque', 'ki', 'كي', 'ki jit = quand je suis venu'],
  ['Mots de liaison', 2, 'ou bien', 'wella', 'ولا', ''],
  ['Mots de liaison', 2, 'comme', 'kima', 'كيما', ''],
  ['Mots de liaison', 3, 'si (condition)', 'ila', 'إلا', 'ila jit = si tu viens'],
  ['Mots de liaison', 3, 'même, jusqu\'à', '7atta', 'حتى', ''],
  // ---------- Nature ----------
  ['Météo', 2, 'plage', 'plaj', 'بلاج', ''],
  ['Météo', 3, 'forêt', 'ghaba', 'غابة', ''],
  ['Météo', 3, 'rivière, oued', 'wad', 'واد', ''],
  ['Météo', 3, 'désert', 'sahra', 'صحرا', ''],
  ['Météo', 3, 'pierre', '7ajra', 'حجرة', ''],
  ['Météo', 3, 'sable', 'rmel', 'رمل', ''],
  ['Météo', 3, 'étoile', 'nejma', 'نجمة', ''],
  // ---------- Fêtes et traditions ----------
  ['Fêtes', 2, 'mariage, fête de mariage', '3ers', 'عرس', ''],
  ['Fêtes', 2, 'l\'Aïd', 'l3id', 'العيد', ''],
  ['Fêtes', 2, 'bonne fête (Aïd)', 'sa77a 3idkoum', 'صحة عيدكم', ''],
  ['Fêtes', 2, 'Ramadan', 'ramdan', 'رمضان', ''],
  ['Fêtes', 3, 'repas de rupture du jeûne', 'ftour', 'فطور', ''],
  ['Fêtes', 3, 'je jeûne', 'rani sayem', 'راني صايم', 'féminin : sayma'],
  ['Fêtes', 2, 'que Dieu le préserve (admiration)', 'machallah', 'ما شاء الله', 'pour complimenter sans porter malheur'],
  ['Fêtes', 3, 'que Dieu te bénisse (merci)', 'barak allahou fik', 'بارك الله فيك', ''],
  ['Fêtes', 3, 'à tes souhaits', 'ya r7amek allah', 'يرحمك الله', 'après un éternuement'],
  ['Fêtes', 4, 'mes condoléances', 'lbaraka f rasek', 'البركة في راسك', ''],
  ['Fêtes', 3, 'anniversaire', '3id milad', 'عيد ميلاد', ''],
  ['Fêtes', 2, 'cadeau', 'hdiya', 'هدية', ''],
  ['Fêtes', 2, 'gâteau', 'gato', 'ڨاطو', ''],
  // ---------- Adjectifs ----------
  ['Adjectifs', 2, 'propre', 'nqi', 'نقي', ''],
  ['Adjectifs', 3, 'sale', 'mwessekh', 'موسخ', ''],
  ['Adjectifs', 3, 'plein', '3amer', 'عامر', ''],
  ['Adjectifs', 3, 'vide', 'khawi', 'خاوي', ''],
  ['Adjectifs', 2, 'long', 'twil', 'طويل', ''],
  ['Adjectifs', 2, 'court', 'qsir', 'قصير', ''],
  ['Adjectifs', 3, 'lourd', 'tqil', 'ثقيل', ''],
  ['Adjectifs', 3, 'léger', 'khfif', 'خفيف', ''],
  ['Adjectifs', 3, 'fort', 'qwi', 'قوي', ''],
  ['Adjectifs', 3, 'pauvre', 'zawali', 'زوالي', 'très algérien'],
  ['Adjectifs', 3, 'riche', 'ghni', 'غني', ''],
  ['Adjectifs', 3, 'doué, débrouillard', 'chater', 'شاطر', ''],
  ['Adjectifs', 4, 'fou', 'mehboul', 'مهبول', ''],
  // ---------- Maison ----------
  ['Maison', 3, 'frigo', 'tellaja', 'ثلاجة', ''],
  ['Maison', 3, 'couverture', 'bettaniya', 'بطانية', ''],
  ['Maison', 3, 'oreiller', 'mkhedda', 'مخدة', ''],
  ['Maison', 2, 'savon', 'saboun', 'صابون', ''],
  ['Maison', 3, 'jardin', 'jnan', 'جنان', ''],
  ['Maison', 4, 'armoire', 'mariyou', 'ماريو', 'de « armoire »'],
  // ---------- Vêtements ----------
  ['Vêtements', 3, 'chaussettes', 'tqacher', 'تقاشر', ''],
  ['Vêtements', 3, 'lunettes', 'nwader', 'نواظر', ''],
  ['Vêtements', 3, 'manteau', 'manto', 'مانطو', ''],
  // ---------- Achats ----------
  ['Achats', 1, 'pas cher', 'rkhis', 'رخيص', ''],
  ['Achats', 1, 'donne-moi…', 'a3tini…', 'عطيني', ''],
  // ---------- Animaux ----------
  // ---------- Nourriture ----------
  ['Nourriture', 1, 'œufs', 'bid', 'بيض', ''],
  ['Nourriture', 2, 'pommes de terre', 'batata', 'بطاطا', ''],
  ['Nourriture', 2, 'tomates', 'tomatich', 'طماطيش', ''],
  ['Nourriture', 2, 'oignon', 'bsel', 'بصل', ''],
  ['Nourriture', 3, 'orange', 'tchina', 'تشينة', ''],
  ['Nourriture', 1, 'couscous', 'kesksou', 'كسكسو', ''],
  // ---------- Travail et entourage ----------
  ['Quotidien', 2, 'travail', 'khedma', 'خدمة', ''],
  ['Quotidien', 2, 'école', 'lekol', 'ليكول', ''],
  ['Quotidien', 2, 'livre', 'ktab', 'كتاب', ''],
  // ---------- Expressions ----------
  ['Expressions', 1, 'rien', 'walou', 'والو', ''],
  ['Expressions', 1, 'tout, tous', 'ga3', 'ڨاع', 'ڨ = g'],
  ['Expressions', 2, 'qu\'est-ce qu\'il y a ?', 'wach kayen ?', 'واش كاين', '']
];

const q = s => `'${String(s).replace(/'/g, "''")}'`;
if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(`-- ${WORDS.length} mots — généré par db/content/vocabulaire-2026-12.mjs
insert into public.items (kind, category, level, fr, arabizi, ar, note, verified, is_seed) values
${WORDS.map(([c, l, fr, arz, ar, note]) => `  ('word', ${q(c)}, ${l}, ${q(fr)}, ${q(arz)}, ${q(ar)}, ${q(note)}, false, false)`).join(',\n')}
on conflict do nothing;`);
}
