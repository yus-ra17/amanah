/** Read-aloud using the phone's own voice. Falls back to English if no Amharic voice exists. */
import { langInfo, type ShopLang } from '@/lib/i18n/languages';
import type { Bi, Lang } from '@/lib/i18n/strings';

export function stopSpeaking() {
  try {
    window.speechSynthesis?.cancel();
  } catch {
    /* not supported */
  }
}

export function speak(text: Bi | null | undefined, lang: Lang, opts: { fallbackToEnglish?: boolean } = {}) {
  if (!text || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  stopSpeaking();
  const voices = speechSynthesis.getVoices();
  let voice = voices.find((v) => v.lang.toLowerCase().startsWith(lang));
  let words = text[lang] || text.en;
  let code = lang === 'am' ? 'am-ET' : 'en-US';
  if (!voice && lang !== 'en') {
    if (opts.fallbackToEnglish === false) return;
    voice = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    words = text.en;
    code = 'en-US';
  }
  const u = new SpeechSynthesisUtterance(words);
  u.lang = code;
  if (voice) u.voice = voice;
  u.rate = 0.95;
  speechSynthesis.speak(u);
}

export const buzz = () => {
  try {
    navigator.vibrate?.(25);
  } catch {
    /* not supported */
  }
};

/* ---------- shop languages: used by the first page and the shop assistant ---------- */

export type SpeechLine = { text: string; lang: ShopLang };

function pickVoice(lang: ShopLang): SpeechSynthesisVoice | null {
  const voices = speechSynthesis.getVoices();
  for (const prefix of langInfo(lang).voices) {
    const v = voices.find((x) => x.lang.toLowerCase().startsWith(prefix));
    if (v) return v;
  }
  return null;
}

/**
 * Reads lines aloud one after another, each in the best voice the phone has for its language.
 * A line with no suitable voice is skipped, so Amharic text is never read in an English voice.
 * Calls onDone after the last line (or straight away if nothing could be spoken).
 */
export function speakLines(lines: SpeechLine[], onDone?: () => void) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return onDone?.();
  stopSpeaking();
  const playable = lines
    .map((l) => ({ l, voice: pickVoice(l.lang) }))
    .filter((x) => x.voice);
  if (playable.length === 0) return onDone?.();
  playable.forEach(({ l, voice }, i) => {
    const u = new SpeechSynthesisUtterance(l.text);
    u.voice = voice;
    u.lang = voice!.lang;
    u.rate = 0.95;
    if (i === playable.length - 1 && onDone) {
      u.onend = () => onDone();
      u.onerror = () => onDone();
    }
    speechSynthesis.speak(u);
  });
}

/** True if the browser can turn speech into text. */
export const canListen = () => {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
  return !!(w.SpeechRecognition ?? w.webkitSpeechRecognition);
};

type Recognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  abort: () => void;
};

/**
 * Listens once. Gives every alternative the recogniser heard, best first.
 * Returns a function that stops listening. onEnd runs when listening stops for any reason.
 */
export function listenOnce(
  recogLang: string,
  onHeard: (alternatives: string[]) => void,
  onEnd: (heardSomething: boolean) => void,
): () => void {
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!Ctor) {
    onEnd(false);
    return () => {};
  }
  let heard = false;
  const r = new Ctor();
  r.lang = recogLang;
  r.interimResults = false;
  r.maxAlternatives = 3;
  r.onresult = (e) => {
    heard = true;
    const alts: string[] = [];
    for (let i = 0; i < e.results.length; i++) for (let j = 0; j < e.results[i].length; j++) alts.push(e.results[i][j].transcript);
    onHeard(alts);
  };
  r.onerror = () => {};
  r.onend = () => onEnd(heard);
  try {
    r.start();
  } catch {
    onEnd(false);
  }
  return () => {
    try {
      r.abort();
    } catch {
      /* already stopped */
    }
  };
}
