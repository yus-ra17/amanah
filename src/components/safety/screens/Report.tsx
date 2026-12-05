'use client';

import { useEffect, useRef, useState } from 'react';
import { postReport } from '@/lib/api-client';
import { caseById, reportDetails } from '@/lib/cases';
import { PLATFORMS, type UIKey } from '@/lib/i18n/strings';
import { addItem, countReport, loadConfig, type ReportPayload } from '@/lib/vault';
import { ct, GBV_NUMBER } from '@/lib/consult';
import { addisListenLang, canRecord, listenAddis, type Recording } from '@/lib/addis/client';
import type { Lang } from '@/lib/i18n/strings';
import { both, orgName, orgRole, type ReportDraft, useSafety, useSay } from '../context';
import { BackButton, Card, Pick } from '../ui';

const phoneChars = (v: string) => v.replace(/[^\d+\s-]/g, '');

const STORY: Record<'mic' | 'listening' | 'label' | 'ph' | 'sms', Partial<Record<Lang, string>> & { en: string }> = {
  mic: { en: 'Speak instead of typing', am: 'ከመጻፍ ይልቅ ተናገሪ', om: 'Barreessuu irra dubbadhu', ti: 'ካብ ምጽሓፍ ተዛረቢ', ar: 'تحدثي بدل الكتابة', so: 'Hadal halkii aad qori lahayd' },
  listening: { en: 'Listening… speak now. Tap again to stop.', am: 'እያዳመጥኩ ነው… አሁን ተናገሪ። ለማቆም እንደገና ንኪ።', om: 'Dhaggeeffachaa jira… amma dubbadhu.', ti: 'ይሰምዕ ኣለኹ… ሕጂ ተዛረቢ።', ar: 'أستمع… تحدثي الآن. اضغطي مرة أخرى للإيقاف.', so: 'Waan dhegaysanayaa… hadda hadal.' },
  label: { en: 'Tell what happened in your own words (optional)', am: 'የሆነውን በራስሽ ቃላት ጻፊ (ካስፈለገ)', om: 'Waan ta\'e jechoota keetiin barreessi (filannoo)', ti: 'ዝኾነ ብቃላትኪ ጽሓፊ (ኣማራጺ)', ar: 'اكتبي ما حدث بكلماتكِ (اختياري)', so: 'Ku qor waxa dhacay ereyadaada (ikhtiyaari)' },
  ph: { en: 'Write anything you want them to know…', am: 'እንዲያውቁት የምትፈልጊውን ሁሉ ጻፊ…', om: 'Waan akka beekan barbaaddu barreessi…', ti: 'ክፈልጡዎ እትደልዪ ዝኾነ ጽሓፊ…', ar: 'اكتبي أي شيء تريدين أن يعرفوه…', so: 'Qor wax kasta oo aad rabto inay ogaadaan…' },
  sms: { en: 'Your report also opens as an SMS to {n}. Press send in your SMS app.', am: 'ሪፖርትሽ ወደ {n} እንደ SMS ይከፈታል። በSMS መተግበሪያሽ ላኪ የሚለውን ንኪ።', om: 'Gabaasni kee gara {n}tti akka SMS banama. App SMS keessatti ergi tuqi.', ti: 'ጸብጻብኪ ናብ {n} ከም SMS ይኽፈት። ኣብ SMS መተግበሪኺ ስደዲ ጠውቒ።', ar: 'يُفتح بلاغكِ أيضًا كرسالة SMS إلى {n}. اضغطي إرسال في تطبيق الرسائل.', so: 'Warbixintaadu waxay sidoo kale u furmaysaa SMS ahaan {n}. Riix dir ee app-ka SMS.' },
};
/** Dictation: records her voice and returns what she said, in whatever language she spoke. */
function useDictation(lang: Lang, onText: (text: string) => void) {
  const rec = useRef<Recording | null>(null);
  const [on, setOn] = useState(false);
  useEffect(() => () => rec.current?.cancel(), []);
  const toggle = () => {
    if (rec.current) return rec.current.stop();
    if (!canRecord()) return;
    const prefer = lang === 'en' ? 'en' : addisListenLang(lang as never) ?? 'en';
    const r = listenAddis('auto', 30000, prefer);
    rec.current = r;
    setOn(true);
    r.result.then((text) => {
      rec.current = null;
      setOn(false);
      if (text) onText(text);
    });
  };
  return { on, toggle };
}

