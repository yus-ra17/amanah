# Amanah

A safety app for women facing photo blackmail, disguised as a small clothing shop.

- **What anyone sees:** the *Amanah* shop. Three items, a cart and a voice assistant. Typing an item's price adds it to the cart.
- **What she sees:** typing her **PIN** where the price goes (or saying it to the assistant) opens a private safety space:
  guided triage, a message checker, a report to a partner organization, saved proof, a timeline and safety tools.
  A **duress PIN** opens an empty decoy instead.

Built with Next.js 16 (App Router, TypeScript), Supabase (Postgres, Auth, RLS), and deployed on Vercel.

## How privacy works

| Data | Where it lives |
|---|---|
| Saved proof, timeline, code word, report log | **Only on the phone**, encrypted with AES-256-GCM. The key is wrapped with her PIN (PBKDF2, 210k rounds) and with her recovery code. |
| Duress and delete PINs | Never stored. Each is checked by trying to open a sealed marker. |
| Reports | Supabase `reports` table, **text only**: his number, username, platform, name and demand. Never the screenshot. Her number only if she asks to be contacted. |
| Online backup | Supabase `backups`, **ciphertext only**, stored under `sha256(recovery code)`. The server cannot open it. |
| Rate limiting | Salted hashes of a random device id and IP address. 3 reports per device per day, enforced on the server. |

Other protections: quick-exit button, auto-lock after 3 minutes idle or when the app is hidden, copy blocking, clipboard cleared after 30 seconds, a delete that needs a separate PIN and waits 24 hours, and offline support through a service worker. Reports made with no internet are queued encrypted and retried.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in the values (see below)
npm run dev                  # http://localhost:3000
```

Without Supabase variables the app still runs: the directory shows SAMPLE entries and reports are queued on the phone.

## Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. **SQL Editor:** run `supabase/migrations/20261205000000_init.sql`, then `supabase/seed.sql` (SAMPLE organizations).
   Or with the CLI: `supabase link --project-ref <ref>` then `supabase db push`.
3. **Project Settings → API:** copy the URL, the `anon` key and the `service_role` key into `.env.local`.
4. **Authentication → URL Configuration:** set the Site URL to your domain and add `https://YOUR-DOMAIN/auth/callback` to the redirect URLs.

### Add a partner organization's staff

Partners sign in at `/partner/login` with an emailed link. New sign-ups are disabled, so invite each person first:

1. **Authentication → Users → Invite user** (their work email).
2. Link them to their organization in the SQL editor:

```sql
insert into partner_members (user_id, org_id)
select u.id, o.id from auth.users u, organizations o
where u.email = 'staff@example.org' and o.slug = 'sample-legal-aid';
```

Row-level security means staff only ever see reports sent to their own organization, and can only change `status` and notes.

### Optional Telegram alerts

Create a bot with @BotFather, set `TELEGRAM_BOT_TOKEN`, and put each partner's chat id in `organizations.telegram_chat_id`. The alert contains only the demand type and a link to the inbox, never the report details.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. On [vercel.com](https://vercel.com): **Add New → Project**, then import the repository (framework: Next.js, detected automatically).
3. Add every variable from `.env.example` under **Settings → Environment Variables**. `NEXT_PUBLIC_SITE_URL` must be your Vercel URL.
4. Deploy, then put the Vercel URL into the Supabase Auth URL settings (step 4 above).

## Project layout

```
src/
  app/
    page.tsx                 the shop (and the safety space behind it)
    api/report/route.ts      validates, rate-limits and stores a report; optional Telegram ping
    api/backup/route.ts      stores and returns encrypted backups
    api/directory/route.ts   public help directory (no private columns)
    partner/                 partner inbox (Supabase Auth + RLS)
    auth/callback/route.ts   finishes the email sign-in link
  components/
    shop/                    shop front, product sheet, cart, voice assistant
    safety/                  safety space shell and all screens
  lib/
    crypto.ts                Web Crypto helpers
    vault/                   encrypted on-device storage, PINs, backup, delayed delete
    triage.ts, detect.ts     rules tables (pure functions)
    i18n/strings.ts          all English and Amharic text
  proxy.ts                   refreshes the partner session
supabase/
  migrations/                schema + RLS
  seed.sql                   SAMPLE organizations
public/sw.js                 offline support
```

## Before launch: what must be checked

- **Every English and Amharic line** by native speakers. Legal and counselling lines by an Ethiopian lawyer and a counsellor.
- **Every organization, phone number and the emergency number (991).** Set `verified_at` once each one is checked.
- Replace the SAMPLE organizations in `seed.sql` with real partners.
- Record the Ethiopian Sign Language videos (placeholder text today).
- Limits of a website: it cannot delete photos from her gallery, and someone with the phone and developer tools could see that the site stores encrypted data. A 4-digit PIN can be guessed offline by a determined attacker with the phone, so encourage 6 to 8 digits.

## Testing the flow

1. Open the site, choose a language. On a new phone, setup starts: choose a PIN, a duress PIN and an optional delete PIN, and write down the recovery code.
2. Back in the shop, tap any item and type **your PIN** where it asks for the price. The safety space opens.
3. **Quick exit** returns to the shop and forgets the screen. Typing the **duress PIN** opens the empty decoy.
4. To start over on a test phone: browser settings → clear site data.

## Voice: Addis AI

Amharic, Afaan Oromoo, Tigrinya and Sidama use [Addis AI](https://docs.addisassistant.com):

- **Reading aloud** (shop assistant, language picker, safety-space read-aloud) uses Addis Voices 2 through `GET /api/voice/tts`. Clips are cached by the browser and the Vercel CDN, so each fixed line is paid for about once.
- **Listening** (the shop assistant's microphone) records a few seconds with `MediaRecorder` and transcribes it with Addis Scribe through `POST /api/voice/stt`. Tap the mic again to stop early. Spoken digits in Amharic, Oromo, Tigrinya and English are turned into numbers, so a PIN can be said one digit at a time.
- English, Arabic and Somali keep the phone's own voice and recognizer. If `ADDIS_API_KEY` is missing or Addis is down, every language falls back to the phone.

Set `ADDIS_API_KEY` in `.env.local` and in Vercel. The key never reaches the browser. Recordings are not stored or logged by this app, but they are sent to Addis AI to be transcribed: a PIN said aloud leaves the phone, a typed PIN never does.

## Opening the safety space (current flow)

1. In the shop, open any item and press **Add to cart**. A small calculator asks *"Type your total price here."*
2. The real cart total confirms the order. The PIN opens the safety space. Any other number is just a wrong total.
3. On a new phone the PIN is **1234**. The first time it is used, the encrypted vault is created and a reminder to change it appears on the home screen (**My tools → Change my PIN**, which also sets a duress PIN and a delete PIN). The recovery code for backups is shown under **Saved proof**.
4. The home screen has 8 problem cards. Each asks 3–5 quick questions, shows what to do now, and prepares the report automatically: problem type, what she answered, and the recipient. She reviews it and presses **Send**.

Run the new migration `supabase/migrations/20261205120000_report_categories.sql` (adds `category` and `details` to `reports`).
