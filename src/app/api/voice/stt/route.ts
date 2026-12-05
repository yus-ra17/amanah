import { NextResponse } from 'next/server';
import { AddisError, STT_LANGS, transcribe, transcribeAuto, type AddisSttLang } from '@/lib/addis/server';
import { sameOrigin } from '@/lib/security';

/**
 * POST /api/voice/stt  (multipart: audio, lang, prefer?)
 * Transcribes a short recording with Addis Scribe. Nothing is stored or logged:
 * what she says may be her PIN.
 *
 * lang=auto detects the language she spoke (Amharic, Afaan Oromo, English, or the
 * `prefer` language) and returns it, so the assistant can answer in the same language.
 */
const MAX_BYTES = 3 * 1024 * 1024; // a few seconds of speech is far smaller; Vercel caps bodies at 4.5 MB

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: 'invalid' }, { status: 400 });
  }
  const audio = form.get('audio');
  const lang = form.get('lang') as AddisSttLang | 'auto' | null;
  const preferRaw = form.get('prefer') as AddisSttLang | null;
  const prefer: AddisSttLang = preferRaw && STT_LANGS.includes(preferRaw) ? preferRaw : 'am';
  if (!(audio instanceof Blob) || audio.size === 0 || audio.size > MAX_BYTES || !lang || (lang !== 'auto' && !STT_LANGS.includes(lang))) {
    return NextResponse.json({ error: 'invalid' }, { status: 400 });
  }

  try {
    const result = lang === 'auto' ? await transcribeAuto(audio, prefer) : { text: await transcribe(audio, lang), lang };
    return NextResponse.json(result, { headers: { 'cache-control': 'no-store' } });
  } catch (err) {
    const status = err instanceof AddisError ? err.status : 502;
    return NextResponse.json({ error: 'unavailable' }, { status });
  }
}
