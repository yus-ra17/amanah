'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { postReport } from '@/lib/api-client';
import { PLATFORMS, UI, type UIKey } from '@/lib/i18n/strings';
import { shrinkImage } from '@/lib/image';
import { addItem, countReport, loadConfig, type ReportPayload } from '@/lib/vault';
import { both, orgName, orgRole, type ReportDraft, type Screen, useSafety, useSay } from '../context';
import { BackButton, Card, Pick, Progress } from '../ui';

const STEPS = 6;

const WANTS: { value: Exclude<ReportDraft['want'], ''>; label: UIKey }[] = [
  { value: 'money', label: 'wMoney' },
  { value: 'marry', label: 'wMarry' },
  { value: 'photos', label: 'wPhotos' },
  { value: 'other', label: 'wOther' },
];

function useRep() {
  const { flow, set } = useSafety();
  const update = (patch: Partial<ReportDraft>) => set({ rep: { ...flow.rep, ...patch } });
  return [flow.rep, update] as const;
}

function Step({
  i,
  title,
  hint,
  children,
  showNav = true,
}: {
  i: number;
  title: UIKey;
  hint?: UIKey;
  children: ReactNode;
  showNav?: boolean;
}) {
  const { t, go, flow } = useSafety();
  useSay(both(title));
  const prev: Screen = i === 1 ? (flow.box ? 'result' : 'home') : (`r${i - 1}` as Screen);
  const next = `r${i + 1}` as Screen;
  return (
    <>
      <BackButton to={prev} />
      <Progress i={i} n={STEPS} label="stepOf" />
      <h1>{t(title)}</h1>
      {hint && <p className="mut">{t(hint)}</p>}
      {children}
      {showNav && (
        <div className="row" style={{ marginTop: 'auto' }}>
          <button type="button" className="btn sec" style={{ flex: 1 }} onClick={() => go(next)}>
            {t('skip')}
          </button>
          <button type="button" className="btn pri next-step" style={{ flex: 2 }} onClick={() => go(next)}>
            {t('next')}
          </button>
        </div>
      )}
    </>
  );
}

const phoneChars = (v: string) => v.replace(/[^\d+\s-]/g, '');

export function R1() {
  const { t } = useSafety();
  const [rep, update] = useRep();
  return (
    <Step i={1} title="r1" hint="r1h">
      <input className="inp" inputMode="tel" autoComplete="off" aria-label={t('r1')} value={rep.num}
        onChange={(e) => update({ num: phoneChars(e.target.value) })} />
    </Step>
  );
}

export function R2() {
  const { t } = useSafety();
  const [rep, update] = useRep();
  return (
    <Step i={2} title="r2" hint="r2h">
      <input className="inp" placeholder="@" autoComplete="off" aria-label={t('r2')} value={rep.user}
        onChange={(e) => update({ user: e.target.value })} />
      <Pick options={PLATFORMS.map((p) => ({ value: p, label: p }))} value={rep.plat} onChange={(plat) => update({ plat })} />
    </Step>
  );
}

export function R3() {
  const { t } = useSafety();
  const [rep, update] = useRep();
  return (
    <Step i={3} title="r3" hint="r3h">
      <input className="inp" autoComplete="off" aria-label={t('r3')} value={rep.name} onChange={(e) => update({ name: e.target.value })} />
    </Step>
  );
}

export function R4() {
  const { t, go, flow } = useSafety();
  return (
    <Step i={4} title="r4" showNav={false}>
      <div className="yn">
        {WANTS.map((w) => (
          <button type="button" key={w.value} className={flow.rep.want === w.value ? 'sel' : ''}
            onClick={() => go('r5', { rep: { ...flow.rep, want: w.value } })}>
            {t(w.label)}
          </button>
        ))}
      </div>
    </Step>
  );
}

