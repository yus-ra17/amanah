'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { loadConfig } from '@/lib/vault';
import { ADV, LABEL, UI, type Answer, type Box } from '@/lib/i18n/strings';
import { adviceFor, questionsFor, readingFor } from '@/lib/triage';
import { both, emptyReport, type Screen, useSafety, useSay } from '../context';
import { BackButton, Card, Progress, SignLanguage } from '../ui';

const ICONS: Record<Box, ReactNode> = {
  A: (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="14" y="4" width="20" height="36" rx="4" fill="#3346c7" />
      <rect x="17" y="9" width="14" height="22" rx="2" fill="#e9ecfb" />
      <path d="M8 30c4 0 8 3 10 8h12c2-6 6-10 10-12" fill="none" stroke="#1c2230" strokeWidth="3" strokeLinecap="round" />
    </svg>
  ),
  B: (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="12" y="4" width="24" height="40" rx="5" fill="#1c2230" />
      <rect x="15" y="9" width="18" height="28" rx="2" fill="#e9ecfb" />
      <path d="M24 9l-4 9 6 3-5 10" fill="none" stroke="#c62828" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  ),
  C: (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="20" fill="#e9ecfb" />
      <path d="M18 18a6 6 0 1 1 9 5c-2 1-3 2-3 5" fill="none" stroke="#3346c7" strokeWidth="4" strokeLinecap="round" />
      <circle cx="24" cy="35" r="2.6" fill="#3346c7" />
    </svg>
  ),
};

/** Starts one of the three guided paths, optionally with answers suggested by the message checker. */
export function useStartBox() {
  const { go } = useSafety();
  return (box: Box, sug: Record<string, Answer> = {}) =>
    go(box === 'A' ? 'pressure' : 'q', { box, ans: {}, qi: 0, showMore: false, sug });
}

export function Home() {
  const { t, go, decoy } = useSafety();
  const startBox = useStartBox();
  useSay({
    en: [UI.en.home, UI.en.boxA, UI.en.boxB, UI.en.boxC].join(' '),
    am: [UI.am.home, UI.am.boxA, UI.am.boxB, UI.am.boxC].join(' '),
  });
  return (
    <>
      <h1>{t('home')}</h1>
      <p className="mut">{t('homeSub')}</p>
      {!decoy && <PendingDelete />}
      {(['A', 'B', 'C'] as const).map((b) => (
        <button type="button" key={b} className="box" onClick={() => startBox(b)}>
          {ICONS[b]}
          <span>{t(`box${b}`)}</span>
        </button>
      ))}
      <div className="nav3">
        <button type="button" onClick={() => go('det')}>🔍 {t('navCheck')}</button>
        <button type="button" onClick={() => go('help')}>☎ {t('navHelp')}</button>
        <button type="button" onClick={() => go('tools')}>🧰 {t('navTools')}</button>
      </div>
    </>
  );
}

/** Shows a warning when a delayed delete is waiting. */
function PendingDelete() {
  const { t } = useSafety();
  const [at, setAt] = useState<number | null>(null);
  useEffect(() => {
    loadConfig().then((c) => setAt(c?.delAt ?? null));
  }, []);
  if (!at) return null;
  return <Card tone="warn">{t('delWait').replace('{d}', new Date(at).toLocaleString())}</Card>;
}

export function Pressure() {
  const { t, go } = useSafety();
  useSay(both('pressure'));
  return (
    <>
      <BackButton to="home" />
      <Card>
        <p style={{ fontSize: '1.25rem', fontWeight: 800, lineHeight: 1.35 }}>{t('pressure')}</p>
      </Card>
      <button type="button" className="btn pri next-step" onClick={() => go('q')}>
        {t('cont')}
      </button>
    </>
  );
}

export function Question() {
  const { t, tx, go, flow } = useSafety();
  const box = flow.box!;
  const qs = questionsFor(box, flow.ans);
  const q = qs[flow.qi];
  useSay(q ? { en: q.en, am: q.am } : null);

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
    if (next >= questionsFor(box, ans).length) go('result', patch);
    else go('q', { ...patch, qi: next });
  };

  const back = () =>
    flow.qi > 0 ? go('q', { qi: flow.qi - 1 }) : go(box === 'A' ? 'pressure' : 'home');

  return (
    <>
      <BackButton onClick={back} />
      <Progress i={flow.qi + 1} n={qs.length} />
      <p className="q" id="qtext">{tx(q)}</p>
      {suggested && !flow.ans[q.k] && (
        <div className="sug">💡 {t('suggested')}: {t(suggested)}</div>
      )}
      <div className="yn" role="group" aria-labelledby="qtext">
        {(['yes', 'no', 'ns'] as const).map((a) => (
          <button type="button" key={a} className={current === a ? 'sel' : ''} onClick={() => answer(a)}>
            {t(a)}
          </button>
        ))}
      </div>
      <SignLanguage />
    </>
  );
}

export function Result() {
  const { t, tx, go, set, flow } = useSafety();
  const box = flow.box!;
  const qs = questionsFor(box, flow.ans);
  const advice = adviceFor(box, flow.ans);
  const reading = readingFor(box, flow.ans);
  const top = advice.slice(0, 3);
  const rest = advice.slice(3);
  useSay({
    en: [UI.en.looks, reading.en, UI.en.do3, ...top.map((k) => ADV[k].en)].join('. '),
    am: [UI.am.looks, reading.am, UI.am.do3, ...top.map((k) => ADV[k].am)].join('። '),
  });

  const stepBtn = (k: string, i: number) => (
    <button type="button" key={k} className="step" onClick={() => ADV[k].go && go(ADV[k].go as Screen)}>
      <b>{i + 1}</b>
      <span>{tx(ADV[k])}</span>
    </button>
  );

  return (
    <>
      <BackButton onClick={() => go('q', { qi: qs.length - 1 })} />
      <Card>
        <h2>{t('told')}</h2>
        <p className="mut">{t('tapChange')}</p>
        {qs.map((q, i) => {
          const a = flow.ans[q.k];
          if (!a) return null;
          return (
            <button type="button" key={q.k} className="ans" onClick={() => go('q', { qi: i, returnToResult: true })}>
              <span>{tx(LABEL[q.k])}</span>
              <span className={`chip c-${a}`}>{t(a)}</span>
            </button>
          );
        })}
      </Card>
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
      <button type="button" className="btn pri next-step" onClick={() => go('r1', { rep: emptyReport(flow.prefill) })}>
        {t('sendReport')}
      </button>
    </>
  );
}
