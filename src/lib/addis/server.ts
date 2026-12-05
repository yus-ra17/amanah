import 'server-only';
import { createHash } from 'node:crypto';

/**
 * Server-side client for Addis AI (https://docs.addisassistant.com).
 * The API key never reaches the browser: the browser calls /api/voice/*.
 *
 *  - Text to speech: Addis Voices 2, POST /api/v1/voice/generations
 *  - Speech to text: Addis Scribe,   POST /api/v1/scribe/transcribe
 */

const BASE = 'https://api.addisassistant.com';

export type AddisTtsLang = 'am' | 'om' | 'ti' | 'sid';
export type AddisSttLang = 'am' | 'om' | 'ti' | 'sid' | 'en';

export const TTS_LANGS: AddisTtsLang[] = ['am', 'om', 'ti', 'sid'];
export const STT_LANGS: AddisSttLang[] = ['am', 'om', 'ti', 'sid', 'en'];

/** Default voices from the Addis docs. Override with ADDIS_VOICE_AM etc. if the catalog changes. */
const DEFAULT_VOICES: Record<AddisTtsLang, string> = {
  am: 'am-hamen',
  om: 'om-bikila',
  ti: 'ti-berhane',
  sid: 'sid-tigist',
};

export const voiceFor = (lang: AddisTtsLang) =>
  process.env[`ADDIS_VOICE_${lang.toUpperCase()}`] || DEFAULT_VOICES[lang];

const apiKey = () => process.env.ADDIS_API_KEY || null;
export const addisConfigured = () => !!apiKey();

