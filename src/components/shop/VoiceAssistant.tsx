'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { digitsFromSpeech, LANGS, langInfo, type ShopLang } from '@/lib/i18n/languages';
import { formatBirr, shopText, SHOP_ITEMS, type ShopKey } from '@/lib/shop';
import { addisListenLang, canRecord, listenAddis, type Recording } from '@/lib/addis/client';
import { speakLines, stopSpeaking } from '@/lib/speech';
import { MicIcon, type PriceResult } from './ShopFront';

/* Minimal typing for the Web Speech recognition API (not in the DOM lib). */
type Recognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: { 0: { transcript: string } }[] }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  abort: () => void;
};
type RecognitionCtor = new () => Recognition;

const WORD_NUMBERS: Record<string, number> = {
  one: 1, two: 2, three: 3,
  'አንድ': 1, 'ሁለት': 2, 'ሶስት': 3, 'ሦስት': 3,
  tokko: 1, lama: 2, sadii: 3,
  'ሓደ': 1, 'ክልተ': 2, 'ሰለስተ': 3,
  'واحد': 1, 'اثنين': 2, 'ثلاثة': 3,
  kow: 1, labo: 2, saddex: 3,
};

/** Words (in any of our languages) that name each item, so "the scarf" or "ነጠላ" picks it. */
const ITEM_WORDS: string[][] = [
  ['dress', 'kemis', 'habesha', 'ቀሚስ', 'ሀበሻ', 'ሃበሻ', 'ሓበሻ', 'فستان', 'uffata', 'dhar'],
  ['lipstick', 'kohl', 'makeup', 'beauty', 'cosmetic', 'ከንፈር', 'ኩል', 'ኩሕል', 'ቀለም', 'ውበት', 'ሊፕስቲክ', 'شفاه', 'كحل', 'kuul', 'miidhagina', 'quruxda'],
  ['scarf', 'netela', 'ነጠላ', 'ሻርፕ', 'شال', 'وشاح', 'نتيلا', 'shaash'],
];

/** Which item (1-based) she means, from digits, number words or an item name. 0 if none. */
function itemFromSpeech(text: string): number {
  const lower = text.toLowerCase();
  const digits = parseInt(lower.replace(/\D/g, ''), 10);
  if (digits >= 1 && digits <= SHOP_ITEMS.length) return digits;
  const word = Object.keys(WORD_NUMBERS).find((w) => lower.includes(w));
  if (word) return WORD_NUMBERS[word];
  const idx = ITEM_WORDS.findIndex((words) => words.some((w) => lower.includes(w)));
  return idx + 1;
}

type Message = { who: 'b' | 'u'; text: string };

/**
 * A small shop assistant: reads the items, listens for 1/2/3 and then the price.
 * Saying or typing her PIN instead of the price opens the safety space.
 * What she says at the price step is never echoed: it could be her code.
 */
/** Ethiopic script (Amharic, Tigrinya). */
const ETHIOPIC = /[\u1200-\u137F]/;

