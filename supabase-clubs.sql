-- 금산약초고등학교 동아리 가입 수 집계
-- Supabase SQL Editor에서 한 번 실행해 주세요.

create table if not exists public.club_memberships (
  user_id uuid primary key references auth.users (id) on delete cascade,
  club_id text not null check (club_id in ('danggwi', 'hwanggi', 'jihwang', 'omija', 'gugija')),
  joined_at timestamptz not null default now()
);

alter table public.club_memberships enable row level security;

revoke all on table public.club_memberships from anon, authenticated;
grant select, insert on table public.club_memberships to authenticated;

drop policy if exists club_memberships_read_own on public.club_memberships;
create policy club_memberships_read_own
  on public.club_memberships
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists club_memberships_insert_own on public.club_memberships;
create policy club_memberships_insert_own
  on public.club_memberships
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create or replace function public.get_club_counts()
returns table (club_id text, member_count bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select clubs.club_id, count(members.user_id)::bigint as member_count
  from (values
    ('danggwi'::text),
    ('hwanggi'::text),
    ('jihwang'::text),
    ('omija'::text),
    ('gugija'::text)
  ) as clubs(club_id)
  left join public.club_memberships as members on members.club_id = clubs.club_id
  group by clubs.club_id
  order by clubs.club_id;
$$;

revoke all on function public.get_club_counts() from public;
grant execute on function public.get_club_counts() to anon, authenticated;
