'use client';

import { useState } from 'react';
import { downloadBackup } from '@/lib/api-client';
import { createDefaultVault, isBackupFile, openBackup, type BackupFile } from '@/lib/vault';
import { both, useSafety, useSay } from '../context';
import { BackButton, Card } from '../ui';

/** Restore from a backup. The restored space still opens with 1234. */
export function Restore() {
  const { t, go, setSession } = useSafety();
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
      setSession(await createDefaultVault(source));
      setState({ tone: 'ok', text: t('rsOk').replace('{n}', String(backup.items.length)) });
      setTimeout(() => go('proof'), 900);
    } catch {
      setState({ tone: 'red', text: t('rsBad') });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <BackButton to="proof" />
      <h1>{t('rsT')}</h1>
      <input className="inp" autoComplete="off" placeholder="XXXX-XXXX-XXXX" aria-label={t('rsCode')}
        style={{ textTransform: 'uppercase' }} value={code} onChange={(e) => setCode(e.target.value)} />
      <label className="label" htmlFor="rs-file">{t('rsFile')}</label>
      <input id="rs-file" type="file" accept=".tilf,.amanah,application/json,application/octet-stream"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      {state && <Card tone={state.tone}>{state.text}</Card>}
      <button type="button" className="btn pri" disabled={busy || !code.trim()} onClick={restore}>
        {busy ? t('wait') : t('rsGo')}
      </button>
    </>
  );
}
