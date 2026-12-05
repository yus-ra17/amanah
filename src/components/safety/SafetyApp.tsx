'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { postReport } from '@/lib/api-client';
import { EMERGENCY_NUMBER, IDLE_LOCK_MS } from '@/lib/config';
import { loadDirectory, SAMPLE_ORGS, type Org } from '@/lib/directory';
import type { Bi, Box, Lang } from '@/lib/i18n/strings';
import { buzz, stopSpeaking } from '@/lib/speech';
import { countReport, itemsOf, removeItem, type Session, type VaultItem } from '@/lib/vault';
import { Ctx, initialFlow, translate, type Flow, type SafetyCtx, type Screen } from './context';
import { Detector } from './screens/Detector';
import { Help, Rights } from './screens/Help';
import { Proof } from './screens/Proof';
import { Calm, Gallery, R1, R2, R3, R4, R5, R6 } from './screens/Report';
import { ChooseDelete, ChooseDuress, ChoosePin, RecoveryCode, Restore, Welcome } from './screens/Setup';
import {
  CodeWord, Family, LockDown, Minor, PreBlock, Reply, Stalking, TakeDown, Tell, Timeline, Tools,
} from './screens/Tools';
import { Home, Pressure, Question, Result } from './screens/Triage';

const SCREENS: Record<Screen, ComponentType> = {
  home: Home, pressure: Pressure, q: Question, result: Result,
  r1: R1, r2: R2, r3: R3, r4: R4, r5: R5, r6: R6, gallery: Gallery, calm: Calm,
  det: Detector, help: Help, rights: Rights, tools: Tools,
  tell: Tell, fam: Family, code: CodeWord, pre: PreBlock, take: TakeDown, lock: LockDown,
  minor: Minor, stalk: Stalking, reply: Reply, time: Timeline, proof: Proof,
  su1: Welcome, su2: ChoosePin, su3: ChooseDuress, su4: ChooseDelete, su5: RecoveryCode, rs: Restore,
};

type Props = {
  /** null = first-time setup */
  session: Session | null;
  entryBox?: Box | null;
  lang: Lang;
  onLang: (l: Lang) => void;
  /** Quick exit: forget everything and return to the shop. */
  onExit: () => void;
};

export default function SafetyApp({ session: initial, entryBox = null, lang, onLang, onExit }: Props) {
  const [session, setSessionState] = useState<Session | null>(initial);
  const [items, setItemsState] = useState<VaultItem[]>(initial?.items ?? []);
  const [flow, setFlow] = useState<Flow>(() => ({ ...initialFlow(!initial), entryBox }));
  const [orgs, setOrgs] = useState<Org[]>(SAMPLE_ORGS);
  const [voiceOn, setVoiceOn] = useState(false);
  const [big, setBig] = useState(false);
  const rootRef = useRef<HTMLElement>(null);

  const exit = useCallback(() => {
    stopSpeaking();
    document.documentElement.classList.remove('big');
    onExit();
  }, [onExit]);

  const set = useCallback((patch: Partial<Flow>) => setFlow((f) => ({ ...f, ...patch })), []);
  const go = useCallback((screen: Screen, patch?: Partial<Flow>) => {
    buzz();
    setFlow((f) => ({ ...f, ...patch, screen }));
    window.scrollTo(0, 0);
  }, []);

  const setSession = useCallback((s: Session) => {
    setSessionState(s);
    setItemsState(s.items);
  }, []);

  /* Open straight into a path when the shop asked for one. */
  useEffect(() => {
    if (initial && entryBox) go(entryBox === 'A' ? 'pressure' : 'q', { box: entryBox });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Help directory and report recipients. */
  useEffect(() => {
    loadDirectory().then(setOrgs);
  }, []);

  /* Retry reports that could not be sent earlier. */
  useEffect(() => {
    if (!session || session.decoy) return;
    const flush = async () => {
      for (const item of itemsOf(session.items, 'outbox')) {
        const res = await postReport(item.data.payload);
        if (res === 'retry') return;
        if (res === 'ok') await countReport();
        setItemsState(await removeItem(session, item.id));
      }
    };
    flush();
    window.addEventListener('online', flush);
    return () => window.removeEventListener('online', flush);
  }, [session]);

  /* Lock on idle, when the app is hidden, or on Escape. */
  useEffect(() => {
    let timer = setTimeout(exit, IDLE_LOCK_MS);
    const poke = () => {
      clearTimeout(timer);
      timer = setTimeout(exit, IDLE_LOCK_MS);
    };
    const onHide = () => document.hidden && exit();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && exit();
    const root = rootRef.current;
    ['click', 'input', 'keydown', 'touchstart'].forEach((ev) => root?.addEventListener(ev, poke));
    document.addEventListener('visibilitychange', onHide);
    document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      ['click', 'input', 'keydown', 'touchstart'].forEach((ev) => root?.removeEventListener(ev, poke));
      document.removeEventListener('visibilitychange', onHide);
      document.removeEventListener('keydown', onKey);
    };
  }, [exit]);

  /* Block copying and long-press menus except where allowed. */
  useEffect(() => {
    const root = rootRef.current;
    const block = (e: Event) => {
      if (!(e.target as Element)?.closest?.('[data-allowcopy], input, textarea')) e.preventDefault();
    };
    ['copy', 'cut', 'contextmenu', 'dragstart'].forEach((ev) => root?.addEventListener(ev, block));
    return () => ['copy', 'cut', 'contextmenu', 'dragstart'].forEach((ev) => root?.removeEventListener(ev, block));
  }, []);

  useEffect(() => {
    if (!voiceOn) stopSpeaking();
  }, [voiceOn]);

  const t = useMemo(() => translate(lang), [lang]);
  const ctx: SafetyCtx = {
    lang,
    t,
    tx: (o: Bi) => o[lang] || o.en,
    flow,
    set,
    go,
    session,
    items,
    setSession,
    setItems: setItemsState,
    decoy: !!session?.decoy,
    orgs,
    voiceOn,
    exit,
  };

  const View = SCREENS[flow.screen] ?? Home;

  return (
    <Ctx.Provider value={ctx}>
      <section ref={rootRef} className="app" aria-label="Safety space">
        <div className="top">
          <div className="grow" />
          <button type="button" className="tb" onClick={() => onLang(lang === 'en' ? 'am' : 'en')}>{t('lang')}</button>
          <button type="button" className="tb" aria-pressed={voiceOn} onClick={() => setVoiceOn(!voiceOn)}>🔊 {t('voice')}</button>
          <button
            type="button"
            className="tb"
            aria-pressed={big}
            onClick={() => setBig(document.documentElement.classList.toggle('big'))}
          >
            {t('bigger')}
          </button>
          <button type="button" className="exit" onClick={exit}>{t('exit')}</button>
        </div>
        {flow.danger && <a className="pol" href={`tel:${EMERGENCY_NUMBER}`}>📞 {t('police')}</a>}
        <div className="view" aria-live="polite">
          <View key={flow.screen} />
        </div>
      </section>
    </Ctx.Provider>
  );
}
