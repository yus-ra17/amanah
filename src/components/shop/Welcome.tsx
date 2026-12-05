'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Logo from '@/components/brand/Logo';
import { LANGS, matchSpokenLang, type ShopLang } from '@/lib/i18n/languages';
import { canListen, listenOnce, speakLines, stopSpeaking } from '@/lib/speech';
import { MicIcon } from './ShopFront';

type VoiceState = 'idle' | 'speaking' | 'listening';

const INTRO =
  'Welcome to Amanah. Say the name of your language, or say its number. ' +
  'You can also press a number key from 1 to 7. The languages are:';

/**
 * First page: pick a language by tapping a card, pressing a number key,
 * or by voice for people who cannot see the screen.
 */
export default function Welcome({ current, onPick, onCancel }: {
  current: ShopLang | null;
  /** viaVoice is true when she chose by voice, so the shop can start the voice assistant. */
  onPick: (lang: ShopLang, viaVoice: boolean) => void;
  /** Only given when she is changing language from inside the shop. */
  onCancel?: () => void;
}) {
  const [voice, setVoice] = useState<VoiceState>('idle');
  const [status, setStatus] = useState('');
  const stopListening = useRef<() => void>(() => {});
  const alive = useRef(true);

  const halt = useCallback(() => {
    stopSpeaking();
    stopListening.current();
    stopListening.current = () => {};
  }, []);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      halt();
    };
  }, [halt]);

  // Number keys 1 to 7 choose a language.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const n = Number(e.key);
      if (Number.isInteger(n) && n >= 1 && n <= LANGS.length) {
        halt();
        onPick(LANGS[n - 1].code, false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [halt, onPick]);

  const listen = useCallback((attempt: number) => {
    if (!alive.current) return;
    if (!canListen()) {
      const msg = 'Voice input is not available in this browser. Press a number key from 1 to 7, or tap a language.';
      setVoice('idle');
      setStatus(msg);
      speakLines([{ text: msg, lang: 'en' }]);
      return;
    }
    setVoice('listening');
    setStatus('Listening. Say your language.');
    let matched: ShopLang | null = null;
    stopListening.current = listenOnce(
      'en-US',
      (alts) => {
        matched = matchSpokenLang(alts);
      },
      () => {
        if (!alive.current) return;
        if (matched) {
          setVoice('idle');
          onPick(matched, true);
        } else if (attempt < 2) {
          const msg = 'Sorry, I did not catch that. Say the name of your language, or a number from 1 to 7.';
          setVoice('speaking');
          setStatus(msg);
          speakLines([{ text: msg, lang: 'en' }], () => listen(attempt + 1));
        } else {
          const msg = 'I could not hear a language. Tap the voice help button to try again.';
          setVoice('idle');
          setStatus(msg);
          speakLines([{ text: msg, lang: 'en' }]);
        }
      },
    );
  }, [onPick]);

  const startVoice = () => {
    if (voice !== 'idle') {
      halt();
      setVoice('idle');
      setStatus('');
      return;
    }
    setVoice('speaking');
    setStatus('Reading the languages. Tap again to stop.');
    const lines = [
      { text: INTRO, lang: 'en' as ShopLang },
      ...LANGS.map((l, i) => ({ text: `${i + 1}, ${l.english}.`, lang: 'en' as ShopLang })),
    ];
    // If this phone has no voice at all, go straight to listening.
    speakLines(lines, () => listen(0));
  };

  return (
    <section className="welcome" aria-labelledby="wTitle">
      <div className="wglow" aria-hidden="true" />

      <header className="whero">
        <Logo size={64} wordSize="2.4rem" />
        <p className="wsub" lang="en">Dresses · Beauty · Scarves</p>
        <p className="wnames" aria-hidden="true">
          <span lang="am">አማናህ</span> · <span lang="ar" dir="rtl">أمانة</span>
        </p>
      </header>

      <div>
        <h1 id="wTitle" className="wtitle">
          <span lang="en">Choose your language</span>
          <span className="wtitle2" lang="am">ቋንቋ ይምረጡ · <span lang="ar" dir="rtl">اختر لغتك</span></span>
        </h1>
      </div>

      <button
        type="button"
        className={`wvoice ${voice !== 'idle' ? 'on' : ''}`}
        onClick={startVoice}
        aria-pressed={voice !== 'idle'}
        aria-describedby="wVoiceHint"
      >
        <span className="wvicon"><MicIcon stroke="#1d1b1e" size={30} /></span>
        <span className="wvtext">
          <b lang="en">Voice help</b>
          <small id="wVoiceHint" lang="en">For blind or low-vision users. Tap, then say your language.</small>
          <small aria-hidden="true"><span lang="am">ድምፅ እርዳታ</span> · <span lang="ar" dir="rtl">مساعدة صوتية</span></small>
        </span>
      </button>
      <p className="wstatus" role="status" aria-live="polite">{status}</p>

      <div className="wgrid" role="group" aria-label="Languages">
        {LANGS.map((l, i) => (
          <button
            key={l.code}
            type="button"
            className={`wlang ${current === l.code ? 'sel' : ''}`}
            lang={l.code}
            dir={l.dir}
            aria-keyshortcuts={String(i + 1)}
            aria-label={`${l.native}, ${l.english}. Key ${i + 1}`}
            onClick={() => {
              halt();
              onPick(l.code, false);
            }}
          >
            <span className="wnum" aria-hidden="true">{i + 1}</span>
            <span className="wnative">{l.native}</span>
            <span className="wen" aria-hidden="true">{l.english}</span>
          </button>
        ))}
      </div>

      {onCancel && (
        <button type="button" className="ghost" onClick={() => { halt(); onCancel(); }}>←</button>
      )}
    </section>
  );
}
