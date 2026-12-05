'use client';
import { contactsFor, ct } from '@/lib/consult';

import { useEffect, useState, type PointerEvent } from 'react';
import { ADVICE, adviceFor, caseById, CASES, type CaseId } from '@/lib/cases';
import type { Answer } from '@/lib/i18n/strings';
import { loadConfig } from '@/lib/vault';
import { emptyReport, type Screen, useSafety, useSay } from '../context';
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
      <div className="cases">
        {CASES.map((c, i) => (
          <div key={c.id} className="casewrap" style={{ ['--i' as string]: i, ['--hue' as string]: c.hue }}>
          <button
            type="button"
            className="casecard"
            style={{ ['--i' as string]: i, ['--hue' as string]: c.hue }}
            onClick={() => startCase(c.id)}
            onPointerMove={followPointer}
            onPointerLeave={resetPointer}
          >
            <span className="casenum" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <span className="caseicon" aria-hidden="true">{c.icon}</span>
            <span className="casetxt">{tx(c.title)}</span>
            <span className="casego" aria-hidden="true">→</span>
          </button>
          <div className="consult">
            <span className="consultT">💬 {ct('consult', lang)}</span>
            {contactsFor(c.id, lang).map((k) => (
              <div key={k.name} className="consultRow">
                <span className="consultName">{k.name}{k.note && <small> · {k.note}</small>}</span>
                <span className="consultBtns">
                  <a href={`tel:${k.number}`} aria-label={`${ct('call', lang)} ${k.number}`}>📞 {k.number}</a>
                  {k.sms && <a href={`sms:${k.number}`} aria-label={`${ct('sms', lang)} ${k.number}`}>✉</a>}
                </span>
              </div>
            ))}
          </div>
          </div>
        ))}
      </div>
      <div className="nav3">
        <button type="button" onClick={() => go('det')}>🔍 {t('navCheck')}</button>
        <button type="button" onClick={() => go('help')}>☎ {t('navHelp')}</button>
        <button type="button" onClick={() => go('tools')}>🧰 {t('navTools')}</button>
      </div>
    </>
  );
}

/** Soft glow and a gentle tilt that follow the pointer (mouse or pen; touch just taps). */
function followPointer(e: PointerEvent<HTMLElement>) {
  if (e.pointerType === 'touch') return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  el.style.setProperty('--mx', `${x * 100}%`);
  el.style.setProperty('--my', `${y * 100}%`);
  el.style.setProperty('--rx', `${(0.5 - y) * 6}deg`);
  el.style.setProperty('--ry', `${(x - 0.5) * 8}deg`);
}
function resetPointer(e: PointerEvent<HTMLElement>) {
  ['--rx', '--ry'].forEach((p) => e.currentTarget.style.setProperty(p, '0deg'));
}

/** One-time notice, the 1234 reminder, and any waiting delete. */
function Notices() {
  const { t, go, flow, set } = useSafety();
  const [cfg, setCfg] = useState<{ delAt?: number; defaultPin?: boolean } | null>(null);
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
      {cfg?.defaultPin && (
        <Card tone="warn">
          <p>{t('defaultPinWarn')}</p>
          <button type="button" className="btn sec" onClick={() => go('su2', { pins: {}, restore: null })}>🔑 {t('tPin')}</button>
        </Card>
      )}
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
      <button type="button" className="btn pri next-step" onClick={() => go('report', { rep: emptyReport(flow.prefill) })}>
        {t('sendReport')}
      </button>
    </>
  );
}
