'use client';

import { useEffect, useState, type RefObject } from 'react';
import SignAvatar, { Character } from '@/components/sign/SignAvatar';
import type { UIKey } from '@/lib/i18n/strings';
import { type Screen, useSafety } from './context';

/**
 * A small sign-language guide that follows her through the safety space.
 *
 * For each screen it plays an Ethiopian Sign Language video from /public/sign/<screen>.mp4
 * when one has been recorded (with deaf signers: never generated), and otherwise shows a
 * picture and one plain instruction in her language. "Show me" scrolls to the place to
 * tap and makes it pulse.
 */
type Guide = { text: UIKey; icon: string; target: string | null };

const GUIDES: Partial<Record<Screen, Guide>> = {
  home: { text: 'sg_home', icon: '👆', target: '.cases' },
  q: { text: 'sg_q', icon: '✋', target: '.yn' },
  result: { text: 'sg_result', icon: '✅', target: '.btn.next-step' },
  report: { text: 'sg_report', icon: '📨', target: '.btn.next-step' },
  calm: { text: 'sg_calm', icon: '💚', target: null },
  det: { text: 'sg_det', icon: '🔍', target: 'textarea.inp' },
  help: { text: 'sg_help', icon: '☎️', target: '.hotlines' },
  tools: { text: 'sg_tools', icon: '🧰', target: '.tool' },
};
const GENERAL: Guide = { text: 'sg_other', icon: '📖', target: '.lnk' };

/** Videos that failed to load this visit, so we don't ask again. */
const missing = new Set<string>();

export default function SignGuide({ root }: { root: RefObject<HTMLElement | null> }) {
  const { t, flow } = useSafety();
  const [open, setOpen] = useState(false);
  const [run, setRun] = useState(0); // bump to replay
  const guide = GUIDES[flow.screen] ?? GENERAL;
  const video = `/sign/${GUIDES[flow.screen] ? flow.screen : 'general'}.mp4`;
  const [hasVideo, setHasVideo] = useState(!missing.has(video));

  useEffect(() => {
    setHasVideo(!missing.has(video));
  }, [video]);

  const showMe = () => {
    if (!guide.target) return;
    const el = root.current?.querySelector<HTMLElement>(`.screen ${guide.target}`);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.remove('sg-pulse');
    void el.offsetWidth; // restart the animation
    el.classList.add('sg-pulse');
    setTimeout(() => el.classList.remove('sg-pulse'), 2600);
  };

  return (
    <>
      {open && (
        <div className="sgpanel" role="dialog" aria-label={t('sgTitle')}>
          <div className="sghead">
            <b>{t('sgTitle')}</b>
            <button type="button" className="sgclose" aria-label={t('cancel')} onClick={() => setOpen(false)}>✕</button>
          </div>

          {hasVideo ? (
            <>
              <video
                key={video}
                className="sgvideo"
                src={video}
                autoPlay
                muted
                loop
                playsInline
                aria-label={t(guide.text)}
                onError={() => {
                  missing.add(video);
                  setHasVideo(false);
                }}
              />
              <p className="sgtext">{t(guide.text)}</p>
            </>
          ) : (
            <SignAvatar key={`${flow.screen}-${run}`} lines={[t(guide.text)]} playing />
          )}

          <div className="sgcontrols">
            {!hasVideo && (
              <button type="button" className="btn sec" aria-label="Replay" onClick={() => setRun((r) => r + 1)}>↻</button>
            )}
            {guide.target && (
              <button type="button" className="btn pri sgshow" onClick={showMe}>👀 {t('sgShow')}</button>
            )}
          </div>
        </div>
      )}

      <button
        type="button"
        className={`sgbtn face${open ? ' on' : ''}`}
        aria-expanded={open}
        aria-label={t('sgTitle')}
        title={t('sgTitle')}
        onClick={() => setOpen(!open)}
      >
        <span><Character mini /></span>
      </button>
    </>
  );
}
