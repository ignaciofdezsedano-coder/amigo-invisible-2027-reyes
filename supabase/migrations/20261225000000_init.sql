-- Amigo invisible: schema, functions and permissions.

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

-- Nothing is executable or readable by the API roles unless granted below.
alter default privileges revoke execute on functions from public;
alter default privileges in schema public revoke execute on functions from anon, authenticated;

create table public.games (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  admin_token text unique not null,
  created_at  timestamptz not null default now()
);

create table public.players (
  id           uuid primary key default gen_random_uuid(),
  game_id      uuid not null references public.games on delete cascade,
  name         text not null,
  token        text unique not null,
  recipient_id uuid references public.players deferrable initially deferred,
  revealed_at  timestamptz,
  unique (game_id, recipient_id),
  check (recipient_id <> id)
);

create unique index players_game_name_key on public.players (game_id, lower(name));
create index players_recipient_id_idx on public.players (recipient_id);

-- At most one row. The organiser code is inserted by hand (see README).
create table public.settings (
  id                  boolean primary key default true check (id),
  organiser_code_hash text not null
);

alter table public.games    enable row level security;
alter table public.players  enable row level security;
alter table public.settings enable row level security;

revoke all on table public.games, public.players, public.settings from anon, authenticated;

create function public.create_game(p_code text, p_title text, p_names text[])
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hash     text;
  v_title    text := regexp_replace(coalesce(p_title, ''), '^\s+|\s+$', '', 'g');
  v_names    text[];
  v_count    int;
  v_game_id  uuid;
  v_admin    text := replace(gen_random_uuid()::text, '-', '');
  v_ids      uuid[];
  v_shuffled uuid[];
begin
  select s.organiser_code_hash into v_hash from public.settings s;
  if v_hash is null then
    raise exception 'code_not_set';
  end if;
  if p_code is null or extensions.crypt(p_code, v_hash) <> v_hash then
    raise exception 'wrong_code';
  end if;

  if v_title = '' or char_length(v_title) > 80 then
    raise exception 'invalid_title';
  end if;

  select array_agg(regexp_replace(normalize(coalesce(n, ''), nfc), '^\s+|\s+$', '', 'g') order by i)
    into v_names
    from unnest(p_names) with ordinality as t(n, i);
  v_count := coalesce(cardinality(v_names), 0);

  if v_count < 3 then
    raise exception 'too_few_names';
  end if;
  if v_count > 50 then
    raise exception 'too_many_names';
  end if;
  if exists (select 1 from unnest(v_names) as t(n) where n = '' or char_length(n) > 40) then
    raise exception 'invalid_name';
  end if;
  if (select count(distinct lower(n)) from unnest(v_names) as t(n)) <> v_count then
    raise exception 'duplicate_names';
  end if;

  insert into public.games (title, admin_token)
  values (v_title, v_admin)
  returning id into v_game_id;

  with inserted as (
    insert into public.players (game_id, name, token)
    select v_game_id, n, replace(gen_random_uuid()::text, '-', '')
      from unnest(v_names) as t(n)
    returning id
  )
  select array_agg(id) into v_ids from inserted;

  -- Uniform derangement: shuffle, and reject any shuffle with a self-draw.
  loop
    select array_agg(x order by gen_random_uuid()) into v_shuffled from unnest(v_ids) as t(x);
    exit when not exists (
      select 1 from unnest(v_ids, v_shuffled) as t(giver, recipient) where giver = recipient
    );
  end loop;

  update public.players p
     set recipient_id = t.recipient
    from unnest(v_ids, v_shuffled) as t(giver, recipient)
   where p.id = t.giver;

  return v_admin;
end;
$$;

-- Returns null for an unknown token. Never exposes recipients.
create function public.admin_status(p_admin_token text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'title', g.title,
    'players', (
      select jsonb_agg(
               jsonb_build_object('name', p.name, 'token', p.token, 'revealed_at', p.revealed_at)
               order by lower(p.name))
        from public.players p
       where p.game_id = g.id))
    from public.games g
   where g.admin_token = p_admin_token;
$$;

create function public.delete_game(p_admin_token text)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.games where admin_token = p_admin_token;
$$;

-- Read only: opening a link must not count as drawing.
create function public.get_player(p_token text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'name', p.name,
    'title', g.title,
    'revealed_at', p.revealed_at,
    'recipient_name', case when p.revealed_at is not null then r.name end)
    from public.players p
    join public.games g on g.id = p.game_id
    join public.players r on r.id = p.recipient_id
   where p.token = p_token;
$$;

create function public.reveal(p_token text)
returns text
language sql
security definer
set search_path = ''
as $$
  with drawn as (
    update public.players
       set revealed_at = coalesce(revealed_at, now())
     where token = p_token
    returning recipient_id
  )
  select r.name from drawn d join public.players r on r.id = d.recipient_id;
$$;

revoke execute on function
  public.create_game(text, text, text[]),
  public.admin_status(text),
  public.delete_game(text),
  public.get_player(text),
  public.reveal(text)
from public, anon, authenticated;

grant execute on function
  public.create_game(text, text, text[]),
  public.admin_status(text),
  public.delete_game(text),
  public.get_player(text),
  public.reveal(text)
to anon;
