-- Plans and records are written on the device first and synced later.
-- Rules every synced table follows:
--   * ids come from the device, so plans made before login keep their id
--   * updated_at is the device's edit time; the newest edit wins (row by row)
--   * synced_at is the server's write time; devices pull "changed since"
--   * deletes are deleted_at marks, so another device cannot bring a row back

create type public.game_status as enum ('scheduled', 'final', 'cancelled', 'suspended');

create domain public.team_id as text
  check (value in ('lg', 'kt', 'ssg', 'nc', 'doosan', 'kia', 'lotte', 'samsung', 'hanwha', 'kiwoom'));

create domain public.stadium_id as text
  check (value in ('jamsil', 'gocheok', 'munhak', 'suwon', 'daejeon', 'daegu', 'gwangju', 'changwon', 'sajik'));

-- Games: public, read-only. Only the server job writes. ------------------------

create table public.games (
  id uuid primary key default gen_random_uuid(),
  game_date date not null,
  starts_at timestamptz,
  stadium_id text not null,          -- not the domain: some games are played at secondary stadiums
  home_team public.team_id not null,
  away_team public.team_id not null,
  game_no smallint not null default 1 check (game_no in (1, 2)), -- 2 = second game of a doubleheader
  status public.game_status not null default 'scheduled',
  home_score smallint check (home_score >= 0),
  away_score smallint check (away_score >= 0),
  source text not null,              -- which provider this row came from
  source_game_id text,
  updated_at timestamptz not null default now(),
  check (home_team <> away_team),
  check (status <> 'final' or (home_score is not null and away_score is not null)),
  unique (game_date, home_team, away_team, game_no),
  unique (source, source_game_id)
);

-- User data -------------------------------------------------------------------

create table public.profiles (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  team public.team_id,
  updated_at timestamptz not null,
  synced_at timestamptz not null default now()
);

create table public.plans (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  stadium_id public.stadium_id not null,
  game_id uuid references public.games (id) on delete set null,
  visit_date date not null,
  team public.team_id,               -- team at the time, so old records keep their result
  arrives_at timestamptz,
  updated_at timestamptz not null,
  synced_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, user_id)               -- lets child rows prove they belong to the same user
);

create table public.plan_cells (
  plan_id uuid not null,
  user_id uuid not null default auth.uid(),
  position smallint not null check (position between 0 and 8),
  card_id text,                      -- null when the user typed the title
  title text check (char_length(title) between 1 and 60), -- null = empty cell
  memo text check (char_length(memo) <= 1000),
  checked_at timestamptz,
  updated_at timestamptz not null,
  synced_at timestamptz not null default now(),
  primary key (plan_id, position),
  foreign key (plan_id, user_id) references public.plans (id, user_id) on delete cascade
);

create table public.supplies (
  id uuid primary key,
  plan_id uuid not null,
  user_id uuid not null default auth.uid(),
  name text not null check (char_length(name) between 1 and 60),
  sort_order integer not null default 0,
  checked boolean not null default false,
  updated_at timestamptz not null,
  synced_at timestamptz not null default now(),
  deleted_at timestamptz,
  foreign key (plan_id, user_id) references public.plans (id, user_id) on delete cascade
);

-- One record per plan, for what only exists after the game.
create table public.records (
  plan_id uuid primary key,
  user_id uuid not null default auth.uid(),
  manual_home_score smallint check (manual_home_score >= 0), -- typed by the user; beats games.*_score
  manual_away_score smallint check (manual_away_score >= 0),
  updated_at timestamptz not null,
  synced_at timestamptz not null default now(),
  check ((manual_home_score is null) = (manual_away_score is null)),
  foreign key (plan_id, user_id) references public.plans (id, user_id) on delete cascade
);

create table public.photos (
  id uuid primary key,
  plan_id uuid not null,
  user_id uuid not null default auth.uid(),
  position smallint check (position between 0 and 8), -- null = the plan, not one cell
  storage_path text,                 -- null until the file is uploaded
  updated_at timestamptz not null,
  synced_at timestamptz not null default now(),
  deleted_at timestamptz,
  foreign key (plan_id, user_id) references public.plans (id, user_id) on delete cascade
);

-- Newest edit wins --------------------------------------------------------------

create function public.apply_sync_rules() returns trigger
language plpgsql set search_path = '' as $$
begin
  -- A device clock set in the future must not block every later edit.
  new.updated_at := least(new.updated_at, now());
  new.synced_at := clock_timestamp();
  if tg_op = 'UPDATE' and new.updated_at < old.updated_at then
    return null; -- stale edit: keep what the server has
  end if;
  return new;
end;
$$;

-- Access: signed-in users see and change only their own rows --------------------
-- No delete rights: rows are marked deleted, and closing the account cascades.

do $$
declare
  t text;
begin
  foreach t in array array['profiles', 'plans', 'plan_cells', 'supplies', 'records', 'photos'] loop
    execute format('create trigger sync_rules before insert or update on public.%I
                    for each row execute function public.apply_sync_rules()', t);
    execute format('create index on public.%I (user_id, synced_at)', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "own rows" on public.%I for all to authenticated
                    using ((select auth.uid()) = user_id)
                    with check ((select auth.uid()) = user_id)', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end;
$$;

create index on public.plans (game_id);
create index on public.supplies (plan_id);
create index on public.photos (plan_id);

alter table public.games enable row level security;
create policy "anyone can read" on public.games for select to anon, authenticated using (true);
revoke all on public.games from anon, authenticated;
grant select on public.games to anon, authenticated;
grant all on public.games to service_role;
