-- Steady: accounts and sync. Paste all of this into Supabase > SQL Editor > New query, then tap Run.
-- Safe to run again.

-- One row per person: their whole Steady state, the same thing the app keeps on the phone.
create table if not exists public.steady_state (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- Row level security: a signed-in person can read and write their own row and nobody else's.
alter table public.steady_state enable row level security;

drop policy if exists "own row: read" on public.steady_state;
drop policy if exists "own row: insert" on public.steady_state;
drop policy if exists "own row: update" on public.steady_state;
drop policy if exists "own row: delete" on public.steady_state;
create policy "own row: read" on public.steady_state for select to authenticated using (user_id = (select auth.uid()));
create policy "own row: insert" on public.steady_state for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own row: update" on public.steady_state for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own row: delete" on public.steady_state for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.steady_state from anon;
grant select, insert, update, delete on public.steady_state to authenticated;

-- Lets a signed-in person delete their own login. Their saved data goes with it.
create or replace function public.delete_account() returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;
