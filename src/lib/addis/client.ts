/**
 * Browser side of the Addis AI voice: plays speech from /api/voice/tts and
 * records short clips for /api/voice/stt. The API key stays on the server.
 *
 * Ethiopian languages (Amharic, Afaan Oromo, Tigrinya, Sidama) use Addis AI.
 * Everything else keeps the phone's own voice and speech recognition.
 */
import { langInfo, type ShopLang } from '@/lib/i18n/languages';

export type AddisTtsLang = 'am' | 'om' | 'ti' | 'sid';
export type AddisSttLang = 'am' | 'om' | 'ti' | 'sid';

const TTS = new Set<string>(['am', 'om', 'ti', 'sid']);
const STT = new Set<string>(['am', 'om', 'ti', 'sid']);

/**
 * Which Addis voice reads text shown for this language.
 * Uses the language the text is written in: Sidama shows Amharic text for now, so it gets the Amharic voice.
 */
export function addisVoiceLang(lang: ShopLang): AddisTtsLang | null {
  const written = langInfo(lang).ui;
  return TTS.has(written) ? (written as AddisTtsLang) : null;
}

/** Which language Addis should listen for when she speaks. */
export const addisListenLang = (lang: ShopLang): AddisSttLang | null => (STT.has(lang) ? (lang as AddisSttLang) : null);

/* ---------- speaking ---------- */

let ttsDown = false; // set once the server says Addis is not configured
let current: HTMLAudioElement | null = null;
const clipCache = new Map<string, string>(); // text → object URL, for this page visit

export function stopAddis() {
  if (current) {
    current.pause();
    current.src = '';
    current = null;
  }
}

/** Fetches a clip (cached per visit). Null if Addis is unavailable. */
async function clipUrl(text: string, lang: AddisTtsLang): Promise<string | null> {
  if (ttsDown) return null;
  const key = `${lang}|${text}`;
  const hit = clipCache.get(key);
  if (hit) return hit;
  try {
    const res = await fetch(`/api/voice/tts?${new URLSearchParams({ lang, text })}`);
    if (res.status === 503) ttsDown = true;
    if (!res.ok) return null;
    const url = URL.createObjectURL(await res.blob());
    clipCache.set(key, url);
    return url;
  } catch {
    return null;
  }
}

/**
 * Speaks text with an Addis voice. Resolves true when it finished playing,
 * false if Addis could not speak it (the caller may fall back to the phone's voice).
 * `isCurrent` lets a newer request cancel this one.
 */
export async function speakAddis(text: string, lang: AddisTtsLang, isCurrent: () => boolean = () => true): Promise<boolean> {
  const url = await clipUrl(text, lang);
  if (!url || !isCurrent()) return false;
  stopAddis();
  const audio = new Audio(url);
  current = audio;
  return new Promise((resolve) => {
    const done = (ok: boolean) => {
      if (current === audio) current = null;
      resolve(ok);
    };
    audio.onended = () => done(true);
    audio.onerror = () => done(false);
    audio.onpause = () => done(true);
    audio.play().catch(() => done(false));
  });
}

/* ---------- listening ---------- */

export const canRecord = () =>
  typeof window !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';

export type Recording = {
  /** Stop now and send what was recorded. */
  stop: () => void;
  /** Stop and throw the recording away. */
  cancel: () => void;
  /** The transcript, '' if nothing was understood, or null if listening failed. */
  result: Promise<string | null>;
  /** With lang 'auto': the language she spoke, once the result is in. */
  heardLang: () => AddisSttLang | 'en' | null;
};

/**
 * Records up to `maxMs` of speech and transcribes it with Addis Scribe.
 * lang 'auto' detects which language she spoke; `prefer` (the current language) wins ties.
 */
export function listenAddis(lang: AddisSttLang | 'auto', maxMs = 12000, prefer?: AddisSttLang | 'en'): Recording {
  let stopFn = () => {};
  let cancelled = false;
  let detected: AddisSttLang | 'en' | null = null;

  const result = (async (): Promise<string | null> => {
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
    } catch {
      return null; // permission denied or no microphone
    }
    if (cancelled) {
      stream.getTracks().forEach((t) => t.stop());
      return null;
    }
    const type = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find((t) => MediaRecorder.isTypeSupported(t));
    const rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);

    const stopped = new Promise<void>((resolve) => (rec.onstop = () => resolve()));
    const timer = setTimeout(() => rec.state !== 'inactive' && rec.stop(), maxMs);
    stopFn = () => rec.state !== 'inactive' && rec.stop();
    rec.start();

    // Stop by itself shortly after she finishes speaking (or if she never starts).
    let audioCtx: AudioContext | null = null;
    let vad: ReturnType<typeof setInterval> | null = null;
    try {
      audioCtx = new AudioContext();
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 1024;
      audioCtx.createMediaStreamSource(stream).connect(analyser);
      const buf = new Uint8Array(analyser.fftSize);
      const startedAt = Date.now();
      let spoke = false;
      let lastVoice = Date.now();
      vad = setInterval(() => {
        analyser.getByteTimeDomainData(buf);
        let peak = 0;
        for (const v of buf) peak = Math.max(peak, Math.abs(v - 128));
        const now = Date.now();
        if (peak > 10) {
          spoke = true;
          lastVoice = now;
        }
        if ((spoke && now - lastVoice > 1300) || (!spoke && now - startedAt > 6000)) stopFn();
      }, 100);
    } catch {
      /* no analyser: the time limit still applies */
    }

    await stopped;
    if (vad) clearInterval(vad);
    audioCtx?.close().catch(() => {});
    clearTimeout(timer);
    stream.getTracks().forEach((t) => t.stop());
    if (cancelled || chunks.length === 0) return cancelled ? null : '';

    const form = new FormData();
    form.append('audio', new Blob(chunks, { type: rec.mimeType || type || 'audio/webm' }));
    form.append('lang', lang);
    if (prefer) form.append('prefer', prefer);
    try {
      const res = await fetch('/api/voice/stt', { method: 'POST', body: form });
      if (!res.ok) return null;
      const json = (await res.json()) as { text?: string; lang?: AddisSttLang | 'en' };
      detected = json.lang ?? null;
      return json.text ?? '';
    } catch {
      return null;
    }
  })();

  return {
    stop: () => stopFn(),
    cancel: () => {
      cancelled = true;
      stopFn();
    },
    result,
    heardLang: () => detected,
  };
}
