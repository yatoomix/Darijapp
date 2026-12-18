/* Règles des rappels : qui reçoit quoi, et quand.
   Module pur, sans réseau ni base : la fonction Edge l'importe,
   et tests/reminders.mjs le vérifie sous Node. */

/* Heure et date locales de l'abonné. Le jour d'activité est enregistré
   par l'app dans le fuseau du téléphone : il faut raisonner dans le même. */
export function localClock(now, tz) {
  let zone = tz;
  try { new Intl.DateTimeFormat('en-CA', { timeZone: zone }); } catch { zone = 'Europe/Paris'; }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23'
    }).formatToParts(now).map(p => [p.type, p.value]));
  return { day: `${parts.year}-${parts.month}-${parts.day}`, hour: +parts.hour };
}

const veille = day => {
  const d = new Date(day + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
};

/* Série en cours, comptée comme dans l'app : un jour sans réponse
   aujourd'hui ne casse pas encore la série. */
export function streakAt(days, today) {
  let d = days[today] ? today : veille(today), n = 0;
  while (days[d]) { n++; d = veille(d); }
  return n;
}

/* Décide pour un abonnement. Renvoie null s'il ne faut rien envoyer.
   - sub    : { hour, tz, last_sent_day }
   - goal   : objectif quotidien de la personne
   - days   : { 'AAAA-MM-JJ': réponses } */
export function decide(sub, goal, days, now) {
  const { day, hour } = localClock(now, sub.tz);
  if (hour !== sub.hour) return null;           // pas encore l'heure choisie
  if (sub.last_sent_day === day) return null;   // déjà rappelé aujourd'hui
  const done = days[day] || 0;
  const rest = Math.max(0, goal - done);
  if (rest === 0) return null;                  // objectif déjà atteint : on ne dérange pas

  const serie = streakAt(days, day);
  let title, body;
  if (serie > 0 && done === 0) {
    title = `Ta série de ${serie} jour${serie > 1 ? 's' : ''} t'attend 🔥`;
    body = `${goal} réponses pour la prolonger aujourd'hui.`;
  } else if (done > 0) {
    title = 'Presque !';
    body = `Plus que ${rest} réponse${rest > 1 ? 's' : ''} pour atteindre ton objectif.`;
  } else {
    title = 'Séance du jour';
    body = `${goal} questions t'attendent — quelques minutes suffisent.`;
  }
  return { day, payload: { title, body, badge: rest, url: './#session' } };
}