export function R5() {
  const { t, decoy } = useSafety();
  const [rep, update] = useRep();
  const pick = (file: File | undefined) => {
    if (!file) return;
    if (rep.img) URL.revokeObjectURL(rep.img);
    update({ img: URL.createObjectURL(file), file });
  };
  return (
    <Step i={5} title="r5" hint="r5h">
      <input type="file" accept="image/*" className="sr" id="shot" onChange={(e) => pick(e.target.files?.[0])} />
      <label htmlFor="shot" className="btn sec" role="button">🖼 {t('pickImg')}</label>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {rep.img && <img src={rep.img} alt="" className="thumb" />}
      {!decoy && (
        <label className="check">
          <input type="checkbox" checked={rep.keep} onChange={(e) => update({ keep: e.target.checked })} />
          {t('keepCopy')}
        </label>
      )}
    </Step>
  );
}

/** The text that goes in an SMS when there is no internet. */
function smsText(rep: ReportDraft): string {
  const want = WANTS.find((w) => w.value === rep.want);
  return [
    'Report (Amanah):',
    rep.num && `Number: ${rep.num}`,
    rep.user && `Username: ${rep.user}`,
    rep.plat && `Platform: ${rep.plat}`,
    rep.name && `Name: ${rep.name}`,
    want && `Wants: ${UI.en[want.label]}`,
    rep.contact !== 'none' && rep.contactNumber && `Contact me by ${rep.contact === 'sms' ? 'SMS' : 'call'}: ${rep.contactNumber}`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function R6() {
  const { t, lang, go, orgs, decoy, session, setItems } = useSafety();
  const [rep, update] = useRep();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<UIKey | null>(null);
  const [online, setOnline] = useState(true);
  useSay(both('r6'));

  useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    sync();
    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);
    return () => {
      window.removeEventListener('online', sync);
      window.removeEventListener('offline', sync);
    };
  }, []);

  const recipients = orgs.filter((o) => o.acceptsReports);
  const org = recipients.find((o) => o.id === rep.to);
  const included = [t('inclHis'), rep.want && t('inclWant'), rep.img && t('inclShot')].filter(Boolean).join(', ');
  const wantsContact = rep.contact !== 'none';

  const finish = (outcome: 'sent' | 'queued') =>
    go(rep.img ? 'gallery' : 'calm', { rep: { ...rep, outcome } });

  const send = async () => {
    if (!org || busy) return;
    setError(null);
    // The decoy never sends or saves anything, but looks like it worked.
    if (decoy || !session) return finish('sent');

    const cfg = await loadConfig();
    const today = new Date().toDateString();
    if (cfg?.sent?.day === today && cfg.sent.n >= 3) return setError('limit');

    setBusy(true);
    try {
      const payload: ReportPayload = {
        orgId: org.id,
        deviceId: cfg?.deviceId ?? crypto.randomUUID(),
        num: rep.num.trim(),
        user: rep.user.trim(),
        plat: rep.plat,
        name: rep.name.trim(),
        want: rep.want,
        contact: rep.contact,
        contactNumber: wantsContact ? rep.contactNumber.trim() : '',
        lang,
      };
      const result = org.sample ? 'retry' : await postReport(payload);
      if (result === 'limit') return setError('limit');
      if (result === 'invalid') return setError('sendFail');

      await countReport();
      const to = orgName(org, lang);
      if (result === 'retry') setItems(await addItem(session, 'outbox', { payload, to }));
      setItems(
        await addItem(session, 'log', {
          to, num: rep.num, user: rep.user, plat: rep.plat, want: rep.want, shot: !!rep.img,
          via: result === 'ok' ? 'online' : 'queued',
        }),
      );
      if (rep.keep && rep.file) {
        const img = await shrinkImage(rep.file);
        if (img) setItems(await addItem(session, 'proof', { img }));
      }
      finish(result === 'ok' ? 'sent' : 'queued');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <BackButton to="r5" />
      <Progress i={6} n={STEPS} label="stepOf" />
      <h1>{t('r6')}</h1>
      <p className="mut">{t('r6pick')}</p>
      <div className="yn">
        {recipients.map((o) => (
          <button type="button" key={o.id} className={rep.to === o.id ? 'sel' : ''} onClick={() => update({ to: o.id })}>
            {orgName(o, lang)}
          </button>
        ))}
      </div>

      {org && (
        <>
          <Card>
            <p><b>{t('goesTo')} </b>{orgName(org, lang)} ({orgRole(org, lang)})</p>
            <p><b>{t('includes')} </b>{included}.</p>
            <p><b>{t('notIncl')} </b>{wantsContact ? t('notInclTxtC') : t('notInclTxt')}</p>
            <p className="mut">{t('complaint')}</p>
          </Card>
          <p className="mut">{t('contactQ')}</p>
          <Pick
            options={[
              { value: 'none', label: t('cNone') },
              { value: 'sms', label: t('cSms') },
              { value: 'call', label: t('cCall') },
            ]}
            value={rep.contact}
            onChange={(contact) => update({ contact })}
          />
          {wantsContact && (
            <input className="inp" inputMode="tel" autoComplete="off" placeholder="09…" aria-label={t('contactNum')}
              value={rep.contactNumber} onChange={(e) => update({ contactNumber: phoneChars(e.target.value) })} />
          )}
          {!online && <Card tone="warn">{org.sms ? t('offline') : t('queued')}</Card>}
          {!online && org.sms && (
            <a className="btn sec" href={`sms:${org.sms}?&body=${encodeURIComponent(smsText(rep))}`}>
              ✉ {t('smsInstead')}
            </a>
          )}
          {error && <Card tone="red">{t(error)}</Card>}
          <button type="button" className="btn pri next-step" disabled={busy} onClick={send}>
            {busy ? t('sending') : t('sendNow')}
          </button>
        </>
      )}
    </>
  );
}

