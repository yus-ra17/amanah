'use client';

import { EMERGENCY_NUMBER } from '@/lib/config';
import { both, orgName, orgRole, useSafety, useSay } from '../context';
import { BackButton, Card } from '../ui';

export function Help() {
  const { t, lang, go, orgs } = useSafety();
  useSay(both('helpT'));
  return (
    <>
      <BackButton to="home" />
      <h1>{t('helpT')}</h1>
      <a className="btn redb" href={`tel:${EMERGENCY_NUMBER}`}>📞 {t('police')}</a>
      <Card>
        <h2>{t('dirT')}</h2>
        {orgs.some((o) => !o.verifiedAt) && <p className="mut">{t('dirNote')}</p>}
        {orgs.map((o) => (
          <div key={o.id} className="ans">
            <span>
              <b>{orgName(o, lang)}</b>
              <br />
              <span className="mut">
                {orgRole(o, lang)} ·{' '}
                {o.verifiedAt ? t('verifiedOn').replace('{d}', new Date(o.verifiedAt).toLocaleDateString()) : t('verified')}
              </span>
            </span>
            {o.phone && (
              <a className="chip c-yes" href={`tel:${o.phone}`}>📞 {t('call')}</a>
            )}
          </div>
        ))}
      </Card>
      <button type="button" className="tool" onClick={() => go('code')}>🔑 {t('tCode')}</button>
      <button type="button" className="tool" onClick={() => go('tell')}>💬 {t('tTell')}</button>
      <button type="button" className="tool" onClick={() => go('rights')}>⚖ {t('tRights')}</button>
    </>
  );
}

export function Rights() {
  const { t } = useSafety();
  useSay(both('rights'));
  return (
    <>
      <BackButton to="tools" />
      <h1>{t('rightsT')}</h1>
      <Card>{t('rights')}</Card>
    </>
  );
}
