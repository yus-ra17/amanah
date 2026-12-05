'use client';

import { createContext, useContext, useEffect } from 'react';
import type { Org } from '@/lib/directory';
import { UI, type Answer, type Answers, type Bi, type Box, type Lang, type UIKey } from '@/lib/i18n/strings';
import { speak } from '@/lib/speech';
import type { RestoreSource, Session, VaultItem } from '@/lib/vault';

export type Screen =
  | 'home' | 'pressure' | 'q' | 'result'
  | 'r1' | 'r2' | 'r3' | 'r4' | 'r5' | 'r6' | 'gallery' | 'calm'
  | 'det' | 'help' | 'rights' | 'tools'
  | 'tell' | 'fam' | 'code' | 'pre' | 'take' | 'lock' | 'minor' | 'stalk' | 'reply' | 'time' | 'proof'
  | 'su1' | 'su2' | 'su3' | 'su4' | 'su5' | 'rs';

export type ReportDraft = {
  num: string;
  user: string;
  plat: string;
  name: string;
  want: '' | 'money' | 'marry' | 'photos' | 'other';
  img: string | null;
  file: File | null;
  keep: boolean;
  to: string | null;
  contact: 'none' | 'sms' | 'call';
  contactNumber: string;
  /** result of the last send, shown on the calm screen */
  outcome?: 'sent' | 'queued';
};

export type Flow = {
  screen: Screen;
  box: Box | null;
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
  entryBox: Box | null;
};

export const emptyReport = (prefill?: Flow['prefill']): ReportDraft => ({
  num: prefill?.num ?? '',
  user: prefill?.user ?? '',
  plat: prefill?.plat ?? '',
  name: '',
  want: '',
  img: null,
  file: null,
  keep: false,
  to: null,
  contact: 'none',
  contactNumber: '',
});

export const initialFlow = (setup: boolean): Flow => ({
  screen: setup ? 'su1' : 'home',
  box: null,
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
  entryBox: null,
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

export const translate = (lang: Lang) => (k: UIKey) => UI[lang][k] ?? UI.en[k];

export const both = (k: UIKey): Bi => ({ en: UI.en[k], am: UI.am[k] ?? UI.en[k] });

/** Reads the screen aloud when voice guidance is on. */
export function useSay(text: Bi | null) {
  const { voiceOn, lang } = useSafety();
  const key = text ? text.en + text.am : '';
  useEffect(() => {
    if (voiceOn && text) speak(text, lang);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voiceOn, lang, key]);
}

export const orgName = (o: Org, lang: Lang) => (lang === 'am' ? o.nameAm : o.nameEn);
export const orgRole = (o: Org, lang: Lang) => (lang === 'am' ? o.roleAm : o.roleEn);
