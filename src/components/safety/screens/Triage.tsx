'use client';

import { useEffect, useState } from 'react';
import { ADVICE, adviceFor, caseById, CASES, type CaseId } from '@/lib/cases';
import type { Answer } from '@/lib/i18n/strings';
import { loadConfig } from '@/lib/vault';
import { emptyReport, type Screen, useSafety, useSay } from '../context';
import SupportOrgs from '../SupportOrgs';
import { BackButton, Card, Progress } from '../ui';

/** Starts one of the 8 cases, optionally with answers suggested by the message checker. */
export function useStartCase() {
  const { go } = useSafety();
  return (caseId: CaseId, sug: Record<string, Answer> = {}) =>
    go('q', { caseId, ans: {}, qi: 0, showMore: false, sug, returnToResult: false });
}

export function Home() {
  const { t, tx, go, decoy, lang } = useSafety();
  const startCase = useStartCase();
  useSay([t('home'), ...CASES.map((c, i) => `${i + 1}. ${tx(c.title)}`)].join(' '));
  return (
    <>
      <header className="safehero">
        <h1>{t('home')}</h1>
        <p className="mut">{t('homeSub')}</p>
      </header>
      {!decoy && <Notices />}
      <ol className="caselist">
        {CASES.map((c, i) => (
          <li key={c.id}>
            <button type="button" className="caserow" onClick={() => startCase(c.id)}>
              <span className="caserow-top" aria-hidden="true">
                <CaseIcon id={c.id} />
                <span className="caserow-n">{i + 1}</span>
              </span>
              <span className="caserow-t">{tx(c.title)}</span>
              <svg className="caserow-go" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>
          </li>
        ))}
      </ol>
      <div className="nav3">
        <button type="button" onClick={() => go('det')}>🔍 {t('navCheck')}</button>
        <button type="button" onClick={() => go('help')}>☎ {t('navHelp')}</button>
        <button type="button" onClick={() => go('tools')}>🧰 {t('navTools')}</button>
      </div>
    </>
  );
}

/** Simple line icons, one colour, so each situation is recognisable at a glance. */
const CASE_ICON_PATHS: Record<CaseId, string[]> = {
  // padlock, opened
  hacked: ['M7 11V7a5 5 0 0 1 9.6-1.9', 'M5 11h14v10H5z', 'M12 15v2'],
  // warning triangle
  threat: ['M12 3l10 18H2z', 'M12 10v5', 'M12 18h.01'],
  // speech bubble with a cross
  silence: ['M4 5h16v11H9l-5 4z', 'M10 8.5l4 4', 'M14 8.5l-4 4'],
  // phone held by someone else: phone + small person
  partner: ['M8 3h8v18H8z', 'M11 18h2', 'M19 9a2 2 0 1 0 0-.01', 'M16.5 15a2.5 2.5 0 0 1 5 0'],
  // picture frame with a spark (fake / AI image)
  deepfake: ['M3 5h18v14H3z', 'M3 16l5-5 4 4 3-3 6 6', 'M16 8.5l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8z'],
  // location pin
  tracking: ['M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z', 'M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'],
  // house
  doxx: ['M3 11l9-7 9 7', 'M5 10v10h14V10', 'M10 20v-5h4v5'],
  // stacked messages
  messages: ['M3 4h13v9H7l-4 3z', 'M8 16v1h9l4 3V8h-2'],
};

function CaseIcon({ id }: { id: CaseId }) {
  return (
    <svg className="caserow-ic" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {CASE_ICON_PATHS[id].map((d) => <path key={d} d={d} />)}
    </svg>
  );
}

/** One-time notice and any waiting delete. */
function Notices() {
  const { t, flow, set } = useSafety();
  const [cfg, setCfg] = useState<{ delAt?: number } | null>(null);
  useEffect(() => {
    loadConfig().then((c) => setCfg(c ?? null));
  }, []);
  useEffect(() => {
    if (!flow.notice) return;
    const id = setTimeout(() => set({ notice: null }), 6000);
    return () => clearTimeout(id);
  }, [flow.notice, set]);
  return (
    <>
      {flow.notice && <Card tone="ok">{t(flow.notice)}</Card>}
      {cfg?.delAt && <Card tone="warn">{t('delWait').replace('{d}', new Date(cfg.delAt).toLocaleString())}</Card>}
    </>
  );
}

