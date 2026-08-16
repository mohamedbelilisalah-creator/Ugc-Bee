-- DZ XI — schema for Supabase Postgres.
-- Apply once via the Supabase SQL editor (or psql). Safe to re-run.

create table if not exists clubs (
  id            serial primary key,
  slug          text unique not null,        -- 'mc-alger'
  name_fr       text not null,               -- 'MC Alger'
  name_ar       text not null,               -- 'مولودية الجزائر'
  short_code    text not null,               -- 'MCA'
  colour_primary   text not null,            -- '#00843D'
  colour_secondary text not null,            -- '#FFFFFF'
  crest_url     text
);

create table if not exists players (
  id         serial primary key,
  club_id    int references clubs(id),
  name_fr    text not null,
  name_ar    text,
  surname_fr text not null,                  -- what renders on the jersey
  number     int,
  position   text not null check (position in ('GK','DF','MF','FW')),
  active     boolean not null default true
);

-- Natural key for idempotent seeding (scripts/seed.ts upserts on this).
create unique index if not exists players_natural_key
  on players (club_id, name_fr, surname_fr);

create table if not exists lineups (
  slug       text primary key,               -- nanoid(10)
  formation  text not null,                  -- '4-3-3'
  title      text,                           -- optional user caption
  slots      jsonb not null,                 -- frozen snapshots, no FKs
  created_at timestamptz not null default now(),
  view_count int not null default 0
);

-- Atomic view counter, called fire-and-forget from /xi/[slug].
create or replace function increment_lineup_views(p_slug text)
returns void
language sql
as $$
  update lineups set view_count = view_count + 1 where slug = p_slug;
$$;

-- All access goes through the Next.js server with the service-role key,
-- so lock the tables down for anon/authenticated roles.
alter table clubs enable row level security;
alter table players enable row level security;
alter table lineups enable row level security;
