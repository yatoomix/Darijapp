/* ============================================================
   DerjApp — répétition espacée
   Module pur (aucun accès au DOM ni au stockage) : importé par app.js
   et vérifié tel quel par tests/scheduling-sim.mjs.

   Modèle : FSRS 4.5 (Ye et al., 2022-2024, l'algorithme d'Anki depuis 2023),
   lui-même issu du modèle DSR de SuperMemo. Chaque carte a deux variables :
     S, stabilité  — nombre de jours au bout duquel la probabilité de
                     se souvenir tombe à 90 %
     D, difficulté — de 1 (facile) à 10 (coriace), propre à la carte
   et une probabilité de rappel R qui décroît avec le temps (loi de puissance,
   plus fidèle aux données que l'exponentielle d'Ebbinghaus).

   Ce que la recherche impose, et où on le retrouve ici :
   - effet d'espacement (Cepeda et al., 2006) : une révision vaut d'autant
     plus qu'on était près d'oublier. Réviser une carte encore fraîche ne
     rallonge presque pas son intervalle → gain proportionnel à (1 − R).
   - difficulté désirable (Bjork, 1994) : idem, réussir quand c'est dur
     consolide davantage.
   - un oubli n'efface pas tout (« savings », Ebbinghaus 1885) : après une
     erreur, la stabilité baisse mais repart d'autant plus haut qu'elle
     était élevée, au lieu de revenir à zéro.
   - effet de test (Roediger & Karpicke, 2006) et réapprentissage immédiat :
     une carte ratée revient dans la même séance (géré dans app.js).
   - rétention cible de 90 % : le compromis charge / oubli retenu par
     FSRS et SuperMemo.
   ============================================================ */

/* paramètres FSRS 4.5 par défaut, ajustés sur des millions de révisions Anki */
const W = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031,
           1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
const DECAY = -0.5;
const FACTOR = 19 / 81;            // garantit R = 0.9 quand t = S

export const SRS = {
  RETENTION: 0.9,   // probabilité de rappel visée au moment de la révision
  MAX_IVL: 365,     // aucun intervalle au-delà d'un an
  MIN_S: 0.1,
  FUZZ: 0.05,       // ±5 % sur l'intervalle, pour que les cartes apprises ensemble ne reviennent pas en bloc
  /* Première rencontre réussie : FSRS suppose qu'Anki a déjà fait passer
     la carte par des étapes d'apprentissage. Ici, sans ces étapes, une
     première bonne réponse peut être un coup de chance : on part sur la
     valeur « difficile » (1,4 j) plutôt que « bien » (3,7 j). */
  FIRST_OK: W[1],
  FIRST_KO: W[0]
};

const DAY = 86400000;
const clampD = d => Math.min(10, Math.max(1, d));
const D0 = g => clampD(W[4] - (g - 3) * W[5]);   // difficulté initiale selon la note (1 raté, 3 réussi)

/* Cartes enregistrées avant ce modèle : on estime S et D à partir des
   compteurs existants, pour ne pas remettre toute la progression à zéro. */
function migrate(e) {
  const n = e.ok + e.ko, fail = n ? e.ko / n : 0;
  const S = e.score > 0 ? Math.min(SRS.MAX_IVL, 1.4 * Math.pow(2.2, e.score - 1) * (1 - 0.5 * fail)) : 0.5;
  return { s: Math.max(SRS.MIN_S, S), d: clampD(3 + 7 * fail) };
}

/* état mémoire d'une carte : { s, d } ou null si jamais vue */
export function memory(e) {
  if (!e || !e.seen) return null;
  if (e.s > 0 && e.d > 0) return { s: e.s, d: e.d };
  return migrate(e);
}

export const elapsedDays = (e, now) => e.last ? Math.max(0, (now - e.last) / DAY) : Infinity;

/* probabilité de se souvenir maintenant, entre 0 et 1 */
export function retrievability(e, now) {
  const m = memory(e);
  if (!m) return 0;
  const t = elapsedDays(e, now);
  return isFinite(t) ? Math.pow(1 + FACTOR * t / m.s, DECAY) : 0;
}

