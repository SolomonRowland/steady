-- Steady: reminders. Paste into Supabase > SQL Editor > New query, then Run. Safe to run again.
-- The schedule at the bottom needs your private CRON_SECRET in place of PASTE-CRON-SECRET-HERE.
-- Never commit the real secret to this repo.

-- One row per device that asked for notifications.
create table if not exists public.steady_push (
  endpoint text primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);
alter table public.steady_push enable row level security;
drop policy if exists "own devices" on public.steady_push;
create policy "own devices" on public.steady_push for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke all on public.steady_push from anon;
grant select, insert, update, delete on public.steady_push to authenticated;

-- What has already been sent, so nothing goes out twice. Only the notify function touches it.
create table if not exists public.steady_sent (
  user_id uuid not null references auth.users (id) on delete cascade,
  key text not null,
  at timestamptz not null default now(),
  primary key (user_id, key)
);
alter table public.steady_sent enable row level security;
revoke all on public.steady_sent from anon, authenticated;

-- Run the notify function at the top of every hour.
create extension if not exists pg_cron;
create extension if not exists pg_net;

do $$ begin
  if exists (select 1 from vault.secrets where name = 'steady_cron_secret') then
    perform vault.update_secret((select id from vault.secrets where name = 'steady_cron_secret'), 'PASTE-CRON-SECRET-HERE');
  else
    perform vault.create_secret('PASTE-CRON-SECRET-HERE', 'steady_cron_secret');
  end if;
end $$;

select cron.unschedule(jobid) from cron.job where jobname = 'steady-notify';
select cron.schedule('steady-notify', '0 * * * *', $job$
  select net.http_post(
    url := 'https://mpjcrrurnwnbopmyyvlx.supabase.co/functions/v1/notify',
    headers := jsonb_build_object('Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'steady_cron_secret')),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000
  );
$job$);
