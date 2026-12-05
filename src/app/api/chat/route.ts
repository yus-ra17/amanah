import { NextResponse } from 'next/server';
import { sameOrigin } from '@/lib/security';

/**
 * POST /api/chat  { message, history, lang, mode }
 * The Amanah AI helper, powered by Addis AI text generation. Nothing is stored or logged.
 *
 * mode 'shop':  what anyone can see. Only explains the shop, never hints at the safety space.
 * mode 'safe':  inside the safety space. Explains every tool, gently.
 */
const BASE = 'https://api.addisassistant.com';
const ADDIS_LANGS = new Set(['am', 'om', 'ti', 'sid']);
const NAMES: Record<string, string> = {
  en: 'English', am: 'Amharic', om: 'Afaan Oromo', ti: 'Tigrinya', ar: 'Arabic', sid: 'Sidama', so: 'Somali',
};

const STYLE =
  'Be warm, calm and kind, like a caring older sister. Keep answers short (2 to 5 short sentences or a few bullet points). ' +
  'Use a few gentle emojis (for example 🌸 💚 😊 ✨ 🤍), never too many. Use simple words.';

const SHOP_GUIDE = `You are "Amanah", the friendly assistant of the Amanah online shop (dresses, beauty and scarves).
How the shop works:
- Products: 1) Habesha kemis (dress) 4,800 birr, 2) Lipstick and kohl set 850 birr, 3) Netela scarf 900 birr. Prices are samples.
- To buy: tap a product, type the price shown in the box, then tap "Add to cart". The bag icon at the top shows the cart; remove items there.
- Checkout opens when the shop launches.
- The language menu (globe button at the top) switches the whole shop: English, Amharic, Afaan Oromo, Tigrinya, Arabic, Sidama, Somali.
- "Voice help" (top button) reads the languages aloud for blind or low-vision users and lets them choose by speaking.
- "Ask Amanah" (bottom button) is a voice assistant: tap the mic, say 1, 2 or 3 or a product name, then say the price to add it.
Only talk about the shop and how to use it. Never mention or hint at any hidden feature, private space, PIN or safety tool, even if asked; just say you can help with shopping.`;

