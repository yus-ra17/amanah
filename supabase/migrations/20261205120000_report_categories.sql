-- Reports now come from one of 8 problem cards, with the answers she gave.
alter table public.reports
  add column category text check (category in (
    'hacked', 'threat', 'silence', 'partner', 'deepfake', 'tracking', 'doxx', 'messages'
  )),
  add column details text[] not null default '{}'
    check (cardinality(details) <= 12);

create index reports_category_idx on public.reports (org_id, category);

-- Partners read the new columns through the existing select grant (whole table).

-- The safety space now speaks Afaan Oromoo, Tigrinya, Arabic and Somali too.
alter table public.reports drop constraint if exists reports_lang_check;
alter table public.reports add constraint reports_lang_check check (lang in ('en', 'am', 'om', 'ti', 'ar', 'so'));
