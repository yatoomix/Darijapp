-- ============================================================
--  Planification des rappels — à appliquer en production seulement
--  (pg_cron et pg_net n'existent pas dans PGlite, d'où ce fichier séparé).
--
--  Avant : déployer la fonction send-reminders et définir ses secrets.
--  Le secret partagé est rangé dans Vault, jamais en clair dans cron.job :
--    select vault.create_secret('<CRON_SECRET>', 'derjapp_cron_secret');
-- ============================================================
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

-- toutes les heures pile ; la fonction ne notifie que les abonnés dont c'est l'heure locale
select cron.unschedule('derjapp-rappels') where exists (select from cron.job where jobname = 'derjapp-rappels');
select cron.schedule('derjapp-rappels', '0 * * * *', $$
  select net.http_post(
    url := 'https://ypsnpwcznhcvfljuibnn.supabase.co/functions/v1/send-reminders',
    headers := jsonb_build_object(
      'content-type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'derjapp_cron_secret')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000
  );
$$);
