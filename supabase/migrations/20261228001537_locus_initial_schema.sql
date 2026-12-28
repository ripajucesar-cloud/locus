-- Locus: inventory, brokers and client presentations. Only signed-in brokers can read or change anything.

create table public.spaces (
  id text primary key,
  status text not null default 'Unconfirmed' check (status in ('Available','Unconfirmed','Not available')),
  address text not null,
  floor text,
  area text,
  borough text,
  size_sf numeric,
  asking_rent_psf numeric,
  asking_monthly numeric,
  type text,
  condition text,
  lease_type text,
  lease_term text,
  notes text,
  lat double precision,
  lng double precision,
  listing_broker text,
  broker_company text,
  broker_reply text,
  email_thread text,
  cold_campaign text,
  vts_photo_url text,
  photo_count integer,
  first_added date default current_date,
  last_seen date default current_date,
  updated_at timestamptz not null default now()
);
create index spaces_area_idx on public.spaces (area);
create index spaces_size_idx on public.spaces (size_sf);
create index spaces_status_idx on public.spaces (status);

create table public.space_decks (
  id bigint generated always as identity primary key,
  space_id text not null references public.spaces(id) on delete cascade,
  deck_title text not null
);
create index space_decks_space_idx on public.space_decks (space_id);

create table public.space_photos (
  space_id text not null references public.spaces(id) on delete cascade,
  position integer not null,
  sheet_file text,
  "row" integer,
  width integer,
  rows_in_sheet integer,
  sheet_width integer,
  storage_path text,
  primary key (space_id, position)
);

create table public.brokers (
  email text primary key,
  name text not null,
  company text,
  phone text
);

create table public.presentations (
  slug text primary key,
  title text not null,
  client_name text,
  client_company text,
  logo_path text,
  created_by text references public.brokers(email),
  created_at timestamptz not null default now(),
  first_opened_at timestamptz,
  open_count integer not null default 0
);
create index presentations_created_by_idx on public.presentations (created_by);

create table public.presentation_spaces (
  slug text not null references public.presentations(slug) on delete cascade,
  position integer not null,
  space_id text references public.spaces(id),
  bullets text,
  primary key (slug, position)
);
create index presentation_spaces_space_idx on public.presentation_spaces (space_id);

-- Row level security on every table
alter table public.spaces enable row level security;
alter table public.space_decks enable row level security;
alter table public.space_photos enable row level security;
alter table public.brokers enable row level security;
alter table public.presentations enable row level security;
alter table public.presentation_spaces enable row level security;

-- The broker check lives in a schema the API does not expose
create schema if not exists private;
create or replace function private.is_broker()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.brokers b
    where lower(b.email) = lower((select auth.jwt() ->> 'email'))
  );
$$;
revoke all on function private.is_broker() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_broker() to authenticated;

-- Signed-in brokers only; the anonymous role gets nothing
revoke all on public.spaces, public.space_decks, public.space_photos, public.brokers, public.presentations, public.presentation_spaces from anon;
grant select, insert, update, delete on public.spaces, public.space_decks, public.space_photos, public.presentations, public.presentation_spaces to authenticated;
grant select on public.brokers to authenticated;

create policy "brokers manage spaces" on public.spaces for all to authenticated
  using ((select private.is_broker())) with check ((select private.is_broker()));
create policy "brokers manage space decks" on public.space_decks for all to authenticated
  using ((select private.is_broker())) with check ((select private.is_broker()));
create policy "brokers manage space photos" on public.space_photos for all to authenticated
  using ((select private.is_broker())) with check ((select private.is_broker()));
create policy "brokers read broker list" on public.brokers for select to authenticated
  using ((select private.is_broker()));
create policy "brokers manage presentations" on public.presentations for all to authenticated
  using ((select private.is_broker())) with check ((select private.is_broker()));
create policy "brokers manage presentation spaces" on public.presentation_spaces for all to authenticated
  using ((select private.is_broker())) with check ((select private.is_broker()));
