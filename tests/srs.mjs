/* Comportements attendus du modèle de mémoire (public/srs.js). */
import { review, intervalDays, retrievability, isDue, select, memory } from '../public/srs.js';

let pass = 0, fail = 0;
const t = (label, ok, detail = '') => { console.log(`${ok ? '✓' : '✗'} ${label}${ok ? '' : '  → ' + detail}`); ok ? pass++ : fail++; };
const DAY = 86400000, T0 = Date.UTC(2026, 0, 1);
const fresh = () => ({ ok:0, ko:0, score:0, seen:0, last:0 });

console.log('--- intervalles ---');
const a = review(fresh(), true, T0);
t('première bonne réponse → revoir sous 1 à 2 jours', intervalDays(a) >= 1 && intervalDays(a) <= 2, intervalDays(a));
const b = review(fresh(), false, T0);
t('première erreur → revoir dès le lendemain', intervalDays(b) < 1, intervalDays(b));
let c = fresh(), now = T0;
const ivls = [];
for (let i = 0; i < 6; i++) { review(c, true, now); ivls.push(intervalDays(c)); now += intervalDays(c) * DAY; }
t('intervalles croissants à chaque réussite à l\'échéance', ivls.every((v, i) => !i || v > ivls[i - 1] * 1.5), ivls.map(v => v.toFixed(1)).join(' → '));
t('au bout de 6 réussites, plus d\'un mois d\'écart', ivls[5] > 30, ivls[5].toFixed(1));
t('jamais plus d\'un an', intervalDays({ ...c, s: 5000 }) <= 365);

console.log('\n--- effet d\'espacement ---');
const base = review(review(fresh(), true, T0), true, T0 + 2 * DAY);
const tot = review({ ...base }, true, base.last + 0.1 * DAY);     // revue juste après
const juste = review({ ...base }, true, base.last + intervalDays(base) * DAY);
t('revoir une carte toute fraîche ne la gonfle presque pas', tot.s < base.s * 1.1, `${base.s.toFixed(2)} → ${tot.s.toFixed(2)}`);
t('la revoir à l\'échéance la consolide nettement', juste.s > base.s * 1.8, `${base.s.toFixed(2)} → ${juste.s.toFixed(2)}`);

console.log('\n--- oubli ---');
const sue = { ...c };
const ratee = review({ ...sue }, false, sue.last + intervalDays(sue) * DAY);
t('une erreur fait baisser la stabilité', ratee.s < sue.s);
t('…sans repartir de zéro si la carte était bien ancrée', ratee.s > 1, ratee.s.toFixed(2));
t('une erreur rend la carte plus difficile', ratee.d > sue.d);
t('compteur de réussites consécutives remis à -1 (niveaux, saisie)', ratee.score === -1);

console.log('\n--- anciennes progressions ---');
const vieille = { ok: 6, ko: 1, score: 4, seen: 7, last: T0 };
const m = memory(vieille);
t('une carte sans modèle reçoit une estimation', m && m.s > 1 && m.d >= 1 && m.d <= 10, JSON.stringify(m));
t('…et une révision la migre vers le modèle', review(vieille, true, T0 + 10 * DAY).s > 0 && vieille.d > 0);

console.log('\n--- choix des cartes ---');
const deck = Array.from({ length: 30 }, (_, i) => ({ id: i }));
const P = {};
for (let i = 0; i < 10; i++) P[i] = review(fresh(), true, T0);                   // vues le 1er janvier
for (let i = 10; i < 20; i++) P[i] = review(fresh(), true, T0 + 5 * DAY);       // vues le 6
const g = x => P[x.id] || fresh();
const day6 = T0 + 5 * DAY + 3600000;
const s = select(deck, g, 12, 3, day6);
t('les cartes échues passent en premier', s.slice(0, 10).every(x => x.id < 10), s.map(x => x.id).join(','));
t('les neuves sont limitées quand des révisions attendent', s.filter(x => x.id >= 20).length === 2, s.map(x => x.id).join(','));
const s2 = select(deck.slice(10), g, 12, 3, day6);
t('rien d\'échu → la place va aux neuves, au-delà de la limite', s2.filter(x => x.id >= 20).length === 10, s2.map(x => x.id).join(','));
t('une carte tout juste vue n\'est proposée qu\'en dernier recours', s2.slice(0, 10).every(x => x.id >= 20));

console.log(`\n${pass} réussis, ${fail} échoués`);
process.exit(fail ? 1 : 0);