/* variation déterministe : la même carte affiche la même échéance d'un écran à l'autre */
const fuzz = e => 1 + SRS.FUZZ * (2 * (((e.last || 0) / 997 + (e.seen || 0) * 0.618) % 1) - 1);

/* intervalle visé, en jours, pour atteindre la rétention cible */
export function intervalDays(e) {
  const m = memory(e);
  if (!m) return 0;
  const ivl = m.s / FACTOR * (Math.pow(SRS.RETENTION, 1 / DECAY) - 1);   // = S quand la cible vaut 0.9
  return Math.min(SRS.MAX_IVL, Math.max(SRS.MIN_S, ivl * fuzz(e)));
}

export const isDue = (e, now) => !!e.seen && elapsedDays(e, now) >= intervalDays(e);

/* jours avant la prochaine révision, arrondis pour l'affichage */
export function dueInDays(e, now) {
  if (!e.seen) return 0;
  return Math.max(0, Math.round(intervalDays(e) - elapsedDays(e, now)));
}

/* Enregistre une réponse. Met à jour S et D, et les compteurs historiques
   (ok, ko, score…) dont dépendent les niveaux et l'affichage. */
export function review(e, correct, now) {
  const g = correct ? 3 : 1;
  const m = memory(e);
  let s, d;
  if (!m) {
    s = correct ? SRS.FIRST_OK : SRS.FIRST_KO;
    d = D0(g);
  } else {
    const R = retrievability(e, now);
    // difficulté : monte après une erreur, puis revient lentement vers la moyenne
    d = clampD(W[7] * D0(3) + (1 - W[7]) * (m.d - W[6] * (g - 3)));
    if (correct) {
      const gain = Math.exp(W[8]) * (11 - m.d) * Math.pow(m.s, -W[9]) * (Math.exp(W[10] * (1 - R)) - 1);
      s = m.s * (1 + gain);
    } else {
      s = Math.min(m.s, W[11] * Math.pow(m.d, -W[12]) * (Math.pow(m.s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - R)));
    }
  }
  e.s = Math.max(SRS.MIN_S, Math.min(SRS.MAX_IVL * 2, s));
  e.d = d;
  e.seen = (e.seen || 0) + 1;
  e.last = now;
  if (correct) { e.ok = (e.ok || 0) + 1; e.score = e.score < 0 ? 1 : (e.score || 0) + 1; }
  else         { e.ko = (e.ko || 0) + 1; e.score = -1; }
  return e;
}

/* ------------------------------------------------------------
   CHOIX DES CARTES
   Une carte n'est proposée que si elle en a besoin. Ordre de passage :
   1. cartes échues, la plus menacée d'oubli d'abord
   2. cartes neuves, dans l'ordre du programme (limitées seulement si des
      révisions attendent)
   3. pour compléter seulement : les cartes les plus proches de leur échéance.
      Réviser en avance coûte peu (le gain est faible, voir review()),
      mais on ne rabâche jamais une carte tout juste vue.
   ------------------------------------------------------------ */
export function select(list, getE, n, maxNew, now) {
  const due = [], fresh = [], early = [];
  for (const x of list) {
    const e = getE(x);
    if (!e.seen) fresh.push(x);
    else (isDue(e, now) ? due : early).push({ x, r: retrievability(e, now) });
  }
  due.sort((a, b) => a.r - b.r);
  early.sort((a, b) => a.r - b.r);
  const out = due.slice(0, n).map(o => o.x);
  /* La place restante va d'abord aux cartes neuves : apprendre un mot vaut
     mieux que revoir une carte encore fraîche. La limite de nouveautés ne
     s'applique que lorsque des révisions attendent, pour ne pas les noyer. */
  const room = due.length ? Math.min(n - out.length, maxNew ?? Infinity) : n - out.length;
  out.push(...fresh.slice(0, Math.max(0, room)));
  for (const o of early) { if (out.length >= n) break; out.push(o.x); }
  return out;
}

/* une seule carte, pour l'entraînement libre : un peu de hasard parmi
   les trois meilleures, pour ne pas enchaîner toujours dans le même ordre */
export function selectOne(list, getE, now, rnd = Math.random) {
  const top = select(list, getE, 3, 1, now);
  return top.length ? top[Math.floor(rnd() * top.length)] : null;
}
