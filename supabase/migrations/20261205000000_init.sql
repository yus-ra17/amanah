-- Tilf / Amanah: initial schema
-- Principle: the server holds as little as possible.
--   * organizations: the help directory and who may receive reports
--   * reports:       text-only complaints (never screenshots, never the survivor's identity unless she chooses contact)
--   * backups:       client-encrypted ciphertext only; the server cannot open it
--   * partner_members: which staff accounts belong to which organization
-- The public site never talks to these tables directly: all writes go through
-- Next.js route handlers using the service-role key. Partners read through RLS.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- organizations
create table public.organizations (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique,
  name_en          text not null,
  name_am          text not null,
  role_en          text not null,
  role_am          text not null,
  phone            text,
  sms_number       text,
  telegram_chat_id text,                 -- private: never sent to the browser
  accepts_reports  boolean not null default false,
  is_active        boolean not null default true,
  sort_order       int not null default 0,
  verified_at      date,                 -- null = not yet verified (shown to users)
  created_at       timestamptz not null default now()
);

-- ---------------------------------------------------------------- partner members
create table public.partner_members (
  user_id    uuid not null references auth.users (id) on delete cascade,
  org_id     uuid not null references public.organizations (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, org_id)
);

-- ---------------------------------------------------------------- reports
create type public.report_status as enum ('new', 'in_progress', 'closed');

create table public.reports (
  id                uuid primary key default gen_random_uuid(),
  org_id            uuid not null references public.organizations (id) on delete restrict,
  offender_phone    text check (char_length(offender_phone) <= 32),
  offender_username text check (char_length(offender_username) <= 64),
  offender_platform text check (char_length(offender_platform) <= 32),
  offender_name     text check (char_length(offender_name) <= 120),
  demand            text check (demand in ('money', 'marry', 'photos', 'other')),
  contact_method    text not null default 'none' check (contact_method in ('none', 'sms', 'call')),
  contact_number    text check (char_length(contact_number) <= 32),
  lang              text not null default 'en' check (lang in ('en', 'am')),
  status            public.report_status not null default 'new',
  partner_notes     text check (char_length(partner_notes) <= 4000),
  device_hash       text not null,       -- salted hash, for the 3-a-day limit only
  ip_hash           text,                -- salted hash, coarse abuse limit
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index reports_org_created_idx on public.reports (org_id, created_at desc);
create index reports_device_created_idx on public.reports (device_hash, created_at);
create index reports_ip_created_idx on public.reports (ip_hash, created_at);

create function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger reports_touch before update on public.reports
for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------- backups
create table public.backups (
  lookup_id  text primary key check (lookup_id ~ '^[0-9a-f]{64}$'),
  payload    jsonb not null,
  size_bytes int not null,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- row-level security
alter table public.organizations   enable row level security;
alter table public.partner_members enable row level security;
alter table public.reports         enable row level security;
alter table public.backups         enable row level security;   -- no policies: service role only

-- helper: orgs the signed-in partner belongs to
create function public.my_org_ids() returns setof uuid
language sql stable security definer set search_path = public as $$
  select org_id from public.partner_members where user_id = auth.uid()
$$;
revoke all on function public.my_org_ids() from public, anon;
grant execute on function public.my_org_ids() to authenticated;

create policy "members read own membership" on public.partner_members
  for select to authenticated using (user_id = auth.uid());

create policy "members read own org" on public.organizations
  for select to authenticated using (id in (select public.my_org_ids()));

create policy "members read own reports" on public.reports
  for select to authenticated using (org_id in (select public.my_org_ids()));

create policy "members update own reports" on public.reports
  for update to authenticated
  using (org_id in (select public.my_org_ids()))
  with check (org_id in (select public.my_org_ids()));

-- partners may only change status and notes
revoke all on public.reports from anon, authenticated;
grant select on public.reports to authenticated;
grant update (status, partner_notes) on public.reports to authenticated;

revoke all on public.organizations from anon, authenticated;
grant select (id, slug, name_en, name_am, role_en, role_am, phone, sms_number, accepts_reports, verified_at)
  on public.organizations to authenticated;

revoke all on public.partner_members from anon, authenticated;
grant select on public.partner_members to authenticated;

revoke all on public.backups from anon, authenticated;

-- ---------------------------------------------------------------- housekeeping
-- Backups not refreshed for 18 months are removed. Schedule with pg_cron if enabled:
--   select cron.schedule('tilf-backup-cleanup', '0 3 * * *', $$select public.purge_stale_backups()$$);
create function public.purge_stale_backups() returns void
language sql security definer set search_path = public as $$
  delete from public.backups where updated_at < now() - interval '18 months'
$$;
revoke all on function public.purge_stale_backups() from public, anon, authenticated;
