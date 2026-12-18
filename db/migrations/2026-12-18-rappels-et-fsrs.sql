-- ============================================================
--  Migration du 18 décembre 2026 — à appliquer seule en production.
--  La prod a divergé de schema.sql (niveaux, contenu ajouté en direct) :
--  on n'y rejoue JAMAIS schema.sql en entier, seulement ce fichier.
--  Rejouable sans effet de bord.
-- ============================================================
-- ============================================================
--  RAPPELS (notifications push)
--  Un abonnement par appareil : chacun a son fuseau et son heure.
--  Les envois sont faits par la fonction Edge send-reminders,
--  avec la clé service_role ; le navigateur ne gère que ses lignes.
-- ============================================================
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  endpoint text not null unique check (endpoint like 'https://%'),
  p256dh text not null check (length(p256dh) > 0),
  auth text not null check (length(auth) > 0),
  tz text not null default 'Europe/Paris',
  hour int not null default 19 check (hour between 0 and 23),
  last_sent_day date,
  created_at timestamptz not null default now()
);

create index if not exists push_subscriptions_user_idx on public.push_subscriptions (user_id);

alter table public.push_subscriptions enable row level security;

drop policy if exists "mes abonnements seulement" on public.push_subscriptions;
create policy "mes abonnements seulement"
  on public.push_subscriptions for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- ============================================================
--  MODÈLE DE MÉMOIRE (FSRS, voir public/srs.js)
--  Nulles pour les lignes antérieures : l'app les estime alors
--  à partir de ok / ko / score, puis les renseigne à la révision suivante.
-- ============================================================
alter table public.progress
  add column if not exists stability real check (stability > 0),
  add column if not exists difficulty real check (difficulty between 1 and 10);
