/* Règles des rappels : on ne dérange que quand c'est utile. */
import { decide, localClock, streakAt } from '../supabase/functions/send-reminders/rules.js';

let pass = 0, fail = 0;
const t = (label, ok) => { console.log(`${ok ? '✓' : '✗'} ${label}`); ok ? pass++ : fail++; };

// 18 déc. 2026, 18:00 UTC = 19:00 à Paris
const now = new Date('2026-12-18T18:00:00Z');
const sub = { hour: 19, tz: 'Europe/Paris', last_sent_day: null };

console.log('--- heure locale ---');
t('19 h à Paris quand il est 18 h UTC', localClock(now, 'Europe/Paris').hour === 19);
t('Alger (UTC+1) : même heure que Paris en hiver', localClock(now, 'Africa/Algiers').hour === 19);
t('fuseau inconnu → Paris par défaut', localClock(now, 'Pas/Un_Fuseau').hour === 19);
t('changement de jour selon le fuseau', localClock(new Date('2026-12-18T23:30:00Z'), 'Europe/Paris').day === '2026-12-19');

console.log('\n--- quand envoyer ---');
t('à l\'heure choisie, rien fait → rappel', decide(sub, 20, {}, now) !== null);
t('une autre heure → rien', decide({ ...sub, hour: 8 }, 20, {}, now) === null);
t('déjà rappelé aujourd\'hui → rien', decide({ ...sub, last_sent_day: '2026-12-18' }, 20, {}, now) === null);
t('rappelé hier → rappel', decide({ ...sub, last_sent_day: '2026-12-17' }, 20, {}, now) !== null);
t('objectif atteint → rien', decide(sub, 20, { '2026-12-18': 20 }, now) === null);
t('objectif dépassé → rien', decide(sub, 20, { '2026-12-18': 35 }, now) === null);

console.log('\n--- contenu ---');
const partiel = decide(sub, 20, { '2026-12-18': 12 }, now);
t('pastille = réponses restantes (8)', partiel.payload.badge === 8);
t('message « plus que 8 »', /Plus que 8 réponses/.test(partiel.payload.body));
const serie = decide(sub, 20, { '2026-12-17': 20, '2026-12-16': 20 }, now);
t('série de 2 jours en jeu → la mentionner', /série de 2 jours/.test(serie.payload.title));
t('pastille pleine quand rien n\'est fait', serie.payload.badge === 20);
t('jour enregistré = jour local', serie.day === '2026-12-18');
t('un seul restant → singulier', /Plus que 1 réponse pour/.test(decide(sub, 20, { '2026-12-18': 19 }, now).payload.body));

console.log('\n--- série ---');
t('série comptée depuis hier si rien aujourd\'hui', streakAt({ '2026-12-17': 5, '2026-12-16': 3 }, '2026-12-18') === 2);
t('trou → série coupée', streakAt({ '2026-12-17': 5, '2026-12-15': 3 }, '2026-12-18') === 1);
t('passage de mois', streakAt({ '2026-12-01': 1, '2026-11-30': 1 }, '2026-12-01') === 2);

console.log(`\n${pass} réussis, ${fail} échoués`);
process.exit(fail ? 1 : 0);
