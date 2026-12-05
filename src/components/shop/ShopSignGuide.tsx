'use client';

import { useState } from 'react';
import SignAvatar, { Character } from '@/components/sign/SignAvatar';
import type { ShopLang } from '@/lib/i18n/languages';
import { shopText, type ShopKey } from '@/lib/shop';

/**
 * The cartoon guide next to "Ask Amanah" in the shop.
 * She presents the ordinary shop steps (never the safety space), word by word.
 * A real Ethiopian Sign Language clip at /sign/shop.mp4 replaces her when it exists.
 */
let videoMissing = false;

export default function ShopSignGuide({ lang }: { lang: ShopLang }) {
  const s = (k: ShopKey) => shopText(lang)[k] as string;
  const [open, setOpen] = useState(false);
  const [run, setRun] = useState(0); // bump to replay
  const [line, setLine] = useState(0);
  const [hasVideo, setHasVideo] = useState(!videoMissing);
  const lines = [s('sg1'), s('sg2'), s('sg3')];

  const showMe = () => {
    const el = document.querySelector<HTMLElement>('.pgrid');
    if (!el) return;
    setOpen(false);
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.remove('sg-pulse');
    void el.offsetWidth; // restart the animation
    el.classList.add('sg-pulse');
    setTimeout(() => el.classList.remove('sg-pulse'), 2600);
  };

  return (
    <>
      {open && (
        <div className="sgpanel shopsg" role="dialog" aria-label={s('sgTitle')}>
          <div className="sghead">
            <b>{s('sgTitle')}</b>
            <button type="button" className="sgclose" aria-label={s('close')} onClick={() => setOpen(false)}>✕</button>
          </div>

          {hasVideo ? (
            <video className="sgvideo" src="/sign/shop.mp4" autoPlay muted loop playsInline aria-label={s('sgTitle')}
              onError={() => { videoMissing = true; setHasVideo(false); }} />
          ) : (
            <>
              <SignAvatar key={run} lines={lines} playing onLine={setLine} outfit="#9b1b4a" />
              <div className="sgdots" aria-hidden="true">
                {lines.map((_, i) => <i key={i} className={i === line ? 'on' : ''} />)}
              </div>
            </>
          )}

          <div className="sgcontrols">
            {!hasVideo && (
              <button type="button" className="btn sec" aria-label="Replay" onClick={() => { setLine(0); setRun((r) => r + 1); }}>↻</button>
            )}
            <button type="button" className="btn shopshow" onClick={showMe}>👀 {s('sgShow')}</button>
          </div>
        </div>
      )}

      <button type="button" className={`sgbtn face${open ? ' on' : ''}`} aria-expanded={open}
        aria-label={s('sgTitle')} title={s('sgTitle')} onClick={() => setOpen(!open)}>
        <span><Character mini outfit="#9b1b4a" /></span>
      </button>
    </>
  );
}
