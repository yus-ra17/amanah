'use client';

import { useMemo, useState } from 'react';
import { detect } from '@/lib/detect';
import { SAMPLES, type Answer, type UIKey } from '@/lib/i18n/strings';
import { addItem } from '@/lib/vault';
import { both, emptyReport, useSafety, useSay } from '../context';
import { BackButton, Card, SaveButton } from '../ui';
import type { CaseId } from '@/lib/cases';
import { useStartCase } from './Triage';

/** Which of the 8 cards a detected message points to. */
const CASE_FOR: Record<string, CaseId> = {
  detBlack: 'threat', detBluff: 'threat', detStalk: 'tracking', detSex: 'messages', detNone: 'messages',
};

export function Detector() {
  const { t, go, set, flow, decoy, session, setItems } = useSafety();
  const startCase = useStartCase();
  const [draft, setDraft] = useState(flow.detText);
  const text = flow.detText;
  const d = useMemo(() => (text.trim() ? detect(text) : null), [text]);
  useSay(both(d ? d.sum : 'detT'));

  const run = (value = draft) => {
    setDraft(value);
    const found = value.trim() ? detect(value) : null;
    set({
      detText: value,
      prefill: found
        ? {
            num: found.nums[0] ?? '',
            user: found.users[0] ?? '',
            plat: found.links.some((l) => /t\.me/i.test(l)) ? 'Telegram' : '',
          }
        : null,
    });
  };

  const suggestions = (): Record<string, Answer> => {
    if (!d) return {};
    const s: Record<string, Answer> = {};
    if (d.cats.includes('money')) s.money = 'yes';
    if (d.cats.includes('marriage')) s.marry = 'yes';
    if (d.cats.includes('sexual')) s.more = 'yes';
    if (d.cats.includes('deadline')) Object.assign(s, { deadline: 'yes', rush: 'yes' });
    if (d.links.length) s.link = 'yes';
    return s;
  };

  return (
    <>
      <BackButton to="home" />
      <h1>{t('detT')}</h1>
      <p className="mut">{t('detH')}</p>
      <textarea
        className="inp"
        aria-label={t('detT')}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onPaste={(e) => {
          const pasted = e.clipboardData.getData('text');
          if (pasted && !draft) {
            e.preventDefault();
            run(pasted);
          }
        }}
      />
      <p className="mut">{t('samples')}</p>
      <div className="pick">
        {SAMPLES.map((s) => (
          <button type="button" key={s.t} onClick={() => run(s.t)}>{s.l}</button>
        ))}
      </div>
      <button type="button" className="btn pri" onClick={() => run()}>{t('detBtn')}</button>

      {d && (
        <>
          {d.care && (
            <Card tone="red">
              <p style={{ fontWeight: 800 }}>{t('care')}</p>
              <button type="button" className="btn pri" onClick={() => go('help')}>{t('navHelp')}</button>
            </Card>
          )}
          <Card tone={d.sum === 'detNone' ? undefined : 'ok'}>
            <p style={{ fontWeight: 800, fontSize: '1.1rem' }}>{t(d.sum)}</p>
            {d.cats.length > 0 && (
              <div className="row">
                {d.cats.map((c) => <span key={c} className="chip c-yes">{t(`cat${c}` as UIKey)}</span>)}
              </div>
            )}
          </Card>

          {(d.next === 'A' || d.next === 'C') && (
            <button type="button" className="btn pri next-step" onClick={() => startCase(CASE_FOR[d.sum], suggestions())}>
              {t(d.next === 'A' ? 'startA' : 'startC')}
            </button>
          )}
          {d.next === 'stalk' && (
            <button type="button" className="btn pri next-step" onClick={() => go('stalk')}>{t('startStalk')}</button>
          )}
          {d.next === 'reply' && (
            <button type="button" className="btn pri next-step" onClick={() => go('reply')}>{t('tReply')}</button>
          )}

          {d.links.length > 0 && <Card tone="warn">⚠ {t('linkWarn')} ({d.links.join(', ')})</Card>}

          {(d.nums.length > 0 || d.users.length > 0) && (
            <Card>
              <p><b>{t('found')} </b>{[...d.nums, ...d.users].join(', ')}</p>
              <button type="button" className="btn sec" onClick={() => go('report', { caseId: CASE_FOR[d.sum], ans: {}, rep: emptyReport(flow.prefill) })}>
                {t('useInReport')}
              </button>
            </Card>
          )}

          {!decoy && session && (
            <SaveButton
              key={text}
              label="detSaved"
              onSave={async () => setItems(await addItem(session, 'proof', { note: text }))}
            />
          )}
        </>
      )}
    </>
  );
}