const st = (k: keyof typeof STORY, lang: Lang) => STORY[k][lang] ?? (lang === 'ti' ? STORY[k].am : undefined) ?? STORY[k].en;

/** Her free text, split into short lines the report API accepts. */
const storyLines = (story: string, room: number) => {
  const text = story.replace(/\s+/g, ' ').trim();
  const out: string[] = [];
  // The report API accepts lines of at most 120 characters.
  for (let i = 0; i < text.length && out.length < room; i += 105) out.push(`Her words: ${text.slice(i, i + 105)}`);
  return out;
};

/** Opens her SMS app with the report addressed to the GBV line. She presses send herself. */
function openSms(body: string) {
  const a = document.createElement('a');
  a.href = `sms:${GBV_NUMBER}?&body=${encodeURIComponent(body)}`;
  a.click();
}

function useOnline() {
  const [online, setOnline] = useState(true);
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
  return online;
}

/**
 * The report, prepared automatically from the case she chose and her answers.
 * She checks one summary card and presses Send. Adding his details is optional.
 */
export function Report() {
  const { t, tx, lang, go, flow, set, orgs, decoy, session, setItems } = useSafety();
  const c = caseById(flow.caseId!);
  const rep = flow.rep;
  const update = (patch: Partial<ReportDraft>) => set({ rep: { ...rep, ...patch } });
  const online = useOnline();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<UIKey | null>(null);
  const [showHis, setShowHis] = useState(!!(rep.num || rep.user));
  const [changeTo, setChangeTo] = useState(false);
  useSay(both('repReady'));
  const dictate = useDictation(lang, (text) => update({ story: [flow.rep.story, text].filter(Boolean).join(' ').slice(0, 1200) }));

  const recipients = orgs.filter((o) => o.acceptsReports);
  const org = recipients.find((o) => o.id === rep.to) ?? recipients[0];
  const told = c.questions.filter((q) => flow.ans[q.k] === 'yes' || flow.ans[q.k] === 'ns');
  const wantsContact = rep.contact !== 'none';

  const send = async () => {
    if (!org || busy) return;
    setError(null);
    const finish = (outcome: 'sent' | 'queued') => go('calm', { rep: { ...rep, outcome } });
    // The decoy never sends or saves anything, but looks like it worked.
    if (decoy || !session) return finish('sent');

    const cfg = await loadConfig();
    if (cfg?.sent?.day === new Date().toDateString() && cfg.sent.n >= 3) return setError('limit');

    setBusy(true);
    try {
      const payload: ReportPayload = {
        orgId: org.id,
        deviceId: cfg?.deviceId ?? crypto.randomUUID(),
        category: c.id,
        details: [...reportDetails(c, flow.ans), ...storyLines(rep.story ?? '', 12 - reportDetails(c, flow.ans).length)],
        num: rep.num.trim(),
        user: rep.user.trim(),
        plat: rep.plat,
        name: rep.name.trim(),
        contact: rep.contact,
        contactNumber: wantsContact ? rep.contactNumber.trim() : '',
        lang,
      };
      const result = org.sample ? 'retry' : await postReport(payload);
      if (result === 'limit') return setError('limit');
      if (result === 'invalid') return setError('sendFail');

      await countReport();
      // Also send it to the 7711 gender-based violence line by SMS.
      openSms(
        [
          `Amanah report: ${c.short.en}`,
          ...reportDetails(c, flow.ans),
          rep.story?.trim() && `Her words: ${rep.story.trim().slice(0, 600)}`,
          rep.num && `His number: ${rep.num}`,
          rep.user && `His account: ${rep.user} (${rep.plat})`,
          rep.name && `His name: ${rep.name}`,
          wantsContact && rep.contactNumber && `Contact her: ${rep.contactNumber} (${rep.contact})`,
        ].filter(Boolean).join('\n'),
      );
      const to = orgName(org, lang);
      if (result === 'retry') setItems(await addItem(session, 'outbox', { payload, to }));
      setItems(
        await addItem(session, 'log', {
          to, category: c.short.en, num: rep.num, user: rep.user, plat: rep.plat,
          via: result === 'ok' ? 'online' : 'queued',
        }),
      );
      finish(result === 'ok' ? 'sent' : 'queued');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <BackButton to="result" />
      <h1>{t('repReady')}</h1>
      <p className="mut">{t('repAuto')}</p>

      <div className="repcard">
        <div className="reprow">
          <span className="replbl">{t('repProblem')}</span>
          <span className="repval"><span aria-hidden="true">{c.icon}</span> {tx(c.short)}</span>
        </div>
        {told.length > 0 && (
          <div className="reprow">
            <span className="replbl">{t('repTold')}</span>
            <ul className="replist">
              {told.map((q) => (
                <li key={q.k}>{tx(q)} <span className={`chip c-${flow.ans[q.k]}`}>{t(flow.ans[q.k])}</span></li>
              ))}
            </ul>
          </div>
        )}
        <div className="reprow">
          <span className="replbl">{t('repTo')}</span>
          <span className="repval">📞 {GBV_NUMBER} · {ct('gbv', lang)}</span>
        </div>
        <div className="reprow">
          <span className="replbl">＋</span>
          {org ? (
            <span className="repval">
              {orgName(org, lang)} <small className="mut">({orgRole(org, lang)})</small>
              {recipients.length > 1 && (
                <button type="button" className="lnk" aria-label={t('repTo')} onClick={() => setChangeTo(!changeTo)}> ✎</button>
              )}
            </span>
          ) : (
            <span className="repval">{t('repNoOrg')}</span>
          )}
        </div>
        {changeTo && (
          <Pick
            options={recipients.map((o) => ({ value: o.id, label: orgName(o, lang) }))}
            value={org?.id}
            onChange={(to) => { update({ to }); setChangeTo(false); }}
          />
        )}
        <div className="reprow">
          <span className="replbl">{t('notIncl')}</span>
          <span className="repval mut">{wantsContact ? t('notInclTxtC') : t('notInclTxt')}</span>
        </div>
      </div>

      {showHis ? (
        <Card>
          <label className="label" htmlFor="rep-num">{t('r1')}</label>
          <input id="rep-num" className="inp" inputMode="tel" autoComplete="off" value={rep.num}
            onChange={(e) => update({ num: phoneChars(e.target.value) })} />
          <label className="label" htmlFor="rep-user">{t('r2')}</label>
          <input id="rep-user" className="inp" placeholder="@" autoComplete="off" value={rep.user}
            onChange={(e) => update({ user: e.target.value })} />
          <Pick options={PLATFORMS.map((p) => ({ value: p, label: p }))} value={rep.plat} onChange={(plat) => update({ plat })} />
          <label className="label" htmlFor="rep-name">{t('r3')}</label>
          <input id="rep-name" className="inp" autoComplete="off" value={rep.name} onChange={(e) => update({ name: e.target.value })} />
        </Card>
      ) : null}
      {!showHis && (
        <button type="button" className="btn sec" onClick={() => setShowHis(true)}>＋ {t('repHis')}</button>
      )}

      <Card>
        <label className="label" htmlFor="rep-story">✍️ {st('label', lang)}</label>
        <textarea id="rep-story" className="inp story" rows={5} maxLength={1200} placeholder={st('ph', lang)}
          value={rep.story ?? ''} onChange={(e) => update({ story: e.target.value })} />
        <div className="storybar">
          <button type="button" className={`storymic ${dictate.on ? 'on' : ''}`} aria-pressed={dictate.on} onClick={dictate.toggle}>
            🎙️ {dictate.on ? st('listening', lang) : st('mic', lang)}
          </button>
          <small className="mut">{(rep.story ?? '').length}/1200</small>
        </div>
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

      <Card tone="ok"><p>✉ {st('sms', lang).replace('{n}', GBV_NUMBER)}</p></Card>
      <p className="mut">{t('complaint')}</p>
      {!online && <Card tone="warn">{t('queued')}</Card>}
      {error && <Card tone="red">{t(error)}</Card>}
      <button type="button" className="btn pri next-step" disabled={busy || !org} onClick={send}>
        {busy ? t('sending') : t('sendNow')}
      </button>
    </>
  );
}

export function Calm() {
  const { t, go, flow } = useSafety();
  const { rep } = flow;
  useSay([t('calmT'), t('calm1'), t('calmDont'), t('calmDo')].join(' '));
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
