'use client';

import { useEffect, useState } from 'react';
import { uploadBackup } from '@/lib/api-client';
import { shrinkImage } from '@/lib/image';
import type { UIKey } from '@/lib/i18n/strings';
import {
  addItem,
  buildBackup,
  cancelDelete,
  itemsOf,
  loadConfig,
  markBackup,
  openBackup,
  scheduleDelete,
  type VaultConfig,
} from '@/lib/vault';
import { both, useSafety, useSay } from '../context';
import { BackButton, Card } from '../ui';

export function Proof() {
  const { t, go, session, items, setItems, decoy } = useSafety();
  const [cfg, setCfg] = useState<VaultConfig | null>(null);
  const refresh = () => loadConfig().then((c) => setCfg(c ?? null));
  useEffect(() => {
    refresh();
  }, []);
  useSay(both('proofT'));

  const proof = [...itemsOf(items, 'proof')].reverse();
  const logs = [...itemsOf(items, 'log')].reverse();

  const addProof = async (file: File | undefined) => {
    if (!file || !session || decoy) return;
    const img = await shrinkImage(file);
    if (img) setItems(await addItem(session, 'proof', { img }));
  };

  return (
    <>
      <BackButton to="tools" />
      <h1>{t('proofT')}</h1>
      <div className="card list">
        {proof.length === 0 && <div className="mut">{t('proofEmpty')}</div>}
        {proof.map((i) => (
          <div key={i.id}>
            <span className="mut">{new Date(i.time).toLocaleString()} · {i.hash.slice(0, 12)}…</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {i.data.img && <img src={i.data.img} alt="" className="thumb" />}
            {i.data.note && <p>{i.data.note}</p>}
          </div>
        ))}
      </div>
      <input type="file" accept="image/*" className="sr" id="pf" onChange={(e) => addProof(e.target.files?.[0])} />
      <label htmlFor="pf" className="btn pri" role="button">➕ {t('proofAdd')}</label>

      <div className="card list">
        <h2>{t('logT')}</h2>
        {logs.length === 0 && <div className="mut">{t('logEmpty')}</div>}
        {logs.map((i) => (
          <div key={i.id}>
            <b>{new Date(i.time).toLocaleString()}</b> → {i.data.to} ·{' '}
            {[i.data.category, i.data.num, i.data.user, i.data.plat].filter(Boolean).join(', ')} · {i.data.via}
          </div>
        ))}
      </div>

      {!decoy && itemsOf(items, 'recovery').length > 0 && (
        <Card>
          <p className="mut">{t('rcShow')}</p>
          <div className="code" data-allowcopy="">{itemsOf(items, 'recovery')[0].data.code}</div>
        </Card>
      )}
      {!decoy && <Backup cfg={cfg} onDone={refresh} />}
      {!decoy && (
        <button type="button" className="btn sec" onClick={() => go('rs')}>{t('su1b')}</button>
      )}
      {decoy ? <DecoyDelete /> : <Delete cfg={cfg} onChange={refresh} />}
    </>
  );
}

function Backup({ cfg, onDone }: { cfg: VaultConfig | null; onDone: () => void }) {
  const { t } = useSafety();
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState<{ tone: 'ok' | 'red' | 'warn'; k: UIKey } | null>(null);
  const [busy, setBusy] = useState(false);

  const saveFile = async () => {
    const backup = await buildBackup();
    const blob = new Blob([JSON.stringify(backup)], { type: 'application/octet-stream' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `tilf-${new Date().toISOString().slice(0, 10)}.tilf`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
    await markBackup('bkFile');
    onDone();
  };

  const saveOnline = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const backup = await buildBackup();
      try {
        await openBackup(code, backup); // proves the code is hers before uploading
      } catch {
        return setMsg({ tone: 'red', k: 'bkBadCode' });
      }
      const res = await uploadBackup(code, backup);
      if (res === 'ok') {
        await markBackup('bkOnline');
        setCode('');
        setMsg({ tone: 'ok', k: 'bkDone' });
        onDone();
      } else setMsg({ tone: res === 'tooBig' ? 'warn' : 'red', k: res === 'tooBig' ? 'bkTooBig' : 'bkFail' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <h2>{t('bkT')}</h2>
      <p className="mut">{t('bkWhy')}</p>
      <p className="mut">
        {cfg?.bk
          ? t('bkLast').replace('{d}', new Date(cfg.bk.at).toLocaleString()).replace('{w}', t(cfg.bk.where))
          : t('bkNone')}
      </p>
      <p className="mut">{t('bkFileH')}</p>
      <button type="button" className="btn sec" onClick={saveFile}>💾 {t('bkFile')}</button>
      <p className="mut">{t('bkOnlineH')} {t('bkCode')}</p>
      <input className="inp" autoComplete="off" placeholder="XXXX-XXXX-XXXX" aria-label={t('rsCode')}
        style={{ textTransform: 'uppercase' }} value={code} onChange={(e) => setCode(e.target.value)} />
      <button type="button" className="btn sec" disabled={busy || code.replace(/[^a-z0-9]/gi, '').length < 12} onClick={saveOnline}>
        ☁ {busy ? t('wait') : t('bkOnline')}
      </button>
      {msg && <Card tone={msg.tone}>{t(msg.k)}</Card>}
    </Card>
  );
}

function Delete({ cfg, onChange }: { cfg: VaultConfig | null; onChange: () => void }) {
  const { t } = useSafety();
  const [pin, setPin] = useState('');
  const [bad, setBad] = useState(false);

  if (cfg?.delAt) {
    return (
      <Card>
        <h2>{t('delT')}</h2>
        <Card tone="warn">{t('delWait').replace('{d}', new Date(cfg.delAt).toLocaleString())}</Card>
        <button type="button" className="btn sec" onClick={async () => { await cancelDelete(); onChange(); }}>
          {t('delCancel')}
        </button>
      </Card>
    );
  }
  return (
    <Card>
      <h2>{t('delT')}</h2>
      <p className="mut">{t('delWhy')}</p>
      {cfg && !cfg.wrapX ? (
        <p className="mut">{t('delSet')}</p>
      ) : (
        <>
          <input className="inp" type="password" inputMode="numeric" maxLength={8} autoComplete="off"
            aria-label={t('delPin')} placeholder={t('delPin')} value={pin} onChange={(e) => setPin(e.target.value)} />
          {bad && <p className="mut">{t('delBad')}</p>}
          <button
            type="button"
            className="btn sec"
            onClick={async () => {
              const ok = await scheduleDelete(pin);
              setBad(!ok);
              setPin('');
              if (ok) onChange();
            }}
          >
            {t('delBtn')}
          </button>
        </>
      )}
    </Card>
  );
}

/** In the decoy, delete looks normal but does nothing. */
function DecoyDelete() {
  const { t } = useSafety();
  const [pin, setPin] = useState('');
  return (
    <Card>
      <h2>{t('delT')}</h2>
      <p className="mut">{t('delWhy')}</p>
      <input className="inp" type="password" inputMode="numeric" maxLength={8} aria-label={t('delPin')}
        placeholder={t('delPin')} value={pin} onChange={(e) => setPin(e.target.value)} />
      <button type="button" className="btn sec" onClick={() => setPin('')}>{t('delBtn')}</button>
    </Card>
  );
}
