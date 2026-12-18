/* DerjApp — envoi des rappels quotidiens.
   Appelée toutes les heures par pg_cron (db/push-cron.sql). À chaque passage,
   elle ne notifie que les abonnés dont c'est l'heure locale choisie, qui n'ont
   pas encore atteint leur objectif du jour et n'ont pas déjà été rappelés.

   Secrets attendus (supabase secrets set) :
     VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT, CRON_SECRET
   SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont fournis par la plateforme. */
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';
import webpush from 'npm:web-push@3.6.7';
import { decide } from './rules.js';

const env = (k: string) => Deno.env.get(k) ?? '';

webpush.setVapidDetails(env('VAPID_SUBJECT'), env('VAPID_PUBLIC_KEY'), env('VAPID_PRIVATE_KEY'));
const db = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), {
  auth: { persistSession: false }
});

Deno.serve(async req => {
  // déployée sans vérification JWT : c'est ce secret partagé qui protège l'appel
  if (!env('CRON_SECRET') || req.headers.get('x-cron-secret') !== env('CRON_SECRET'))
    return new Response('interdit', { status: 401 });

  const now = new Date();
  const { data: subs, error } = await db.from('push_subscriptions')
    .select('id, user_id, endpoint, p256dh, auth, tz, hour, last_sent_day');
  if (error) return Response.json({ error: error.message }, { status: 500 });
  if (!subs?.length) return Response.json({ sent: 0 });

  const users = [...new Set(subs.map(s => s.user_id))];
  // l'activité du jour suffit pour l'objectif ; l'historique sert à compter la série
  const depuis = new Date(now.getTime() - 400 * 86400000).toISOString().slice(0, 10);
  const [{ data: profils }, { data: acts }] = await Promise.all([
    db.from('profiles').select('id, daily_goal').in('id', users),
    db.from('activity').select('user_id, day, answers').in('user_id', users).gte('day', depuis)
  ]);
  const goal = new Map((profils ?? []).map(p => [p.id, p.daily_goal ?? 20]));
  const days = new Map<string, Record<string, number>>();
  for (const a of acts ?? []) {
    if (!days.has(a.user_id)) days.set(a.user_id, {});
    if (a.answers > 0) days.get(a.user_id)![a.day] = a.answers;
  }

  let sent = 0, gone = 0, failed = 0;
  for (const s of subs) {
    const d = decide(s, goal.get(s.user_id) ?? 20, days.get(s.user_id) ?? {}, now);
    if (!d) continue;
    try {
      await webpush.sendNotification(
        { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
        JSON.stringify(d.payload), { TTL: 4 * 3600, urgency: 'normal' });
      await db.from('push_subscriptions').update({ last_sent_day: d.day }).eq('id', s.id);
      sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      // 404 / 410 : l'abonnement n'existe plus côté navigateur (app désinstallée, permission retirée)
      if (code === 404 || code === 410) { await db.from('push_subscriptions').delete().eq('id', s.id); gone++; }
      else failed++;
    }
  }
  return Response.json({ sent, gone, failed });
});