export default function VoiceAssistant({ lang: shopLang, onClose, onPrice, onLang }: {
  lang: ShopLang;
  onClose: () => void;
  onPrice: (raw: string, index: number) => Promise<PriceResult>;
  /** Lets the assistant switch the whole shop to the language she is using. */
  onLang?: (l: ShopLang) => void;
}) {
  // The assistant's own language. Starts as the shop's, changes when she picks or uses another.
  const [lang, setLangState] = useState<ShopLang>(shopLang);
  const langRef = useRef(lang);
  const setLang = (l: ShopLang) => {
    langRef.current = l;
    setLangState(l);
    onLang?.(l);
  };
  const s = useCallback((k: ShopKey) => shopText(langRef.current)[k] as string, []);
  const [log, setLog] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const step = useRef<{ kind: 'pick' } | { kind: 'price'; index: number }>({ kind: 'pick' });
  const rec = useRef<Recognition | null>(null);
  const recording = useRef<Recording | null>(null);
  const logRef = useRef<HTMLDivElement>(null);

  const say = useCallback(
    (text: string, who: 'b' | 'u' = 'b') => {
      setLog((l) => [...l, { who, text }]);
      // No voice for this language on the phone: stay silent rather than read it in the wrong voice.
      if (who === 'b') speakLines([{ text, lang: langRef.current }]);
    },
    [],
  );

  /** Switch the conversation to another language and greet her in it. */
  const switchTo = (l: ShopLang) => {
    if (l === langRef.current) return;
    setLang(l);
    step.current = { kind: 'pick' };
    say(s('hi'));
  };

  useEffect(() => {
    say(s('hi'));
    return () => {
      stopSpeaking();
      rec.current?.abort();
      recording.current?.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    logRef.current?.scrollTo({ top: 1e6 });
  }, [log]);

  const handle = async (raw: string) => {
    const text = raw.trim();
    if (!text) return;
    const st = step.current;
    if (st.kind === 'pick') {
      say(text, 'u');
      // She wrote or spoke in Amharic script while the assistant was in a Latin-script language: answer in Amharic.
      if (ETHIOPIC.test(text) && !ETHIOPIC.test(shopText(langRef.current).hi)) {
        langRef.current = 'am';
        setLang('am');
      }
      const n = itemFromSpeech(text);
      if (n >= 1 && n <= SHOP_ITEMS.length) {
        step.current = { kind: 'price', index: n - 1 };
        say(
          s('item')
            .replace('{n}', String(n))
            .replace('{name}', shopText(langRef.current).items[n - 1])
            .replace('{p}', formatBirr(SHOP_ITEMS[n - 1].price)),
        );
      } else say(s('again'));
      return;
    }
    say('••••', 'u');
    const r = await onPrice(digitsFromSpeech(text) || text, st.index);
    if (r === 'added') {
      step.current = { kind: 'pick' };
      say(s('addedBot'));
    } else if (r === 'mismatch') {
      say(s('mismatch').replace('{p}', formatBirr(SHOP_ITEMS[st.index].price)));
    }
  };

  const submit = () => {
    const v = input;
    setInput('');
    handle(v);
  };

  const listen = () => {
    // Record and let Addis AI work out which language she spoke (Amharic, Afaan Oromo, English, ...).
    // Arabic and Somali are not in Addis Scribe, so they keep the browser's recogniser. Tap again to stop early.
    const current = langRef.current;
    const prefer = current === 'en' ? 'en' : addisListenLang(current);
    if (prefer && canRecord()) {
      if (recording.current) return recording.current.stop();
      stopSpeaking();
      const r = listenAddis('auto', 12000, prefer);
      recording.current = r;
      setListening(true);
      setLog((l) => [...l, { who: 'b', text: s('listening') }]); // shown, not spoken: speaking would be recorded
      r.result.then((text) => {
        recording.current = null;
        setListening(false);
        if (text === null) listenWithBrowser(); // Addis unavailable: use the browser's recogniser
        else if (!text) say(s('again'));
        else {
          // Answer in the language she actually spoke.
          const heard = r.heardLang();
          if (heard && heard !== langRef.current) setLang(heard);
          handle(text);
        }
      });
      return;
    }
    listenWithBrowser();
  };

  const listenWithBrowser = () => {
    const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) return say(s('noMic'));
    try {
      const r = new Ctor();
      r.lang = langInfo(langRef.current).recog;
      r.interimResults = false;
      r.maxAlternatives = 1;
      r.onresult = (e) => handle(e.results[0][0].transcript);
      r.onerror = () => say(s('noMic'));
      r.onend = () => setListening(false);
      rec.current = r;
      setListening(true);
      setLog((l) => [...l, { who: 'b', text: s('listening') }]); // shown, not spoken: speaking would be heard
      stopSpeaking();
      r.start();
    } catch {
      say(s('noMic'));
    }
  };

  return (
    <div className="bot" role="dialog" aria-modal="true" aria-label={s('botTitle')}>
      <div className="bothead">
        <span style={{ flex: 1 }}>{s('botTitle')}</span>
        <button type="button" className="chipb" aria-label={s('close')} onClick={onClose}>✕</button>
      </div>
      <div className="botlangs" role="group" aria-label={s('language')}>
        {LANGS.map((l) => (
          <button key={l.code} type="button" lang={l.code} dir={l.dir} className={l.code === lang ? 'sel' : ''}
            aria-pressed={l.code === lang} onClick={() => switchTo(l.code)}>
            {l.native}
          </button>
        ))}
      </div>
      <div className="botlog" ref={logRef} aria-live="polite">
        {log.map((m, i) => (
          <div key={i} className={`bm ${m.who}`}>{m.text}</div>
        ))}
      </div>
      <div className="botin">
        <input inputMode="text" autoComplete="off" placeholder={s('ph')} aria-label={s('ph')} value={input}
          onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} />
        <button type="button" className="send" aria-label="Send" onClick={submit}>→</button>
        <button type="button" className="mic" aria-pressed={listening} aria-label="Speak" onClick={listen}>
          <MicIcon stroke="#fff" size={24} />
        </button>
      </div>
    </div>
  );
}
