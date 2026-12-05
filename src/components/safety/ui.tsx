'use client';

import { useState, type ReactNode } from 'react';
import type { UIKey } from '@/lib/i18n/strings';
import { type Screen, useSafety } from './context';

export function BackButton({ to, onClick }: { to?: Screen; onClick?: () => void }) {
  const { t, go } = useSafety();
  return (
    <button type="button" className="lnk" onClick={onClick ?? (() => to && go(to))}>
      ← {t('back')}
    </button>
  );
}

export function Progress({ i, n, label = 'qOf' }: { i: number; n: number; label?: UIKey }) {
  const { t } = useSafety();
  return (
    <>
      <div className="mut">{t(label).replace('{i}', String(i)).replace('{n}', String(n))}</div>
      <div className="bar" role="progressbar" aria-valuenow={i} aria-valuemin={1} aria-valuemax={n}>
        <i style={{ width: `${(i / n) * 100}%` }} />
      </div>
    </>
  );
}

export function SignLanguage() {
  const { t } = useSafety();
  const [open, setOpen] = useState(false);
  if (open) return <div className="card">🤟 {t('signNote')}</div>;
  return (
    <button type="button" className="lnk" onClick={() => setOpen(true)}>
      🤟 {t('sign')}
    </button>
  );
}

export function Card({ tone, children }: { tone?: 'ok' | 'warn' | 'red'; children: ReactNode }) {
  return <div className={`card${tone ? ` ${tone}` : ''}`}>{children}</div>;
}

export function Pick<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T | null | undefined;
  onChange: (v: T) => void;
  label?: string;
}) {
  return (
    <div className="pick" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          type="button"
          key={o.value}
          className={value === o.value ? 'sel' : ''}
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** A template line she can copy. The clipboard is cleared after 30 seconds. */
export function CopyTemplate({ k }: { k: UIKey }) {
  const { t } = useSafety();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(t(k));
      setCopied(true);
      setTimeout(() => navigator.clipboard.writeText('').catch(() => {}), 30_000);
    } catch {
      /* clipboard blocked */
    }
  };
  return (
    <div className="tpl" data-allowcopy="">
      <p>{t(k)}</p>
      <button type="button" className="lnk" onClick={copy}>
        {copied ? t('copied') : t('copy')}
      </button>
    </div>
  );
}

/** Opens the phone's SMS app with the text filled in. She presses send herself. */
export function SmsButton({ body, to = '' }: { body: string; to?: string }) {
  const { t } = useSafety();
  return (
    <a className="btn pri" href={`sms:${to}?&body=${encodeURIComponent(body)}`}>
      ✉ {t('smsSelf')}
    </a>
  );
}

export const SaveButton = ({ onSave, label }: { onSave: () => Promise<void>; label: UIKey }) => {
  const { t } = useSafety();
  const [saved, setSaved] = useState(false);
  return (
    <button
      type="button"
      className="btn sec"
      disabled={saved}
      onClick={async () => {
        await onSave();
        setSaved(true);
      }}
    >
      {saved ? `🔒 ${t('saved')}` : t(label)}
    </button>
  );
};
