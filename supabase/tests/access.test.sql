-- Each block raises an error when a rule is broken.
insert into auth.users values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b');

create function pg_temp.rejects(statement text, expected text) returns void language plpgsql as $$
begin
  begin
    execute statement;
  exception when others then
    if sqlstate = expected then return; end if;
    raise exception 'expected % but got % (%) for: %', expected, sqlstate, sqlerrm, statement;
  end;
  raise exception 'should have been rejected: %', statement;
end $$;

set role service_role;
insert into public.games (id, game_date, stadium_id, home_team, away_team, source, source_game_id)
values ('00000000-0000-0000-0000-0000000000f1', '2027-04-01', 'daegu', 'samsung', 'lotte', 'test', '1');
select pg_temp.rejects($$update public.games set status = 'final'$$, '23514'); -- final needs a score

-- user A
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
insert into public.profiles (team, updated_at) values ('lotte', now());
insert into public.plans (id, stadium_id, game_id, visit_date, updated_at)
values ('00000000-0000-0000-0000-0000000000a1', 'daegu', '00000000-0000-0000-0000-0000000000f1', '2027-04-01', now() - interval '1 hour');
insert into public.plan_cells (plan_id, position, title, updated_at) values ('00000000-0000-0000-0000-0000000000a1', 0, 'new', now() - interval '10 minutes');
insert into public.supplies (id, plan_id, name, updated_at) values (gen_random_uuid(), '00000000-0000-0000-0000-0000000000a1', '티켓', now());
insert into public.records (plan_id, updated_at) values ('00000000-0000-0000-0000-0000000000a1', now());
insert into public.photos (id, plan_id, updated_at) values (gen_random_uuid(), '00000000-0000-0000-0000-0000000000a1', now());
select pg_temp.rejects($$delete from public.plans$$, '42501');                         -- no hard delete
select pg_temp.rejects($$update public.games set home_score = 1$$, '42501');           -- games are read-only

-- the older edit loses, the newer one wins, a future clock is pulled back to now
insert into public.plan_cells (plan_id, position, title, updated_at) values ('00000000-0000-0000-0000-0000000000a1', 0, 'old', now() - interval '20 minutes')
  on conflict (plan_id, position) do update set title = excluded.title, updated_at = excluded.updated_at;
do $$ begin assert (select title from public.plan_cells) = 'new', 'stale edit overwrote a newer one'; end $$;
update public.plan_cells set title = 'newest', updated_at = now() + interval '1 year';
do $$ begin
  assert (select title from public.plan_cells) = 'newest', 'newer edit was ignored';
  assert (select updated_at from public.plan_cells) <= now(), 'future device time was stored';
end $$;

-- user B sees nothing of A and cannot write into A's plan
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
do $$
declare t text; n int;
begin
  foreach t in array array['profiles', 'plans', 'plan_cells', 'supplies', 'records', 'photos'] loop
    execute format('select count(*) from public.%I', t) into n;
    assert n = 0, t || ' leaked to another user';
    execute format('update public.%I set updated_at = now()', t);
    get diagnostics n = row_count;
    assert n = 0, t || ' was changed by another user';
  end loop;
  assert (select count(*) from public.games) = 1, 'games should be readable';
end $$;
select pg_temp.rejects($$insert into public.plan_cells (plan_id, position, title, updated_at) values ('00000000-0000-0000-0000-0000000000a1', 1, 'x', now())$$, '23503');
select pg_temp.rejects($$insert into public.plans (id, user_id, stadium_id, visit_date, updated_at) values (gen_random_uuid(), '00000000-0000-0000-0000-00000000000a', 'daegu', '2027-04-01', now())$$, '42501');

-- guests read games only
set role anon;
set request.jwt.claim.sub = '';
do $$ begin assert (select count(*) from public.games) = 1, 'guests should read games'; end $$;
select pg_temp.rejects($$select * from public.plans$$, '42501');

-- closing the account removes everything
reset role;
delete from auth.users where id = '00000000-0000-0000-0000-00000000000a';
do $$
declare t text; n int;
begin
  foreach t in array array['profiles', 'plans', 'plan_cells', 'supplies', 'records', 'photos'] loop
    execute format('select count(*) from public.%I', t) into n;
    assert n = 0, t || ' survived account deletion';
  end loop;
  -- every table in public must have row level security on
  select count(*) into n from pg_class c where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity;
  assert n = 0, 'a table has no row level security';
end $$;
\echo access tests passed