export class AddisError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** Generates speech and returns the audio bytes (MP3). */
export async function synthesize(text: string, lang: AddisTtsLang): Promise<{ audio: Uint8Array<ArrayBuffer>; type: string }> {
  const key = apiKey();
  if (!key) throw new AddisError(503, 'Addis AI is not configured');

  const res = await fetch(`${BASE}/api/v1/voice/generations`, {
    method: 'POST',
    headers: { 'x-api-key': key, 'content-type': 'application/json' },
    body: JSON.stringify({
      text,
      voice_id: voiceFor(lang),
      language: lang,
      output_format: 'mp3_44100',
      // Required for paid generation. Same text + voice gives the same id, so retries are not billed twice.
      client_request_id: createHash('sha256').update(`${voiceFor(lang)}|${lang}|${text}`).digest('hex').slice(0, 40),
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new AddisError(res.status === 429 ? 429 : 502, `TTS failed (${res.status})`);

  const json = (await res.json()) as { data?: Record<string, unknown> } & Record<string, unknown>;
  const data = (json.data ?? json) as Record<string, unknown>;

  // A first response may carry the audio inline as a data URL; otherwise fetch the signed URL.
  const inline = Object.values(data).find((v): v is string => typeof v === 'string' && v.startsWith('data:audio'));
  if (inline) {
    const [meta, b64] = inline.split(',', 2);
    const type = meta.slice(5).split(';')[0] || 'audio/mpeg';
    return { audio: new Uint8Array(Buffer.from(b64, 'base64')), type };
  }

  const url = typeof data.audio_url === 'string' ? data.audio_url : null;
  if (!url) throw new AddisError(502, 'TTS response had no audio');
  const audio = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  if (!audio.ok) throw new AddisError(502, `Audio download failed (${audio.status})`);
  return { audio: new Uint8Array(await audio.arrayBuffer()), type: audio.headers.get('content-type') || 'audio/mpeg' };
}

/** Transcribes a short recording. Returns the text (may be empty). */
export async function transcribe(audio: Blob, lang: AddisSttLang): Promise<string> {
  const key = apiKey();
  if (!key) throw new AddisError(503, 'Addis AI is not configured');

  const form = new FormData();
  const ext = audio.type.includes('mp4') ? 'm4a' : audio.type.includes('ogg') ? 'ogg' : audio.type.includes('wav') ? 'wav' : 'webm';
  form.append('audio', audio, `speech.${ext}`);

  // A unique request_id is required (it lets Addis recover an interrupted request without charging twice).
  const params = new URLSearchParams({ language: lang, backend: 'turbo', request_id: crypto.randomUUID() });
  const res = await fetch(`${BASE}/api/v1/scribe/transcribe?${params}`, {
    method: 'POST',
    headers: { 'x-api-key': key },
    body: form,
    signal: AbortSignal.timeout(30_000),
  });
  if (res.status === 422) return ''; // empty or unreadable audio
  if (!res.ok) throw new AddisError(res.status === 429 ? 429 : 502, `STT failed (${res.status})`);

  const json = (await res.json()) as { data?: { text?: string } };
  return (json.data?.text ?? '').trim();
}

/* ---------- automatic language detection ---------- */

/** Words a customer of this shop is likely to say, per language (item names, numbers, buying). */
const SHOP_WORDS: Partial<Record<AddisSttLang, string[]>> = {
  am: ['ቀሚስ', 'ነጠላ', 'ሊፕስቲክ', 'ከንፈር', 'ኩል', 'አንድ', 'ሁለት', 'ሶስት', 'ሦስት', 'ዋጋ', 'ብር', 'እፈልጋለሁ', 'ጋሪ', 'ግዛ', 'ልግዛ', 'አሳይ'],
  ti: ['ቀሚስ', 'ነጠላ', 'ሓደ', 'ክልተ', 'ሰለስተ', 'ዋጋ', 'ብር', 'ደልየ', 'እደሊ'],
  om: ['uffata', 'shaashii', 'tokko', 'lama', 'sadii', 'gatii', 'birrii', 'barbaada', 'bitachuu', 'gaarii'],
  en: ['dress', 'lipstick', 'scarf', 'kohl', 'one', 'two', 'three', 'price', 'cart', 'buy', 'want', 'birr', 'netela'],
};

/**
 * Asks the Addis language model which transcript is real speech.
 * Each candidate came from the same recording, transcribed as a different language:
 * only the language actually spoken gives a sensible sentence.
 */
async function judge(candidates: Record<string, string>, prefer: AddisSttLang): Promise<AddisSttLang | null> {
  const key = apiKey();
  if (!key) return null;
  const codes = Object.keys(candidates) as AddisSttLang[];
  const list = codes.map((c) => `${c}: ${candidates[c]}`).join('\n');
  const prompt =
    'A customer is speaking to the voice assistant of a small clothes and cosmetics shop (dresses, lipstick, scarves, ' +
    'item numbers 1 to 3, prices). The same short recording was transcribed by several speech models, each assuming a ' +
    'different language (am = Amharic, om = Afaan Oromo, ti = Tigrinya, sid = Sidama, en = English). Only the model for ' +
    'the language actually spoken gives a sentence that makes sense for this conversation. The others give nonsense, a ' +
    'phonetic spelling of another language, or a fluent but unrelated sentence (wrong-language English models often ' +
    `invent one). Only if two are equally plausible, choose ${prefer}.\n${list}\n` +
    `Reply with only one code: ${codes.join(', ')}.`;
  try {
    const res = await fetch(`${BASE}/api/v1/chat_generate`, {
      method: 'POST',
      headers: { 'x-api-key': key, 'content-type': 'application/json' },
      body: JSON.stringify({ prompt, target_language: 'am', generation_config: { temperature: 0, maxOutputTokens: 20 } }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: { response_text?: string }; response_text?: string };
    const answer = (json.data?.response_text ?? json.response_text ?? '').toLowerCase();
    // Longest codes first, so "sid" is not read as part of something else.
    return [...codes].sort((a, b) => b.length - a.length).find((c) => new RegExp(`\\b${c}\\b`).test(answer)) ?? null;
  } catch {
    return null;
  }
}

/**
 * Transcribes a recording without knowing its language: runs Scribe in each likely language at once,
 * then picks the one that heard real words. `prefer` (the language the app is in) wins ties.
 */
export async function transcribeAuto(audio: Blob, prefer: AddisSttLang): Promise<{ text: string; lang: AddisSttLang }> {
  // Amharic, Afaan Oromo and English always; Tigrinya or Sidama when she is already using it
  // (their models read Amharic speech too well to tell apart reliably otherwise).
  const langs = Array.from(new Set<AddisSttLang>([prefer, 'am', 'om', 'en']));
  const results = await Promise.allSettled(langs.map((l) => transcribe(audio, l)));

  const heard: Record<string, string> = {};
  results.forEach((r, i) => {
    if (r.status === 'fulfilled' && r.value) heard[langs[i]] = r.value;
  });
  if (results.every((r) => r.status === 'rejected')) {
    const first = results[0] as PromiseRejectedResult;
    throw first.reason;
  }
  const found = Object.keys(heard) as AddisSttLang[];
  if (found.length === 0) return { text: '', lang: prefer };
  if (found.length === 1) return { text: heard[found[0]], lang: found[0] };

  // Fast, free check first: if only one transcript contains words this shop expects, that is the language.
  const hasWord = (text: string, w: string) =>
    /^[a-z]+$/.test(w) ? new RegExp(`\\b${w}\\b`, 'i').test(text) : text.includes(w); // whole words for Latin script
  const scored = found.filter((l) => (SHOP_WORDS[l] ?? []).some((w) => hasWord(heard[l], w)));
  if (scored.length === 1) return { text: heard[scored[0]], lang: scored[0] };

  const pick = (await judge(heard, prefer)) ?? (heard[prefer] ? prefer : found[0]);
  return { text: heard[pick] ?? heard[found[0]], lang: heard[pick] ? pick : found[0] };
}
