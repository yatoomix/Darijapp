/* Simulation d'une année de séances quotidiennes, ancien algorithme contre
   nouveau (public/srs.js), face à un apprenant simulé.

   L'apprenant ne suit PAS le modèle FSRS — sinon le nouvel algorithme
   gagnerait par construction. Sa mémoire est exponentielle (Ebbinghaus),
   avec effet d'espacement et rechute partielle après un oubli, et chaque
   carte a sa propre difficulté cachée.

   On mesure, au moment où chaque carte est présentée, la probabilité réelle
   que l'apprenant s'en souvienne :
   - au-dessus de 97 % → révision inutile (« trop souvent »)
   - en dessous de 60 % → révision trop tardive (« trop loin »)
   L'idéal tourne autour de 85-90 %. */
import { review, select, isDue } from '../public/srs.js';

const DAY = 86400000;
const mulberry = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0;
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* ---------- ancien algorithme (v1.23 et avant), recopié tel quel ---------- */
const OLD = { S0:1, M:2.2, DMAX:0.6, SMIN:0.2, SMAX:180, FLOOR_DAYS:80, FLOOR_PRIO:0.45, NEW:0.35 };
function oldPriority(e, now){
  if (!e.seen) return OLD.NEW;
  const n = e.ok + e.ko, fail = n ? e.ko/n : 0;
  const S = Math.max(OLD.SMIN, Math.min(OLD.SMAX, OLD.S0 * Math.pow(OLD.M, Math.max(0, e.score-1)) * (1 - OLD.DMAX*fail)));
  const t = (now - e.last) / DAY;
  let p = 1 - 1/(1 + t/(9*S));
  if (t > OLD.FLOOR_DAYS) p = Math.max(p, OLD.FLOOR_PRIO);
  return p;
}
function oldSelect(list, getE, n, maxNew, now, rnd){
  const sc = list.map(x => ({ x, isNew: !getE(x).seen, p: oldPriority(getE(x), now) * (0.85 + rnd()*0.3) }))
                 .sort((a, b) => b.p - a.p);
  const out = []; let nw = 0;
  for (const s of sc){ if (out.length >= n) break;
    if (s.isNew){ if (nw >= maxNew) continue; nw++; } out.push(s.x); }
  for (const s of sc){ if (out.length >= n) break; if (!out.includes(s.x)) out.push(s.x); }
  return out;
}
function oldReview(e, ok, now){
  e.seen++; e.last = now;
  if (ok){ e.ok++; e.score = e.score < 0 ? 1 : e.score + 1; } else { e.ko++; e.score = -1; }
}

/* ---------- apprenant simulé ---------- */
function learner(rnd, nCards){
  return Array.from({ length: nCards }, (_, id) => {
    const h = rnd();                                    // difficulté cachée
    return { id, tau: 0, k: 2.5 - 1.8 * h, lapse: 0.25 + 0.3 * (1 - h), last: 0 };
  });
}
const recall = (c, now) => c.tau ? Math.exp(-((now - c.last) / DAY) / c.tau) : 0;
function expose(c, ok, p, now){
  // première rencontre : ~85-90 % de rappel le lendemain si réussie, ~60 % sinon
  if (!c.tau) c.tau = ok ? 4 + 6 * (c.k / 2.5) : 2;
  // effet d'espacement : ×2 à ×3,5 si on allait oublier (rappel ≈ 85 %), quasi rien si la carte était fraîche
  else if (ok) c.tau *= 1 + c.k * (1 - p) * 6;
  // oubli : rechute partielle — mais l'app montre la réponse, ce qui réapprend la carte
  else c.tau = Math.max(2, c.tau * c.lapse);
  c.last = now;
}

