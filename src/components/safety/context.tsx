'use client';

import { createContext, useContext, useEffect } from 'react';
import type { Org } from '@/lib/directory';
import type { CaseId } from '@/lib/cases';
import { UI, type Answer, type Answers, type Bi, type Lang, type UIKey } from '@/lib/i18n/strings';
import { speak } from '@/lib/speech';
import type { RestoreSource, Session, VaultItem } from '@/lib/vault';

export type Screen =
  | 'home' | 'q' | 'result' | 'report' | 'calm'
  | 'det' | 'help' | 'rights' | 'tools'
  | 'tell' | 'fam' | 'code' | 'pre' | 'take' | 'lock' | 'minor' | 'stalk' | 'reply' | 'time' | 'proof'
  | 'su2' | 'su3' | 'su4' | 'rs';

export type ReportDraft = {
  num: string;
  user: string;
  plat: string;
  name: string;
  to: string | null;
  contact: 'none' | 'sms' | 'call';
  contactNumber: string;
  /** What happened, in her own words (optional). */
  story: string;
  /** result of the last send, shown on the calm screen */
  outcome?: 'sent' | 'queued';
};

export type Flow = {
  screen: Screen;
  caseId: CaseId | null;
  ans: Answers;
  qi: number;
  sug: Record<string, Answer>;
  showMore: boolean;
  returnToResult: boolean;
  danger: boolean;
  prefill: { num?: string; user?: string; plat?: string } | null;
  rep: ReportDraft;
  detText: string;
  pins: { pin?: string; duress?: string; del?: string };
  code: string | null;
  restore: RestoreSource | null;
  /** A one-time message shown on the home screen */
  notice: UIKey | null;
};

export const emptyReport = (prefill?: Flow['prefill']): ReportDraft => ({
  num: prefill?.num ?? '',
  user: prefill?.user ?? '',
  plat: prefill?.plat ?? '',
  name: '',
  to: null,
  contact: 'none',
  contactNumber: '',
  story: '',
});

export const initialFlow = (): Flow => ({
  screen: 'home',
  caseId: null,
  ans: {},
  qi: 0,
  sug: {},
  showMore: false,
  returnToResult: false,
  danger: false,
  prefill: null,
  rep: emptyReport(),
  detText: '',
  pins: {},
  code: null,
  restore: null,
  notice: null,
});

export type SafetyCtx = {
  lang: Lang;
  t: (k: UIKey) => string;
  tx: (o: Bi) => string;
  flow: Flow;
  /** Merge a patch into the flow without changing screen. */
  set: (patch: Partial<Flow>) => void;
  /** Go to a screen (optionally merging a patch). */
  go: (screen: Screen, patch?: Partial<Flow>) => void;
  session: Session | null;
  items: VaultItem[];
  setSession: (s: Session) => void;
  setItems: (items: VaultItem[]) => void;
  decoy: boolean;
  orgs: Org[];
  voiceOn: boolean;
  exit: () => void;
};

export const Ctx = createContext<SafetyCtx | null>(null);

export function useSafety(): SafetyCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useSafety outside SafetyApp');
  return c;
}

/** Untranslated text falls back to the closest complete language: Tigrinya → Amharic, the rest → English. */
const FALLBACK: Record<Lang, 'en' | 'am'> = { en: 'en', am: 'am', ti: 'am', om: 'en', ar: 'en', so: 'en' };

export const translate = (lang: Lang) => (k: UIKey) => UI[lang][k] ?? UI[FALLBACK[lang]][k] ?? UI.en[k];

/** Picks the text for a language from a multi-language object. */
export const pick = (lang: Lang) => (o: Bi) => o[lang] || o[FALLBACK[lang]] || o.en;

/** A UI string in every language, for read-aloud and similar. */
export const both = (k: UIKey): Bi => ({
  en: UI.en[k], am: UI.am[k] ?? UI.en[k], om: UI.om[k], ti: UI.ti[k] ?? UI.am[k], ar: UI.ar[k], so: UI.so[k],
});

/** Reads the screen aloud (in her language) when voice guidance is on. */
export function useSay(text: Bi | string | null) {
  const { voiceOn, lang, tx } = useSafety();
  const words = text == null ? '' : typeof text === 'string' ? text : tx(text);
  useEffect(() => {
    if (voiceOn && words) speak(words, lang);
  }, [voiceOn, lang, words]);
}

export const orgName = (o: Org, lang: Lang) => (lang === 'am' ? o.nameAm : o.nameEn);
export const orgRole = (o: Org, lang: Lang) => (lang === 'am' ? o.roleAm : o.roleEn);
