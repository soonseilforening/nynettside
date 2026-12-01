-- Tabell for utleieforespørsler (Neptun). Kjøres én gang i Supabase: SQL Editor → New query.
-- Tilgangene er så smale som mulig (se nederst og docs/utleie.md):
--   anon (publishable-nøkkelen, brukt av utleieskjemaet): bare INSERT
--   service_role (secret-nøkkelen, brukt av keepalive): bare SELECT

create table if not exists public.rental_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  rental_type text not null,
  start_date date not null,
  end_date date not null,
  name text not null,
  address text not null,
  email text not null,
  phone text not null,
  purpose text not null,
  participants integer not null check (participants between 1 and 90),
  is_member boolean not null default false,
  status text not null default 'Ny',
  reference text,
  consent_at timestamptz not null,
  check (end_date >= start_date)
);

alter table public.rental_requests enable row level security;

create index if not exists rental_requests_dates_idx on public.rental_requests (start_date, end_date);

-- Tilganger. Supabase gir som standard alle roller full tilgang. Den fjernes her,
-- og hver rolle får bare det den trenger.
revoke all on table public.rental_requests from anon, authenticated, service_role;
grant insert on table public.rental_requests to anon;
grant select on table public.rental_requests to service_role;

-- Regel: hvem som helst kan sende inn en forespørsel (men ikke lese andres).
drop policy if exists "Public can submit rental requests" on public.rental_requests;
create policy "Public can submit rental requests"
  on public.rental_requests
  for insert
  to anon
  with check (true);

-- Sjekk tilgangene (kjør separat):
-- select grantee, string_agg(privilege_type, ', ') as privileges
-- from information_schema.role_table_grants
-- where table_name = 'rental_requests'
--   and grantee in ('anon', 'authenticated', 'service_role')
-- group by grantee;