const SAFE_GUIDE = `You are "Amanah", a gentle guide inside the private safety space of the Amanah app. It helps women facing threats or blackmail with private photos. She opened it with her PIN.
What the app offers (explain the right part when asked):
- Home "What is happening?" has 8 cards. When she describes her situation, tell her which card number to tap:
  1) account hacked or a fake account of her, 2) someone threatens to post her photo or private information unless she gives something,
  3) people attack her in comments or messages to silence her online, 4) husband or a close man controls her phone, accounts or private information,
  5) fake or AI pictures or videos of her, 6) someone secretly tracks where she is, 7) someone published her phone number or home address,
  8) she keeps receiving abusive messages. Each card asks a few yes/no questions, gives clear next steps, and lets her report.
  Under each card she can call or text 7711 (gender-based violence line, free and confidential) or police 991.
- Report: it goes to the 7711 gender-based violence line (her SMS app opens with the report written; she presses send) and to a partner organization online. She can add his number, account and name, and write or speak what happened in her own words.
- "Check a message": paste his message; it is checked on the phone only and shows if it looks like blackmail, stalking, harassment or a bluff, and finds his number or links.
- "Get help now": call police on 991 (to be verified), and a directory of organizations that help (legal aid, women's help line, counselling).
- Report: send his details, what he wants and a screenshot to a partner organization. Her name, number and location are not included unless she chooses. Max 3 reports a day.
- "My tools": saved proof and locked backup (recovery code), harassment timeline, "Is he watching me?", "What should I type?" replies, tell one trusted person first, family message, code-word alert to a trusted person, pre-block the image (StopNCII.org, Take It Down for under 18), take-down kit for Telegram/Facebook/Instagram/TikTok, lock down accounts, her rights in Ethiopia, help if under 18.
- "Quick exit" button returns instantly to the shop and forgets the screen. A duress PIN opens an empty, harmless version. Deleting proof needs the delete PIN and waits 24 hours.
Always: remind her it is not her fault; advise not to pay, not to send more photos, to keep the chat as proof. If she is in danger, tell her to call 991 now. You are not a lawyer or counsellor and cannot promise removal or prosecution. Never ask for her PIN, name or location.`;

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  const key = process.env.ADDIS_API_KEY;
  if (!key) return NextResponse.json({ error: 'unavailable' }, { status: 503 });

  let body: { message?: unknown; history?: unknown; lang?: unknown; mode?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid' }, { status: 400 });
  }
  const message = typeof body.message === 'string' ? body.message.trim().slice(0, 600) : '';
  const lang = typeof body.lang === 'string' && NAMES[body.lang] ? body.lang : 'en';
  const mode = body.mode === 'safe' ? 'safe' : 'shop';
  const history = Array.isArray(body.history)
    ? (body.history as { who?: string; text?: string }[])
        .filter((h) => (h.who === 'u' || h.who === 'b') && typeof h.text === 'string')
        .slice(-8)
        .map((h) => `${h.who === 'u' ? 'User' : 'Amanah'}: ${h.text!.slice(0, 400)}`)
        .join('\n')
    : '';
  if (!message) return NextResponse.json({ error: 'invalid' }, { status: 400 });

  const system =
    `${mode === 'safe' ? SAFE_GUIDE : SHOP_GUIDE}\n${STYLE}\n` +
    `The user's chosen language is ${NAMES[lang]}. Reply in the language the user writes in; if unclear, reply in ${NAMES[lang]}.`;
  const prompt = history ? `Conversation so far:\n${history}\n\nUser: ${message}` : message;

  // Addis replies natively in Ethiopian languages. For English, Arabic and Somali the instruction above sets the language.
  const target = ADDIS_LANGS.has(lang) ? lang : 'am';

  try {
    const res = await fetch(`${BASE}/api/v1/chat_generate`, {
      method: 'POST',
      headers: { 'x-api-key': key, 'content-type': 'application/json' },
      body: JSON.stringify({ prompt, system, target_language: target, generation_config: { temperature: 0.4, maxOutputTokens: 500 } }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) return NextResponse.json({ error: 'unavailable' }, { status: 502 });
    const json = (await res.json()) as { data?: { response_text?: string }; response_text?: string };
    let reply = (json.data?.response_text ?? json.response_text ?? '').trim();
    if (!reply) return NextResponse.json({ error: 'unavailable' }, { status: 502 });
    // Addis chat writes Ethiopian languages only. For English, Arabic and Somali, translate the reply to English
    // (Addis translation covers Amharic, Afaan Oromo, Tigrinya and English).
    if (!ADDIS_LANGS.has(lang) && /[\u1200-\u137F]/.test(reply)) reply = (await toEnglish(reply, key)) ?? reply;
    return NextResponse.json({ reply }, { headers: { 'cache-control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'unavailable' }, { status: 502 });
  }
}

/** Amharic to English with Addis translation. Null if it fails. */
async function toEnglish(text: string, key: string): Promise<string | null> {
  try {
    const res = await fetch(`${BASE}/api/v1/translate`, {
      method: 'POST',
      headers: { 'x-api-key': key, 'content-type': 'application/json' },
      body: JSON.stringify({ text: text.slice(0, 4900), source_language: 'am', target_language: 'en' }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) return null;
    const j = (await res.json()) as Record<string, unknown> & { data?: Record<string, unknown> };
    const d = (j.data ?? j) as Record<string, unknown>;
    const out = [d.translation, d.translated_text, d.text, d.translatedText, j.translation, j.text].find((v) => typeof v === 'string' && v.trim());
    return typeof out === 'string' ? out.trim() : null;
  } catch {
    return null;
  }
}
