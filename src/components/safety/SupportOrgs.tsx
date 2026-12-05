'use client';

import type { CaseId } from '@/lib/cases';
import { HOTLINES, orgsFor, siteLabel } from '@/lib/support';
import { useSafety } from './context';

/**
 * "People who can help you": quick-call hotlines and Ethiopian GBV organizations,
 * the most relevant to her card first. Shown after each card's result and on Get help now.
 */
export default function SupportOrgs({ caseId }: { caseId?: CaseId | null }) {
  const { t, tx } = useSafety();
  const orgs = orgsFor(caseId);

  return (
    <section className="support" aria-labelledby="support-title">
      <div className="supporthead">
        <span className="supporticon" aria-hidden="true">🤝</span>
        <div>
          <h2 id="support-title">{t('supT')}</h2>
          <p className="mut">{t('supSub')}</p>
        </div>
      </div>

      <div className="hotlines">
        <a className="hotline gbv" href={`tel:${HOTLINES.gbv}`}>
          <span className="hlnum">{HOTLINES.gbv}</span>
          <span className="hllbl">📞 {t('supHot')}</span>
        </a>
        <a className="hotline police" href={`tel:${HOTLINES.police}`}>
          <span className="hlnum">{HOTLINES.police}</span>
          <span className="hllbl">🚓 {t('supPolice')}</span>
        </a>
        <a className="hotline help2" href={`tel:${HOTLINES.gbv2}`}>
          <span className="hlnum">{HOTLINES.gbv2}</span>
          <span className="hllbl">☎️ {t('supHelp')}</span>
        </a>
      </div>

      <div className="orgs">
        {orgs.map((o, i) => (
          <article key={o.id} className="org" style={{ ['--c' as string]: o.color, ['--i' as string]: i }}>
            <div className="orgtop">
              <span className="orgbadge" aria-hidden="true">{o.short}</span>
              <h3>{o.name}</h3>
            </div>
            <p className="orgabout">{tx(o.about)}</p>
            <div className="orgactions">
              {o.phone && (
                <a className="orgbtn call" href={`tel:${o.phone}`}>📞 {t('supCall')} {o.phone}</a>
              )}
              {o.web && (
                <a className="orgbtn web" href={o.web} target="_blank" rel="noopener noreferrer">
                  🌐 {t('supWeb')} <small>{siteLabel(o.web)}</small>
                </a>
              )}
            </div>
          </article>
        ))}
      </div>

      <p className="supnote">🔒 {t('supNote')}</p>
    </section>
  );
}
