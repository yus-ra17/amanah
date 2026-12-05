'use client';

import { useState } from 'react';
import { PLATFORMS, type Answer, type UIKey } from '@/lib/i18n/strings';
import { addItem, itemsOf, type TimeData } from '@/lib/vault';
import { both, type Screen, useSafety, useSay } from '../context';
import { BackButton, Card, CopyTemplate, Pick, SaveButton, SmsButton } from '../ui';

const TOOLS: [Screen, UIKey, string][] = [
  ['proof', 'tProof', '🔒'], ['time', 'tTime', '🗓'], ['stalk', 'tStalk', '👁'], ['reply', 'tReply', '✍'],
  ['tell', 'tTell', '💬'], ['fam', 'tFam', '🏠'], ['code', 'tCode', '🔑'], ['pre', 'tPre', '🛡'],
  ['take', 'tTake', '🚫'], ['lock', 'tLock', '🔐'], ['minor', 'tMinor', '🧒'], ['rights', 'tRights', '⚖'],
];

export function Tools() {
  const { t, go } = useSafety();
  useSay(both('toolsT'));
  return (
    <>
      <BackButton to="home" />
      <h1>{t('toolsT')}</h1>
      {TOOLS.map(([screen, label, icon]) => (
        <button type="button" key={screen} className="tool" onClick={() => go(screen)}>
          <span>{icon} {t(label)}</span>
          <span aria-hidden="true">›</span>
        </button>
      ))}
    </>
  );
}

const Template = ({ k }: { k: UIKey }) => {
  const { t } = useSafety();
  return <div className="tpl">{t(k)}</div>;
};

export function Tell() {
  const { t } = useSafety();
  useSay(both('tellT'));
  return (
    <>
      <BackButton to="tools" />
      <h1>{t('tellT')}</h1>
      <p className="mut">{t('tellWhy')}</p>
      <Template k="tellMsg" />
      <SmsButton body={t('tellMsg')} />
      <p className="mut">{t('smsNote')}</p>
    </>
  );
}

export function Family() {
  const { t, go } = useSafety();
  const [risk, setRisk] = useState<'yes' | 'no' | null>(null);
  useSay(both('famT'));
  return (
    <>
      <BackButton to="tools" />
      <h1>{t('famT')}</h1>
      <p className="mut">{t('famWhy')}</p>
      <p className="q" style={{ fontSize: '1.1rem' }}>{t('famRiskQ')}</p>
      <div className="row">
        {(['yes', 'no'] as const).map((a) => (
          <button type="button" key={a} className={`btn ${risk === a ? 'pri' : 'sec'}`} onClick={() => setRisk(a)}>
            {t(a)}
          </button>
        ))}
      </div>
      {risk === 'yes' && (
        <>
          <Card tone="warn">{t('famRiskYes')}</Card>
          <button type="button" className="btn sec" onClick={() => go('help')}>{t('navHelp')}</button>
        </>
      )}
      {risk === 'no' && (
        <>
          <Template k="famMsg" />
          <SmsButton body={t('famMsg')} />
        </>
      )}
      {risk && (
        <>
          <Template k="elderMsg" />
          <SmsButton body={t('elderMsg')} />
        </>
      )}
      <p className="mut">{t('smsNote')}</p>
    </>
  );
}

export function CodeWord() {
  const { t, session, items, setItems, decoy } = useSafety();
  const codes = itemsOf(items, 'code');
  const saved = codes[codes.length - 1]?.data;
  const [phrase, setPhrase] = useState(saved?.phrase ?? t('codeDefault'));
  const [num, setNum] = useState(saved?.num ?? '');
  useSay(both('codeWhy'));
  return (
    <>
      <BackButton to="tools" />
      <h1>{t('codeT')}</h1>
      <p className="mut">{t('codeWhy')}</p>
      <label className="label" htmlFor="cw-phrase">{t('codePhrase')}</label>
      <input id="cw-phrase" className="inp" value={phrase} onChange={(e) => setPhrase(e.target.value)} />
      <label className="label" htmlFor="cw-num">{t('codeNum')}</label>
      <input id="cw-num" className="inp" inputMode="tel" placeholder="09…" value={num}
        onChange={(e) => setNum(e.target.value.replace(/[^\d+\s-]/g, ''))} />
      <SaveButton
        key={phrase + num}
        label="save"
        onSave={async () => {
          if (session && !decoy) setItems(await addItem(session, 'code', { phrase, num }));
        }}
      />
      <a className="btn pri next-step" href={`sms:${num}?&body=${encodeURIComponent(phrase)}`}>🔑 {t('codeSend')}</a>
      <p className="mut">{t('codeSaveNote')}</p>
    </>
  );
}

export function PreBlock() {
  const { t } = useSafety();
  useSay(both('pre1'));
  return (
    <>
      <BackButton to="tools" />
      <h1>{t('preT')}</h1>
      <Card>
        <p className="strong">{t('pre1')}</p>
        <p>{t('pre2')}</p>
        <p>{t('pre3')}</p>
        <div className="row">
          <a className="chip c-yes" href="https://stopncii.org" target="_blank" rel="noopener noreferrer">StopNCII.org ↗</a>
          <a className="chip c-yes" href="https://takeitdown.ncmec.org" target="_blank" rel="noopener noreferrer">Take It Down ↗</a>
        </div>
      </Card>
      <Card tone="warn">{t('pre4')}</Card>
    </>
  );
}

