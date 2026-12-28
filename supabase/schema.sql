-- Reli: esquema de la base para Supabase.
-- Pegar entero en Supabase > SQL Editor > New query > Run.
--
-- Cómo funciona el alta (ver supabase/README.md para la configuración):
--   * El registro abierto está apagado en Supabase: nadie se crea una cuenta solo.
--   * La primera cuenta (Lu) se crea a mano desde el panel y no necesita invitación.
--   * Cada persona puede tener hasta 3 invitaciones activas (pendientes o aceptadas).
--     Cancelar una pendiente libera el lugar.
--   * Invitar = la app crea un link de un solo uso (vence en 7 días) que se
--     comparte por WhatsApp. Quien lo abre crea su cuenta con la función
--     redeem-invite, sin mails, y queda como amigo de quien lo invitó.
--   * Además, cualquiera puede pedirle amistad a otra persona que ya esté en Reli
--     (buscándola por su usuario).

-- Si ya corriste la versión anterior de este archivo (con la tabla "entries"
-- que guardaba el título), descomentá estas líneas una vez para empezar limpio:
-- drop table if exists public.recommendations, public.entries, public.friendships,
--   public.invites, public.profiles cascade;

create extension if not exists citext;

-- ============================================================
-- Tablas
-- ============================================================

-- Una fila por persona. Se crea sola cuando se crea el auth user.
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  username    citext unique check (username ~ '^[a-z0-9_]{3,20}$'),
  name        text not null default '' check (char_length(name) <= 40),
  emoji       text not null default '🍿' check (char_length(emoji) <= 8),
  reli_item   text not null default 'popcorn' check (reli_item in ('popcorn', 'mate', 'soda')),
  country     char(2) not null default 'AR' check (country ~ '^[A-Z]{2}$'),
  language    text not null default 'es' check (language in ('es', 'en', 'de')),
  invited_by  uuid references public.profiles(id) on delete set null,
  created_at  timestamptz not null default now()
);

-- Invitaciones con link. Ocupan lugar mientras están pendientes (sin vencer) o aceptadas.
create table if not exists public.invites (
  id           uuid primary key default gen_random_uuid(),
  created_by   uuid not null references public.profiles(id) on delete cascade,
  token        text unique default replace(gen_random_uuid()::text, '-', ''),
  email        citext,
  status       text not null default 'pending' check (status in ('pending', 'accepted', 'cancelled')),
  invitee_id   uuid references public.profiles(id) on delete set null,
  created_at   timestamptz not null default now(),
  expires_at   timestamptz not null default now() + interval '7 days',
  accepted_at  timestamptz
);
-- Para bases creadas con las invitaciones por mail (2026-11): pasa al modelo de link.
alter table public.invites add column if not exists token text unique;
alter table public.invites add column if not exists expires_at timestamptz not null default now() + interval '7 days';
alter table public.invites alter column token set default replace(gen_random_uuid()::text, '-', '');
alter table public.invites alter column email drop not null;
drop index if exists public.invites_one_pending_per_email;
update public.invites set token = replace(gen_random_uuid()::text, '-', '') where token is null;
alter table public.invites alter column token set not null;

-- Amistad guardada en los dos sentidos (A,B) y (B,A).
create table if not exists public.friendships (
  user_id     uuid not null references public.profiles(id) on delete cascade,
  friend_id   uuid not null references public.profiles(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, friend_id),
  check (user_id <> friend_id)
);

