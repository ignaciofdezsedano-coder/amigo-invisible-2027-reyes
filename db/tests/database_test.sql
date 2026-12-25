-- Database tests. Everything runs in a transaction that is rolled back,
-- so no test game survives and the real organiser code is left untouched.
-- Any failed check raises an error.
begin;

insert into public.settings (organiser_code_hash)
values (extensions.crypt('test-only-code', extensions.gen_salt('bf', 4)))
on conflict (id) do update set organiser_code_hash = excluded.organiser_code_hash;

do $$
declare
  v_admin text;
  v_names text[];
  v_token text;
  v_name  text;
  v_again text;
  v_json  jsonb;
  v_first timestamptz;
  v_game  uuid;
  v_n     int;
  v_case  record;
  v_seen  text[] := '{}';
begin
  -- 100 games of 3 to 15 players: no self-draws, no repeated or foreign recipients.
  for i in 1..100 loop
    v_n := 3 + (i - 1) % 13;
    select array_agg('Persona ' || k) into v_names from generate_series(1, v_n) k;
    v_admin := public.create_game('test-only-code', 'Test', v_names);
    select id into v_game from public.games where admin_token = v_admin;

    assert (select count(*) from public.players where game_id = v_game) = v_n, 'player count';
    assert not exists (select 1 from public.players
                        where game_id = v_game and (recipient_id is null or recipient_id = id)),
           'missing recipient or self-draw';
    assert (select count(distinct recipient_id) from public.players where game_id = v_game) = v_n,
           'repeated recipient';
    assert not exists (select 1 from public.players p join public.players r on r.id = p.recipient_id
                        where p.game_id = v_game and r.game_id <> v_game),
           'recipient from another game';
  end loop;

  -- With 3 players there are exactly two valid draws; both must occur.
  for i in 1..60 loop
    v_admin := public.create_game('test-only-code', 'Dist', array['A', 'B', 'C']);
    select string_agg(r.name, '' order by p.name) into v_name
      from public.players p
      join public.players r on r.id = p.recipient_id
      join public.games g on g.id = p.game_id
     where g.admin_token = v_admin;
    if not v_name = any(v_seen) then v_seen := v_seen || v_name; end if;
  end loop;
  assert cardinality(v_seen) = 2, 'expected both 3-player draws';

  -- Reading does not reveal; revealing is permanent.
  v_admin := public.create_game('test-only-code', '  Reyes  ', array[' Uno ', 'Dos', 'Tres']);
  v_token := public.admin_status(v_admin) -> 'players' -> 0 ->> 'token';

  v_json := public.get_player(v_token);
  assert v_json ->> 'title' = 'Reyes', 'title trimmed';
  assert v_json ->> 'recipient_name' is null, 'recipient leaked before reveal';
  assert v_json ->> 'revealed_at' is null, 'get_player marked as opened';
  assert (public.admin_status(v_admin) -> 'players' -> 0 ->> 'revealed_at') is null, 'opened';
  assert position('recipient' in public.admin_status(v_admin)::text) = 0, 'admin sees recipients';

  v_name := public.reveal(v_token);
  assert v_name is not null, 'reveal returned nothing';
  select revealed_at into v_first from public.players where token = v_token;
  update public.players set revealed_at = v_first - interval '1 day' where token = v_token;
  v_again := public.reveal(v_token);
  assert v_again = v_name, 'result changed';
  assert (select revealed_at from public.players where token = v_token)
         = v_first - interval '1 day', 'revealed_at overwritten';
  assert public.get_player(v_token) ->> 'recipient_name' = v_name, 'get_player differs';

  -- Unknown tokens.
  assert public.get_player('nope') is null, 'unknown player';
  assert public.reveal('nope') is null, 'unknown reveal';
  assert public.admin_status('nope') is null, 'unknown admin';

  -- Delete removes the game and its players.
  perform public.delete_game(v_admin);
  assert public.admin_status(v_admin) is null, 'game not deleted';
  assert public.get_player(v_token) is null, 'player not deleted';

  -- Rejected input.
  for v_case in
    select * from (values
      ('bad',            'T', array['A','B','C'],   'wrong_code'),
      (null,             'T', array['A','B','C'],   'wrong_code'),
      ('test-only-code', ' ', array['A','B','C'],   'invalid_title'),
      ('test-only-code', 'T', array['A','B'],       'too_few_names'),
      ('test-only-code', 'T', null::text[],         'too_few_names'),
      ('test-only-code', 'T', array['A','B',' '],   'invalid_name'),
      ('test-only-code', 'T', array['A','B',null],  'invalid_name'),
      ('test-only-code', 'T', array['Ana','B',' ana '], 'duplicate_names')
    ) as c(code, title, names, expected)
  loop
    select count(*) into v_n from public.games;
    begin
      perform public.create_game(v_case.code, v_case.title, v_case.names);
      raise exception 'accepted input that should fail with %', v_case.expected;
    exception when raise_exception then
      assert sqlerrm = v_case.expected, format('got %s, expected %s', sqlerrm, v_case.expected);
    end;
    assert (select count(*) from public.games) = v_n, 'rejected input left a game behind';
  end loop;

  -- The anonymous role can call the five functions but cannot touch the tables.
  set local role anonymous;
  v_admin := public.create_game('test-only-code', 'Anonymous', array['A','B','C']);
  v_token := public.admin_status(v_admin) -> 'players' -> 0 ->> 'token';
  perform public.get_player(v_token);
  perform public.reveal(v_token);
  perform public.delete_game(v_admin);

  foreach v_name in array array[
    'select * from public.games',
    'select * from public.players',
    'select * from public.settings',
    'delete from public.games'
  ] loop
    begin
      execute v_name;
      raise exception 'anonymous was allowed to run: %', v_name;
    exception when insufficient_privilege then
      null;
    end;
  end loop;
  reset role;
end;
$$;

rollback;

select 'database tests passed' as result;