export function Gallery() {
  const { t, go } = useSafety();
  const [showHow, setShowHow] = useState(false);
  useSay(both('galleryQ'));
  return (
    <>
      <h1>{t('galleryQ')}</h1>
      <p className="mut">{t('galleryWhy')}</p>
      <button type="button" className="btn pri" onClick={() => setShowHow(true)}>{t('yes')}</button>
      <button type="button" className="btn sec" onClick={() => go('calm')}>{t('no')}</button>
      {showHow && (
        <>
          <Card>{t('galleryHow')}</Card>
          <button type="button" className="btn okb next-step" onClick={() => go('calm')}>{t('cont')}</button>
        </>
      )}
    </>
  );
}

export function Calm() {
  const { t, go, flow, set } = useSafety();
  const { rep } = flow;
  useSay({
    en: [UI.en.calmT, UI.en.calm1, UI.en.calmDont, UI.en.calmDo].join(' '),
    am: [UI.am.calmT, UI.am.calm1, UI.am.calmDont, UI.am.calmDo].join(' '),
  });

  // The app drops its own copy of the screenshot.
  useEffect(() => {
    if (rep.img) {
      URL.revokeObjectURL(rep.img);
      set({ rep: { ...rep, img: null, file: null } });
    }
  }, [rep, set]);

  return (
    <>
      <Card tone="ok">
        <h1>{t('calmT')}</h1>
        <p className="strong">{t('calm1')}</p>
      </Card>
      <Card tone={rep.outcome === 'queued' ? 'warn' : 'ok'}>
        {rep.outcome === 'queued' ? t('queued') : t('sentOk')}
      </Card>
      <Card><p>{t('calmDont')}</p></Card>
      <Card><p>{t('calmDo')}</p></Card>
      {rep.contact !== 'none' && <p className="mut">{t('calmContact')}</p>}
      <button type="button" className="btn pri" onClick={() => go('reply')}>{t('tReply')}</button>
      <button type="button" className="btn sec" onClick={() => go('home')}>{t('home2')}</button>
    </>
  );
}
