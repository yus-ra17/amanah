import { NextResponse } from 'next/server';
import { AddisError, synthesize, TTS_LANGS, type AddisTtsLang } from '@/lib/addis/server';

/**
 * GET /api/voice/tts?lang=am&text=...
 * Returns MP3 audio from Addis AI. A GET so the CDN and the browser can cache
 * clips: the app only ever reads out its own fixed text, so the same clip
 * serves everyone and each line is paid for once.
 */
const MAX_CHARS = 600;

export async function GET(req: Request) {
  // Only our own pages may use this (stops other sites spending our credit).
  const site = req.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin') return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  const params = new URL(req.url).searchParams;
  const lang = params.get('lang') as AddisTtsLang | null;
  const text = (params.get('text') ?? '').trim();
  if (!lang || !TTS_LANGS.includes(lang) || !text || text.length > MAX_CHARS) {
    return NextResponse.json({ error: 'invalid' }, { status: 400 });
  }

  try {
    const { audio, type } = await synthesize(text, lang);
    return new NextResponse(audio, {
      headers: {
        'content-type': type,
        'cache-control': 'public, max-age=86400, s-maxage=2592000, immutable',
      },
    });
  } catch (err) {
    const status = err instanceof AddisError ? err.status : 502;
    return NextResponse.json({ error: 'unavailable' }, { status, headers: { 'cache-control': 'no-store' } });
  }
}
