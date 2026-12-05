'use client';

import { useEffect, useRef, useState } from 'react';
import { downloadBackup } from '@/lib/api-client';
import type { UIKey } from '@/lib/i18n/strings';
import { isBackupFile, openBackup, pinAllowed, setupVault, type BackupFile } from '@/lib/vault';
import { both, type Flow, useSafety, useSay } from '../context';
import { BackButton, Card } from '../ui';
import { useStartBox } from './Triage';

export function Welcome() {
  const { t, go, exit } = useSafety();
  useSay(both('su1'));
  return (
    <>
      <h1>{t('su1T')}</h1>
      <Card>
        <p>{t('su1')}</p>
        <p style={{ fontWeight: 800 }}>{t('su1alone')}</p>
      </Card>
      <button type="button" className="btn pri next-step" onClick={() => go('su2', { pins: {} })}>{t('cont')}</button>
      <button type="button" className="btn sec" onClick={() => go('rs')}>{t('su1b')}</button>
      <button type="button" className="lnk" onClick={exit}>{t('su1skip')}</button>
    </>
  );
}

function PinStep({ k, slot, optional, onDone }: {
  k: 'su2' | 'su3' | 'su4';
  slot: keyof Flow['pins'];
  optional?: boolean;
  onDone: (pins: Flow['pins']) => void;
}) {
  const { t, flow } = useSafety();
  const [pin, setPin] = useState('');
  const [bad, setBad] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  useSay(both(k));
  useEffect(() => {
    ref.current?.focus();
  }, [k]);

  const next = () => {
    const others = Object.values(flow.pins).filter(Boolean) as string[];
    if (!pinAllowed(pin, others)) return setBad(true);
    setPin('');
    setBad(false);
    onDone({ ...flow.pins, [slot]: pin });
  };

  return (
    <>
      <h1>{t(`${k}T` as UIKey)}</h1>
      <p className="mut">{t(k)}</p>
      <input ref={ref} className="inp pin" type="password" inputMode="numeric" maxLength={8} autoComplete="off"
        aria-label={t(`${k}T` as UIKey)} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
        onKeyDown={(e) => e.key === 'Enter' && next()} />
      {bad && <p className="card warn">{t('pinBad')}</p>}
      <button type="button" className="btn pri next-step" onClick={next}>{t('cont')}</button>
      {optional && <button type="button" className="btn sec" onClick={() => onDone(flow.pins)}>{t('skip')}</button>}
    </>
  );
}

function useFinishSetup() {
  const { flow, go, setSession, t } = useSafety();
  const startBox = useStartBox();
  const [busy, setBusy] = useState(false);
  const finish = async (pins: Flow['pins']) => {
    if (busy || !pins.pin || !pins.duress) return;
    setBusy(true);
    const { session, code } = await setupVault(
      { pin: pins.pin, duress: pins.duress, del: pins.del },
      flow.restore ?? undefined,
    );
    setSession(session);
    if (code) go('su5', { pins: {}, restore: null, code });
    else if (flow.entryBox) startBox(flow.entryBox);
    else go('home', { pins: {}, restore: null });
  };
  return { finish, busy, wait: t('wait') };
}

export function ChoosePin() {
  const { go } = useSafety();
  return <PinStep k="su2" slot="pin" onDone={(pins) => go('su3', { pins })} />;
}

export function ChooseDuress() {
  const { go } = useSafety();
  return <PinStep k="su3" slot="duress" onDone={(pins) => go('su4', { pins })} />;
}

export function ChooseDelete() {
  const { finish, busy, wait } = useFinishSetup();
  if (busy) return <p className="mut">{wait}</p>;
  return <PinStep k="su4" slot="del" optional onDone={finish} />;
}

export function RecoveryCode() {
  const { t, go, flow } = useSafety();
  const startBox = useStartBox();
  useSay(both('su5'));
  return (
    <>
      <h1>{t('su5T')}</h1>
      <p className="mut">{t('su5')}</p>
      <div className="code" data-allowcopy="">{flow.code}</div>
      <button
        type="button"
        className="btn pri next-step"
        onClick={() => (flow.entryBox ? startBox(flow.entryBox) : go('home', { code: null }))}
      >
        {t('su5b')}
      </button>
    </>
  );
}

export function Restore() {
  const { t, go } = useSafety();
  const [code, setCode] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [state, setState] = useState<{ tone: 'ok' | 'red'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  useSay(both('rsT'));

  const restore = async () => {
    setBusy(true);
    setState(null);
    try {
      let backup: BackupFile | null = null;
      if (file) {
        try {
          const parsed: unknown = JSON.parse(await file.text());
          if (isBackupFile(parsed)) backup = parsed;
        } catch {
          /* not a backup file */
        }
      } else {
        backup = await downloadBackup(code);
      }
      if (!backup) throw new Error('missing');
      const source = await openBackup(code, backup);
      setState({ tone: 'ok', text: t('rsOk').replace('{n}', String(backup.items.length)) });
      setTimeout(() => go('su2', { pins: {}, restore: source }), 900);
    } catch {
      setState({ tone: 'red', text: t('rsBad') });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <BackButton to="su1" />
      <h1>{t('rsT')}</h1>
      <input className="inp" autoComplete="off" placeholder="XXXX-XXXX-XXXX" aria-label={t('rsCode')}
        style={{ textTransform: 'uppercase' }} value={code} onChange={(e) => setCode(e.target.value)} />
      <label className="label" htmlFor="rs-file">{t('rsFile')}</label>
      <input id="rs-file" type="file" accept=".tilf,application/json,application/octet-stream"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      {state && <Card tone={state.tone}>{state.text}</Card>}
      <button type="button" className="btn pri" disabled={busy || !code.trim()} onClick={restore}>
        {busy ? t('wait') : t('rsGo')}
      </button>
    </>
  );
}