export function TakeDown() {
  const { t } = useSafety();
  useSay(both('take1'));
  return (
    <>
      <BackButton to="tools" />
      <h1>{t('takeT')}</h1>
      <Card>
        <p className="strong">{t('take1')}</p>
        <p>{t('takeTg')}</p>
        <p>{t('takeFb')}</p>
        <p>{t('takeTt')}</p>
      </Card>
      <p className="mut">{t('takeWord')}</p>
      <CopyTemplate k="takeMsg" />
      <Card tone="warn">{t('take2')}</Card>
    </>
  );
}

export function LockDown() {
  const { t } = useSafety();
  const [done, setDone] = useState<Record<string, boolean>>({});
  useSay(both('lockT'));
  return (
    <>
      <BackButton to="tools" />
      <h1>{t('lockT')}</h1>
      {(['l1', 'l2', 'l3', 'l4', 'l5'] as const).map((k) => (
        <label key={k} className="ans">
          <span>{t(k)}</span>
          <input type="checkbox" style={{ width: 26, height: 26, flex: 'none' }} checked={!!done[k]}
            onChange={(e) => setDone({ ...done, [k]: e.target.checked })} />
        </label>
      ))}
    </>
  );
}

export function Minor() {
  const { t } = useSafety();
  useSay(both('minor1'));
  return (
    <>
      <BackButton to="tools" />
      <h1>{t('minorT')}</h1>
      <Card tone="ok"><p style={{ fontWeight: 800 }}>{t('minor1')}</p></Card>
      <Card>
        <p>{t('minor2')}</p>
        <p>{t('minor3')}</p>
      </Card>
    </>
  );
}

export function Stalking() {
  const { t } = useSafety();
  const [ans, setAns] = useState<Record<string, Answer>>({});
  useSay(both('stalkT'));
  return (
    <>
      <BackButton to="tools" />
      <h1>{t('stalkT')}</h1>
      {(['s1', 's2', 's3', 's4'] as const).map((k, i) => (
        <Card key={k}>
          <p className="strong">{t(k)}</p>
          <div className="row">
            {(['yes', 'no', 'ns'] as const).map((a) => (
              <button type="button" key={a} className={`btn ${ans[k] === a ? 'pri' : 'sec'}`}
                style={{ minHeight: 52, fontSize: '.9rem' }} onClick={() => setAns({ ...ans, [k]: a })}>
                {t(a)}
              </button>
            ))}
          </div>
          {ans[k] && ans[k] !== 'no' && (
            <p style={{ fontWeight: 700, color: 'var(--ok)' }}>→ {t(`sa${i + 1}` as UIKey)}</p>
          )}
        </Card>
      ))}
      <Card tone="warn">{t('stalkNote')}</Card>
    </>
  );
}

export function Reply() {
  const { t } = useSafety();
  useSay(both('replyBest'));
  return (
    <>
      <BackButton to="tools" />
      <h1>{t('replyT')}</h1>
      <Card tone="ok"><p style={{ fontWeight: 800 }}>{t('replyBest')}</p></Card>
      <p className="mut">{t('replyIf')}</p>
      <CopyTemplate k="rp1" />
      <CopyTemplate k="rp2" />
      <CopyTemplate k="rp3" />
      <p className="mut">⚠ {t('rp3w')}</p>
      <Card tone="red">{t('replyRules')}</Card>
      <p className="mut">{t('replyPolice')}</p>
    </>
  );
}

const WANT_KEYS: UIKey[] = ['wMoney', 'wMarry', 'wPhotos', 'wOther'];
const newEntry = (): TimeData => ({ date: new Date().toISOString().slice(0, 10), plat: '', said: '', want: '' });

export function Timeline() {
  const { t, session, items, setItems, decoy } = useSafety();
  const [f, setF] = useState<TimeData>(newEntry);
  useSay(both('timeWhy'));
  const entries = [...itemsOf(items, 'time')].sort((a, b) => b.data.date.localeCompare(a.data.date));

  const add = async () => {
    if (!f.said.trim() || !session) return;
    if (!decoy) setItems(await addItem(session, 'time', { ...f, said: f.said.trim() }));
    setF(newEntry());
  };

  return (
    <>
      <BackButton to="tools" />
      <h1>{t('timeT')}</h1>
      <p className="mut">{t('timeWhy')}</p>
      <div className="card list">
        {entries.length === 0 && <div className="mut">{t('timeEmpty')}</div>}
        {entries.map((i) => (
          <div key={i.id}>
            <b>{i.data.date} · {i.data.plat || '-'}</b>
            <br />
            {i.data.said}
            {i.data.want ? ` → ${t(i.data.want as UIKey)}` : ''}
          </div>
        ))}
      </div>
      <label className="label" htmlFor="tl-date">{t('timeDate')}</label>
      <input id="tl-date" className="inp" type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />
      <span className="label">{t('timePlat')}</span>
      <Pick options={PLATFORMS.map((p) => ({ value: p, label: p }))} value={f.plat} onChange={(plat) => setF({ ...f, plat })} />
      <label className="label" htmlFor="tl-said">{t('timeSaid')}</label>
      <input id="tl-said" className="inp" maxLength={140} value={f.said} onChange={(e) => setF({ ...f, said: e.target.value })} />
      <span className="label">{t('timeWant')}</span>
      <Pick options={WANT_KEYS.map((k) => ({ value: k as string, label: t(k) }))} value={f.want} onChange={(want) => setF({ ...f, want })} />
      <button type="button" className="btn pri" onClick={add}>{t('timeAdd')}</button>
    </>
  );
}
