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
