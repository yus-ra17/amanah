'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { LANGS, matchSpokenLang, type ShopLang } from '@/lib/i18n/languages';
import { canListen, listenOnce, speakLines, stopSpeaking } from '@/lib/speech';

export type VoiceState = 'idle' | 'speaking' | 'listening';

const INTRO =
  'Welcome to Amanah. Say the name of your language, or say its number. The languages are:';

const INTRO_AM = 'ቋንቋዎን በስሙ ወይም በቁጥሩ ይንገሩኝ። አንድ እንግሊዝኛ፣ ሁለት አማርኛ፣ ሶስት ኦሮምኛ፣ አራት ትግርኛ፣ አምስት አረብኛ፣ ስድስት ሲዳምኛ፣ ሰባት ሶማሊኛ።';

/**
 * Voice help for people who cannot see the screen: reads the languages aloud,
 * listens for a language name or number, then calls onPick.
 */
export function useVoiceLang(onPick: (lang: ShopLang) => void) {
  const [state, setState] = useState<VoiceState>('idle');
  const [status, setStatus] = useState('');
  const stopListening = useRef<() => void>(() => {});
  const alive = useRef(true);
  const pick = useRef(onPick);
  pick.current = onPick;

  const stop = useCallback(() => {
    stopSpeaking();
    stopListening.current();
    stopListening.current = () => {};
    setState('idle');
    setStatus('');
  }, []);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      stopSpeaking();
      stopListening.current();
    };
  }, []);

  const say = (msg: string, next?: () => void) => {
    setStatus(msg);
    speakLines([{ text: msg, lang: 'en' }], next);
  };

  const listen = useCallback((attempt: number) => {
    if (!alive.current) return;
    if (!canListen()) {
      setState('idle');
      say('Voice input is not available in this browser. Please use the language menu.');
      return;
    }
    setState('listening');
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
          setState('idle');
          setStatus('');
          pick.current(matched);
        } else if (attempt < 2) {
          setState('speaking');
          say('Sorry, I did not catch that. Say the name of your language, or a number from 1 to 7.', () => listen(attempt + 1));
        } else {
          setState('idle');
          say('I could not hear a language. Tap voice help to try again.');
        }
      },
    );
  }, []);

  const toggle = useCallback(() => {
    if (state !== 'idle') return stop();
    setState('speaking');
    setStatus('Reading the languages. Tap again to stop.');
    speakLines(
      [
        { text: INTRO, lang: 'en' },
        { text: INTRO_AM, lang: 'am' },
        ...LANGS.map((l, i) => ({ text: `${i + 1}, ${l.english}.`, lang: 'en' as ShopLang })),
      ],
      () => listen(0),
    );
  }, [state, stop, listen]);

  return { state, status, toggle, stop };
}
