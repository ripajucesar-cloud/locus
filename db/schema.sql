-- Locus database for Supabase (Postgres). Run once in the SQL editor, then import the three CSV files into the matching tables.
create table if not exists spaces (
  id text primary key,                 -- SP-0001 ...
  status text not null default 'Unconfirmed' check (status in ('Available','Unconfirmed','Not available')),
  address text not null, floor text, area text, borough text,
  size_sf numeric, asking_rent_psf numeric, asking_monthly numeric,
  type text, condition text, lease_type text, lease_term text,
  notes text,                          -- deck bullet points, joined with " • "
  lat double precision, lng double precision,
  listing_broker text, broker_company text, broker_reply text, email_thread text,
  cold_campaign text, vts_photo_url text, photo_count integer,
  first_added date default current_date, last_seen date default current_date,
  updated_at timestamptz not null default now()
);
create index if not exists spaces_area_idx on spaces (area);
create index if not exists spaces_size_idx on spaces (size_sf);
create index if not exists spaces_status_idx on spaces (status);

create table if not exists space_decks (space_id text references spaces(id) on delete cascade, deck_title text not null);
create table if not exists space_photos (
  space_id text references spaces(id) on delete cascade, position integer not null,
  sheet_file text, row integer, width integer, rows_in_sheet integer, sheet_width integer,
  storage_path text,                   -- set once photos are uploaded one file per photo
  primary key (space_id, position)
);

-- the three brokers; a login only works for an email listed here
create table if not exists brokers (email text primary key, name text not null, company text, phone text);

-- a presentation sent to a client: its own short link, the spaces in order, optional bullets per space
create table if not exists presentations (
  slug text primary key,               -- the part of the link after locus-brokerage.com/p/
  title text not null, client_name text, client_company text, logo_path text,
  created_by text references brokers(email), created_at timestamptz not null default now(),
  first_opened_at timestamptz, open_count integer not null default 0
);
create table if not exists presentation_spaces (
  slug text references presentations(slug) on delete cascade, position integer not null,
  space_id text references spaces(id), bullets text,
  primary key (slug, position)
);

-- only signed-in brokers read or change the inventory; clients read one presentation through a server function, never the tables
alter table spaces enable row level security;
alter table space_decks enable row level security;
alter table space_photos enable row level security;
alter table brokers enable row level security;
alter table presentations enable row level security;
alter table presentation_spaces enable row level security;
create or replace function is_broker() returns boolean language sql stable security definer as
  $$ select exists (select 1 from brokers where lower(email) = lower(auth.jwt() ->> 'email')) $$;
create policy brokers_all_spaces on spaces for all using (is_broker()) with check (is_broker());
create policy brokers_all_space_decks on space_decks for all using (is_broker()) with check (is_broker());
create policy brokers_all_space_photos on space_photos for all using (is_broker()) with check (is_broker());
create policy brokers_read_brokers on brokers for select using (is_broker());
create policy brokers_all_presentations on presentations for all using (is_broker()) with check (is_broker());
create policy brokers_all_presentation_spaces on presentation_spaces for all using (is_broker()) with check (is_broker());