create table if not exists public.friend_requests (
  from_user   uuid not null references public.profiles(id) on delete cascade,
  to_user     uuid not null references public.profiles(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (from_user, to_user),
  check (from_user <> to_user)
);

-- Caché compartida de títulos (TMDB + puntajes de IMDb y Rotten Tomatoes).
-- La escribe solo el servidor (con las API keys); todos la leen.
-- Así cada serie se busca una vez y no gastamos los límites gratis de las APIs.
create table if not exists public.titles (
  media_type            text not null check (media_type in ('tv', 'movie')),
  tmdb_id               integer not null,
  title_es              text,
  title_en              text,
  title_de              text,
  original_title        text,
  year                  smallint,
  poster_path           text,
  genre_ids             integer[] not null default '{}',
  origin_country        text[],       -- países donde se hizo (ISO), para los sellos del Pasaporte
  seasons               jsonb,        -- {"1": 10, "2": 8}: episodios por temporada (solo las que ya salieron)
  air                   jsonb,        -- {"last": {"season": 5, "date": …}, "next": {"season": 6, "episode": 1, "date": …}}
  imdb_id               text,
  imdb_rating           numeric(3, 1),
  rt_score              smallint check (rt_score between 0 and 100),
  ratings_fetched_at    timestamptz,
  providers             jsonb,        -- {"AR": {"flatrate": [...]}, "ES": {...}}
  providers_fetched_at  timestamptz,
  updated_at            timestamptz not null default now(),
  primary key (media_type, tmdb_id)
);

-- Para bases creadas antes del alemán (2026-12): suma la columna y el idioma 'de'.
alter table public.titles add column if not exists title_de text;

-- Para bases creadas antes de los logros (2026-12): países de origen de cada título.
alter table public.titles add column if not exists origin_country text[];

-- Para bases creadas antes de los avisos de estreno (2026-12): próximo episodio o temporada.
alter table public.titles add column if not exists air jsonb;

alter table public.profiles drop constraint if exists profiles_language_check;
alter table public.profiles add constraint profiles_language_check check (language in ('es', 'en', 'de'));

-- Lo que cada persona marcó de un título: estado, por dónde va, qué le pareció.
create table if not exists public.entries (
  user_id          uuid not null references public.profiles(id) on delete cascade,
  media_type       text not null,
  tmdb_id          integer not null,
  status           text not null default 'want' check (status in ('want', 'watching', 'watched', 'dropped')),
  verdict          text check (verdict in ('yes', 'meh', 'no')),  -- "¿Te gustó?"
  tag              text check (tag ~ '^[a-z_]{1,30}$'),            -- una etiqueta, la lista vive en la app
  rating           smallint check (rating between 1 and 5),
  season           smallint check (season >= 0),
  episode          smallint check (episode >= 0),
  watched_on       text check (char_length(watched_on) <= 40),   -- "La vi en": plataforma
  watched_country  char(2) check (watched_country ~ '^[A-Z]{2}$'), -- "La vi en": país
  comment          text check (char_length(comment) <= 2000),
  is_private       boolean not null default false,
  watched_with     uuid[] not null default '{}',                  -- "La vi con": amigos
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  primary key (user_id, media_type, tmdb_id),
  foreign key (media_type, tmdb_id) references public.titles (media_type, tmdb_id)
);
create index if not exists entries_feed on public.entries (updated_at desc);

-- Para bases creadas antes de "¿Te gustó?" y las etiquetas (2026-12).
alter table public.entries add column if not exists verdict text check (verdict in ('yes', 'meh', 'no'));
alter table public.entries add column if not exists tag text check (tag ~ '^[a-z_]{1,30}$');
alter table public.entries add column if not exists watched_with uuid[] not null default '{}';

-- "Mirá esta": recomendaciones entre amigos.
create table if not exists public.recommendations (
  id          bigint generated always as identity primary key,
  from_user   uuid not null references public.profiles(id) on delete cascade,
  to_user     uuid not null references public.profiles(id) on delete cascade,
  media_type  text not null,
  tmdb_id     integer not null,
  note        text check (char_length(note) <= 500),
  seen_at     timestamptz,
  created_at  timestamptz not null default now(),
  unique (from_user, to_user, media_type, tmdb_id),
  foreign key (media_type, tmdb_id) references public.titles (media_type, tmdb_id)
);
create index if not exists recommendations_inbox on public.recommendations (to_user, created_at desc);

-- ============================================================
-- Funciones internas
-- ============================================================

create or replace function public.is_friend(other uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.friendships where user_id = auth.uid() and friend_id = other);
$$;

create or replace function public.make_friends(a uuid, b uuid)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.friendships (user_id, friend_id) values (a, b), (b, a) on conflict do nothing;
  delete from public.friend_requests
   where (from_user = a and to_user = b) or (from_user = b and to_user = a);
$$;
revoke all on function public.make_friends(uuid, uuid) from public, anon, authenticated;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists entries_touch on public.entries;
create trigger entries_touch before update on public.entries
  for each row execute function public.touch_updated_at();

-- ============================================================
-- Alta de usuario: solo con invitación
-- ============================================================

-- Corre cuando se crea un auth user. Solo lo crea redeem-invite, con el token
-- del link; el inviter y la persona nueva quedan como amigos en el acto.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_invite  public.invites;
begin
  if exists (select 1 from public.profiles) then
    select * into v_invite
      from public.invites
     where token = nullif(new.raw_user_meta_data->>'invite_token', '')
       and status = 'pending'
       and expires_at > now()
     for update;
    if v_invite.id is null then
      raise exception 'Reli: invitation required';
    end if;
  end if;

  insert into public.profiles (id, name, invited_by)
  values (new.id, split_part(new.email, '@', 1), v_invite.created_by);

  if v_invite.id is not null then
    update public.invites
       set status = 'accepted', invitee_id = new.id, accepted_at = now()
     where id = v_invite.id;
    perform public.make_friends(v_invite.created_by, new.id);
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Ya no se usa: era para las invitaciones por mail.
drop trigger if exists on_auth_user_confirmed on auth.users;
drop function if exists public.handle_user_confirmed();

-- ============================================================
-- Funciones que usa la app
-- ============================================================

-- Crea un link de invitación (máximo 3 activas). Devuelve la fila con el token.
drop function if exists public.reserve_invite(text);
create or replace function public.reserve_invite()
returns public.invites
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.invites;
begin
  if auth.uid() is null then
    raise exception 'Reli: not signed in';
  end if;
  perform 1 from public.profiles where id = auth.uid() for update;  -- evita carreras
  if (select count(*) from public.invites
       where created_by = auth.uid()
         and (status = 'accepted' or (status = 'pending' and expires_at > now()))) >= 3 then
    raise exception 'Reli: no invites left';
  end if;
  insert into public.invites (created_by) values (auth.uid()) returning * into v_row;
  return v_row;
end;
$$;
revoke all on function public.reserve_invite() from public, anon;
grant execute on function public.reserve_invite() to authenticated;

-- Cancela una invitación mía que nadie usó todavía (libera el lugar).
drop function if exists public.cancel_invite(uuid, uuid);
create or replace function public.cancel_invite(p_invite uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.invites set status = 'cancelled'
   where id = p_invite and created_by = auth.uid() and status = 'pending';
  if not found then
    raise exception 'Reli: invite not found';
  end if;
end;
$$;
revoke all on function public.cancel_invite(uuid) from public, anon;
grant execute on function public.cancel_invite(uuid) to authenticated;

-- Lo que ve quien abre un link antes de tener cuenta: si sirve y quién invita.
create or replace function public.invite_info(p_token text)
returns table (valid boolean, inviter_name text, inviter_emoji text)
language sql
stable
security definer
set search_path = public
as $$
  select i.status = 'pending' and i.expires_at > now(), p.name, p.emoji
    from public.invites i
    join public.profiles p on p.id = i.created_by
   where i.token = p_token;
$$;
revoke all on function public.invite_info(text) from public;
grant execute on function public.invite_info(text) to anon, authenticated;

-- Buscar a alguien por usuario exacto para pedirle amistad.
create or replace function public.find_profile(p_username text)
returns table (id uuid, username citext, name text, emoji text)
language sql
stable
security definer
set search_path = public
as $$
  select p.id, p.username, p.name, p.emoji
    from public.profiles p
   where p.username = p_username::citext and auth.uid() is not null;
$$;
revoke all on function public.find_profile(text) from public, anon;
grant execute on function public.find_profile(text) to authenticated;

-- Pedir amistad. Si la otra persona ya me la había pedido, quedamos amigos.
create or replace function public.request_friend(p_user uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or p_user = auth.uid() then
    raise exception 'Reli: invalid request';
  end if;
  if public.is_friend(p_user) then
    return 'friends';
  end if;
  if exists (select 1 from public.friend_requests where from_user = p_user and to_user = auth.uid()) then
    perform public.make_friends(auth.uid(), p_user);
    return 'friends';
  end if;
  insert into public.friend_requests (from_user, to_user) values (auth.uid(), p_user)
    on conflict do nothing;
  return 'requested';
end;
$$;
revoke all on function public.request_friend(uuid) from public, anon;
grant execute on function public.request_friend(uuid) to authenticated;

-- Aceptar una solicitud que me mandaron.
create or replace function public.accept_friend(p_user uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from public.friend_requests where from_user = p_user and to_user = auth.uid()) then
    raise exception 'Reli: no such request';
  end if;
  perform public.make_friends(auth.uid(), p_user);
end;
$$;
revoke all on function public.accept_friend(uuid) from public, anon;
grant execute on function public.accept_friend(uuid) to authenticated;

-- Dejar de ser amigos (borra los dos sentidos).
create or replace function public.remove_friend(p_user uuid)
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.friendships
   where (user_id = auth.uid() and friend_id = p_user)
      or (user_id = p_user and friend_id = auth.uid());
$$;
revoke all on function public.remove_friend(uuid) from public, anon;
grant execute on function public.remove_friend(uuid) to authenticated;

-- "La vi con": suma el título a la videoteca de un amigo con quien lo vi.
-- Si no lo tenía, se crea con mi estado; si lo tenía en "quiero verla", pasa a mi estado.
-- En los dos casos quedo anotado en su watched_with. Lo demás de su entrada no se toca.
create or replace function public.share_watch(p_friend uuid, p_media_type text, p_tmdb_id integer, p_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or p_friend = auth.uid() or not public.is_friend(p_friend)
     or p_status not in ('watching', 'watched') then
    raise exception 'Reli: invalid request';
  end if;
  insert into public.entries (user_id, media_type, tmdb_id, status, watched_with, watched_country)
  select p_friend, p_media_type, p_tmdb_id, p_status, array[auth.uid()], p.country
    from public.profiles p where p.id = p_friend
  on conflict (user_id, media_type, tmdb_id) do update
    set status = case when entries.status = 'want' then excluded.status else entries.status end,
        watched_with = case when auth.uid() = any(entries.watched_with) then entries.watched_with
                            else entries.watched_with || auth.uid() end;
end;
$$;
revoke all on function public.share_watch(uuid, text, integer, text) from public, anon;
grant execute on function public.share_watch(uuid, text, integer, text) to authenticated;

-- ============================================================
-- Reglas de acceso (RLS)
-- ============================================================

alter table public.profiles         enable row level security;
alter table public.invites          enable row level security;
alter table public.friendships      enable row level security;
alter table public.friend_requests  enable row level security;
alter table public.titles           enable row level security;
alter table public.entries          enable row level security;
alter table public.recommendations  enable row level security;

-- Perfiles: veo el mío y el de mis amigos. Solo cambio mis datos visibles.
drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_friend(id)
         or exists (select 1 from public.friend_requests r
                     where (r.from_user = profiles.id and r.to_user = auth.uid())
                        or (r.to_user = profiles.id and r.from_user = auth.uid())));
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.profiles from authenticated;
grant update (username, name, emoji, reli_item, country, language) on public.profiles to authenticated;

-- Invitaciones: veo las que mandé (se crean y cancelan con las funciones de arriba).
drop policy if exists invites_read on public.invites;
create policy invites_read on public.invites for select to authenticated
  using (created_by = auth.uid());

-- Amistades y solicitudes: veo las mías (se cambian con las funciones de arriba).
drop policy if exists friendships_read on public.friendships;
create policy friendships_read on public.friendships for select to authenticated
  using (user_id = auth.uid());
drop policy if exists friend_requests_read on public.friend_requests;
create policy friend_requests_read on public.friend_requests for select to authenticated
  using (from_user = auth.uid() or to_user = auth.uid());
drop policy if exists friend_requests_delete on public.friend_requests;
create policy friend_requests_delete on public.friend_requests for delete to authenticated
  using (from_user = auth.uid() or to_user = auth.uid());

-- Títulos: todos los leen; escribe solo el servidor.
drop policy if exists titles_read on public.titles;
create policy titles_read on public.titles for select to authenticated using (true);

-- Mis series: las escribo yo; mis amigos ven las que no marqué como privadas.
drop policy if exists entries_read on public.entries;
create policy entries_read on public.entries for select to authenticated
  using (user_id = auth.uid() or (not is_private and public.is_friend(user_id)));
drop policy if exists entries_write on public.entries;
create policy entries_write on public.entries for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Recomendaciones: solo a amigos. Quien recibe puede marcarla como vista.
drop policy if exists recs_read on public.recommendations;
create policy recs_read on public.recommendations for select to authenticated
  using (from_user = auth.uid() or to_user = auth.uid());
drop policy if exists recs_insert on public.recommendations;
create policy recs_insert on public.recommendations for insert to authenticated
  with check (from_user = auth.uid() and public.is_friend(to_user));
drop policy if exists recs_mark_seen on public.recommendations;
create policy recs_mark_seen on public.recommendations for update to authenticated
  using (to_user = auth.uid()) with check (to_user = auth.uid());
drop policy if exists recs_delete on public.recommendations;
create policy recs_delete on public.recommendations for delete to authenticated
  using (from_user = auth.uid());
revoke update on public.recommendations from authenticated;
grant update (seen_at) on public.recommendations to authenticated;

-- ============================================================
-- Permisos de tabla
-- ============================================================
-- Los proyectos nuevos de Supabase no exponen las tablas solos: hay que darles
-- acceso explícito. RLS (arriba) sigue decidiendo qué filas ve cada uno.

grant usage on schema public to anon, authenticated, service_role;
grant select on all tables in schema public to authenticated;
grant insert, update, delete on public.entries to authenticated;
grant insert, delete on public.recommendations to authenticated;
grant delete on public.friend_requests to authenticated;
grant usage on all sequences in schema public to authenticated;
grant all on all tables in schema public to service_role;
grant usage on all sequences in schema public to service_role;
grant execute on function public.is_friend(uuid) to authenticated;

-- ============================================================
-- Anotados para probar Reli (landing /try)
-- ============================================================
-- La landing solo puede agregar filas con join_testers(). Nadie lee la
-- tabla desde la web: RLS está prendido y no hay políticas, así que solo
-- se ve desde el panel de Supabase.

create table if not exists public.tester_signups (
  id           uuid primary key default gen_random_uuid(),
  email        citext not null unique
               check (length(email) <= 254 and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  trackers     text[] not null default '{}'
               check (trackers <@ array['letterboxd', 'notes', 'other_app', 'nothing']),
  country      text check (country ~ '^[A-Z]{2}$'),
  can_contact  boolean not null default false,
  language     text check (language in ('es', 'en', 'de')),
  created_at   timestamptz not null default now(),
  invited_at   timestamptz
);

alter table public.tester_signups enable row level security;
revoke all on public.tester_signups from public, anon, authenticated;
grant all on public.tester_signups to service_role;

-- Si el mail ya estaba anotado no hace nada y no avisa, así nadie puede
-- averiguar quién se anotó probando mails.
create or replace function public.join_testers(
  p_email text,
  p_trackers text[],
  p_country text,
  p_can_contact boolean,
  p_language text
)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.tester_signups (email, trackers, country, can_contact, language)
  values (lower(trim(p_email)), coalesce(p_trackers, '{}'), nullif(p_country, ''), coalesce(p_can_contact, false), p_language)
  on conflict (email) do nothing;
$$;
revoke all on function public.join_testers(text, text[], text, boolean, text) from public;
grant execute on function public.join_testers(text, text[], text, boolean, text) to anon, authenticated;
