-- SAMPLE organizations for development. Replace every row with verified, real
-- organizations (and set verified_at) before launch.
insert into public.organizations
  (slug, name_en, name_am, role_en, role_am, phone, sms_number, accepts_reports, sort_order)
values
  ('sample-police-cyber', 'SAMPLE: Police cybercrime unit', 'ናሙና፦ የፖሊስ የሳይበር ወንጀል ክፍል',
   'Takes reports of online crimes', 'የኦንላይን ወንጀል ሪፖርቶችን ይቀበላል', null, null, true, 1),
  ('sample-legal-aid', 'SAMPLE: Women''s legal aid organization', 'ናሙና፦ የሴቶች የሕግ ድጋፍ ድርጅት',
   'Free legal advice', 'ነጻ የሕግ ምክር', null, null, true, 2),
  ('sample-help-line', 'SAMPLE: Women''s help line', 'ናሙና፦ የሴቶች የእርዳታ መስመር',
   'Someone to talk to', 'የሚያነጋግርሽ ሰው', null, null, true, 3),
  ('sample-counselling', 'SAMPLE: Counselling partner', 'ናሙና፦ የምክር አገልግሎት አጋር',
   'Emotional support', 'የስሜት ድጋፍ', null, null, false, 4)
on conflict (slug) do nothing;
