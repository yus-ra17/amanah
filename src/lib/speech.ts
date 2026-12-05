/**
 * Read-aloud. Ethiopian languages use Addis AI voices (see lib/addis/client.ts);
 * other languages, or Addis being unavailable, fall back to the phone's own voice.
 */
import { addisVoiceLang, speakAddis, stopAddis } from '@/lib/addis/client';
import { langInfo, type ShopLang } from '@/lib/i18n/languages';
import type { Bi, Lang } from '@/lib/i18n/strings';

/** Bumped on every new request so an older, still-loading one stops itself. */
let generation = 0;

export function stopSpeaking() {
  generation++;
  stopAddis();
  try {
    window.speechSynthesis?.cancel();
  } catch {
    /* not supported */
  }
}

/** Safety-space read-aloud (English or Amharic). */
export function speak(text: Bi | null | undefined, lang: Lang, opts: { fallbackToEnglish?: boolean } = {}) {
  if (!text || typeof window === 'undefined') return;
  stopSpeaking();
  const mine = generation;
  const addis = addisVoiceLang(lang);
  if (addis) {
    speakAddis(text[lang] || text.en, addis, () => mine === generation).then((ok) => {
      if (!ok && mine === generation) speakWithPhone(text, lang, opts);
    });
    return;
  }
  speakWithPhone(text, lang, opts);
}

function speakWithPhone(text: Bi, lang: Lang, opts: { fallbackToEnglish?: boolean }) {
  if (!('speechSynthesis' in window)) return;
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

/** Speaks one line with the phone's voice; resolves when done (or at once if no voice fits). */
function phoneLine(text: string, lang: ShopLang): Promise<void> {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) return resolve();
    const voice = pickVoice(lang);
    if (!voice) return resolve(); // never read Ethiopic text in an English voice
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = 0.95;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    speechSynthesis.speak(u);
  });
}

/**
 * Reads lines aloud one after another. Ethiopian languages use Addis AI voices;
 * others (or Addis being unavailable) use the best voice the phone has.
 * A line with no suitable voice is skipped. Calls onDone after the last line,
 * unless something newer started speaking in the meantime.
 */
export function speakLines(lines: SpeechLine[], onDone?: () => void) {
  if (typeof window === 'undefined') return onDone?.();
  stopSpeaking();
  const mine = generation;
  const isCurrent = () => mine === generation;
  (async () => {
    for (const l of lines) {
      if (!isCurrent()) return;
      const addis = addisVoiceLang(l.lang);
      const spoke = addis ? await speakAddis(l.text, addis, isCurrent) : false;
      if (!spoke && isCurrent()) await phoneLine(l.text, l.lang);
    }
    if (isCurrent()) onDone?.();
  })();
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