export function Question() {
  const { t, tx, go, flow } = useSafety();
  const c = caseById(flow.caseId!);
  const qs = c.questions;
  const q = qs[flow.qi];
  useSay(q ?? null);

  useEffect(() => {
    if (!q) go('result');
  }, [q, go]);
  if (!q) return null;

  const suggested = flow.sug[q.k];
  const current = flow.ans[q.k] ?? suggested;

  const answer = (a: Answer) => {
    const ans = { ...flow.ans, [q.k]: a };
    const patch = { ans, ...(q.k === 'safety' ? { danger: a !== 'no' } : {}) }; // "Not sure" counts as yes for safety
    if (flow.returnToResult) return go('result', { ...patch, returnToResult: false });
    const next = flow.qi + 1;
    if (next >= qs.length) go('result', patch);
    else go('q', { ...patch, qi: next });
  };

  return (
    <>
      <BackButton onClick={() => (flow.qi > 0 ? go('q', { qi: flow.qi - 1 }) : go('home'))} />
      <div className="casetag"><span aria-hidden="true">{c.icon}</span> {tx(c.short)}</div>
      <Progress i={flow.qi + 1} n={qs.length} />
      <p className="q" id="qtext">{tx(q)}</p>
      {suggested && !flow.ans[q.k] && <div className="sug">💡 {t('suggested')}: {t(suggested)}</div>}
      <div className="yn" role="group" aria-labelledby="qtext">
        {(['yes', 'no', 'ns'] as const).map((a) => (
          <button type="button" key={a} className={current === a ? 'sel' : ''} onClick={() => answer(a)}>
            {t(a)}
          </button>
        ))}
      </div>
    </>
  );
}

export function Result() {
  const { t, tx, go, set, flow } = useSafety();
  const c = caseById(flow.caseId!);
  const advice = adviceFor(c, flow.ans);
  const reading = c.reading(flow.ans);
  const top = advice.slice(0, 3);
  const rest = advice.slice(3);
  useSay([t('looks'), tx(reading), t('do3'), ...top.map((k) => tx(ADVICE[k]))].join('. '));

  const stepBtn = (k: string, i: number) => (
    <button type="button" key={k} className="step" onClick={() => ADVICE[k].go && go(ADVICE[k].go as Screen)}>
      <b>{i + 1}</b>
      <span>{tx(ADVICE[k])}</span>
    </button>
  );

  return (
    <>
      <BackButton onClick={() => go('q', { qi: c.questions.length - 1 })} />
      <div className="casetag"><span aria-hidden="true">{c.icon}</span> {tx(c.short)}</div>
      <Card tone="ok">
        <h2>{t('looks')}</h2>
        <p className="strong">{tx(reading)}</p>
      </Card>
      <Card>
        <h2>{t('do3')}</h2>
        {top.map(stepBtn)}
        {flow.showMore && rest.map((k, i) => stepBtn(k, i + 3))}
        {rest.length > 0 && (
          <button type="button" className="lnk" onClick={() => set({ showMore: !flow.showMore })}>
            {flow.showMore ? t('less') : t('more')}
          </button>
        )}
      </Card>
      <Card>
        <h2>{t('told')}</h2>
        <p className="mut">{t('tapChange')}</p>
        {c.questions.map((q, i) => {
          const a = flow.ans[q.k];
          if (!a) return null;
          return (
            <button type="button" key={q.k} className="ans" onClick={() => go('q', { qi: i, returnToResult: true })}>
              <span>{tx(q)}</span>
              <span className={`chip c-${a}`}>{t(a)}</span>
            </button>
          );
        })}
      </Card>
      <SupportOrgs caseId={c.id} />
      <button type="button" className="btn pri next-step" onClick={() => go('report', { rep: emptyReport(flow.prefill) })}>
        {t('sendReport')}
      </button>
    </>
  );
}