function run(algo, seed, N){
  const rnd = mulberry(seed);
  const PAR_JOUR = 20, NEUVES = 6, JOURS = 365;
  const brain = learner(rnd, N);
  const prog = brain.map(() => ({ ok:0, ko:0, score:0, seen:0, last:0 }));
  const ids = brain.map(c => c.id);
  let now = Date.UTC(2026, 0, 1, 18), trop = 0, tard = 0, total = 0, sum = 0;
  for (let d = 0; d < JOURS; d++){
    now += DAY;
    let pickd = algo === 'old'
      ? oldSelect(ids, i => prog[i], PAR_JOUR, NEUVES, now, rnd)
      : select(ids, i => prog[i], PAR_JOUR, NEUVES, now);
    // variante : la séance s'arrête quand il n'y a plus rien d'échu ni de neuf
    if (algo === 'flex') pickd = pickd.filter(i => !prog[i].seen || isDue(prog[i], now));
    for (const i of pickd){
      const c = brain[i], wasSeen = prog[i].seen > 0;
      const p = recall(c, now), ok = rnd() < p;
      if (wasSeen){ total++; sum += p; if (p > 0.97) trop++; if (p < 0.6) tard++; }
      expose(c, ok, p, now);
      algo === 'old' ? oldReview(prog[i], ok, now) : review(prog[i], ok, now);
      now += 20000;
    }
  }
  const vues = brain.filter((_, i) => prog[i].seen);
  return {
    vues: vues.length,
    revisions: total,
    rappelMoyen: sum / total,
    tropSouvent: trop / total,
    tropTard: tard / total,
    parJour: (total + vues.length) / JOURS,
    retenueFin: vues.reduce((s, c) => s + recall(c, now), 0) / N   // ce que l'apprenant sait au bout d'un an, sur tout le deck
  };
}

const moy = rs => Object.fromEntries(Object.keys(rs[0]).map(k => [k, rs.reduce((s, r) => s + r[k], 0) / rs.length]));
const seeds = [1, 2, 3, 4, 5];
const pc = x => (x * 100).toFixed(1).padStart(5) + ' %';
let pass = 0, fail = 0;
const t = (label, ok) => { console.log(`${ok ? '✓' : '✗'} ${label}`); ok ? pass++ : fail++; };

for (const N of [60, 300]) {
const A = moy(seeds.map(s => run('old', s, N)));
const B = moy(seeds.map(s => run('new', s, N)));
const F = moy(seeds.map(s => run('flex', s, N)));
console.log(`\n=== Une année, 20 questions par jour, deck de ${N} cartes (moyenne sur 5 tirages) ===\n`);
console.log('                                    ancien     nouveau   séance courte si tout est à jour');
console.log('cartes rencontrées              ', String(Math.round(A.vues)).padStart(8), String(Math.round(B.vues)).padStart(10), String(Math.round(F.vues)).padStart(10));
console.log('rappel moyen au moment de revoir', pc(A.rappelMoyen).padStart(8), pc(B.rappelMoyen).padStart(10), pc(F.rappelMoyen).padStart(10));
console.log('revues inutiles (rappel > 97 %) ', pc(A.tropSouvent).padStart(8), pc(B.tropSouvent).padStart(10), pc(F.tropSouvent).padStart(10));
console.log('revues tardives (rappel < 60 %) ', pc(A.tropTard).padStart(8), pc(B.tropTard).padStart(10), pc(F.tropTard).padStart(10));
console.log('deck réellement su au bout d\'un an', pc(A.retenueFin).padStart(6), pc(B.retenueFin).padStart(10), pc(F.retenueFin).padStart(10));
console.log('questions par jour en moyenne    ', A.parJour.toFixed(1).padStart(8), B.parJour.toFixed(1).padStart(10), F.parJour.toFixed(1).padStart(10));
console.log();
t(`${N} cartes : séance courte → presque plus de révisions inutiles`, F.tropSouvent < 0.1);
t(`${N} cartes : séance courte → rappel au moment de revoir entre 80 et 95 %`, F.rappelMoyen > 0.8 && F.rappelMoyen < 0.95);
t(`${N} cartes : moins de révisions trop tardives qu'avant`, B.tropTard < A.tropTard);
t(`${N} cartes : au moins autant du deck su au bout d'un an`, B.retenueFin >= A.retenueFin - 0.005);
t(`${N} cartes : séance courte → plus de 93 % du deck su (cohérent avec une cible de 90 % au moment de revoir)`, F.retenueFin > 0.93);
t(`${N} cartes : toutes rencontrées`, B.vues === N);
}

console.log(`\n${pass} réussis, ${fail} échoués`);
process.exit(fail ? 1 : 0);
