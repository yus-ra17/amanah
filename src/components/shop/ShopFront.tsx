'use client';

import { useEffect, useRef, useState } from 'react';
import Logo from '@/components/brand/Logo';
import { LANGS, langInfo, type ShopLang } from '@/lib/i18n/languages';
import { formatBirr, shopText, SHOP_ITEMS, type ShopKey } from '@/lib/shop';
import { buzz, speakLines } from '@/lib/speech';
import ChatBot from '@/components/ChatBot';
import ShopSignGuide from './ShopSignGuide';
import VoiceAssistant from './VoiceAssistant';
import { useVoiceLang } from './useVoiceLang';

export type PriceResult = 'added' | 'opened' | 'mismatch' | 'none';

type Props = {
  lang: ShopLang;
  onLang: (l: ShopLang) => void;
  cart: number[];
  onAdd: (index: number) => void;
  onRemove: (position: number) => void;
  /** Returns true if the number opened the safety space. */
  onSecret: (digits: string) => Promise<boolean>;
};

type Category = 'all' | 'dress' | 'beauty' | 'scarf';

export default function ShopFront({ lang, onLang, cart, onAdd, onRemove, onSecret }: Props) {
  const [view, setView] = useState<'home' | 'cart'>('home');
  const [current, setCurrent] = useState<number | null>(null);
  const [botOpen, setBotOpen] = useState(false);
  const [category, setCategory] = useState<Category>('all');

  // Choosing a language by voice also starts the assistant, so she can carry on without the screen.
  const voice = useVoiceLang((l) => {
    onLang(l);
    setBotOpen(true);
  });

  const info = langInfo(lang);

  // Cards fade in as they scroll into view.
  useEffect(() => {
    if (view !== 'home') return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))),
      { threshold: 0.15 },
    );
    document.querySelectorAll('.reveal:not(.in)').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [view, category]);
  const text = shopText(lang);
  const s = (k: ShopKey) => text[k] as string;

  /** The price box is the door: the right price adds to cart, her PIN opens the safety space. */
  const priceEntered = async (raw: string, index: number): Promise<PriceResult> => {
    const digits = raw.replace(/\D/g, '');
    if (!digits) return 'none';
    if (Number(digits) === SHOP_ITEMS[index].price) {
      onAdd(index);
      return 'added';
    }
    if (/^\d{4,8}$/.test(digits) && (await onSecret(digits))) return 'opened';
    return 'mismatch';
  };

  const categories: { key: Category; label: string }[] = [
    { key: 'all', label: s('all') },
    { key: 'dress', label: s('cDress') },
    { key: 'beauty', label: s('cBeauty') },
    { key: 'scarf', label: s('cScarf') },
  ];

  return (
    <div className="front shopsite" dir={info.dir} lang={lang}>
      <NavBar
        lang={lang}
        onLang={(l) => {
          onLang(l);
          // Speak a welcome in the chosen language (this click lets the browser play audio).
          speakLines([{ text: shopText(l).welcome, lang: l }]);
        }}
        cartCount={cart.length}
        onHome={() => setView('home')}
        onCart={() => setView('cart')}
        voiceState={voice.state}
        onVoice={voice.toggle}
      />
      <p className="vstatus" role="status" aria-live="polite">{voice.status}</p>

      {view === 'home' ? (
        <main className="shopmain">
          <section className="hero">
            <div className="herotxt">
              <span className="eyebrow">Amanah</span>
              <h1>{s('heroTitle')}</h1>
              <p>{s('heroSub')}</p>
              <a className="herocta" href="#products">{s('shopNow')}</a>
            </div>
            <div className="heroart" aria-hidden="true">
              {SHOP_ITEMS.map((it, i) => (
                <div key={i} className="heropic" style={{ ['--i' as string]: i }}><img src={it.img} alt="" style={{ objectPosition: it.pos }} /></div>
              ))}
            </div>
          </section>

          <div className="marquee" aria-hidden="true">
            <div className="track">
              {[0, 1].map((n) => (
                <div key={n} className="mset">
                  {[s('cDress'), s('cBeauty'), s('cScarf'), 'Amanah'].flatMap((w, k) => [<span key={'a' + k}>{w}</span>, <i key={'b' + k} />])}
                </div>
              ))}
            </div>
          </div>

          <section id="products" aria-labelledby="featured">
            <div className="prodhead">
              <h2 id="featured">{s('featured')}</h2>
              <div className="cats" role="group" aria-label={s('featured')}>
                {categories.map((c) => (
                  <button key={c.key} type="button" className={`cat ${category === c.key ? 'sel' : ''}`}
                    aria-pressed={category === c.key} onClick={() => setCategory(c.key)}>
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="pgrid">
              {SHOP_ITEMS.map((it, i) =>
                category === 'all' || category === it.cat ? (
                  <button type="button" key={i} className="pcard reveal" style={{ ['--i' as string]: i }} onClick={() => setCurrent(i)}
                    onMouseMove={tilt} onMouseLeave={untilt}>
                    <span className="pimg"><img src={it.img} alt="" loading="lazy" style={{ objectPosition: it.pos }} /></span>
                    <span className="pnum" aria-hidden="true">0{i + 1}</span>
                    <span className="pnm">{text.items[i]}</span>
                    <span className="ppr">{formatBirr(it.price)} {s('birr')}</span>
                    <span className="padd">{s('add')}</span>
                  </button>
                ) : null,
              )}
            </div>
          </section>

          <footer className="shopfoot">
            <Logo size={28} wordSize="1.1rem" />
            <p>{s('sample')}</p>
          </footer>
        </main>
      ) : (
        <Cart lang={lang} cart={cart} onBack={() => setView('home')} onRemove={onRemove} />
      )}

      {current !== null && <div className="scrim" onClick={() => setCurrent(null)} aria-hidden="true" />}
      {current !== null && (
        <ProductSheet
          key={current}
          lang={lang}
          index={current}
          total={cart.reduce((sum, i) => sum + SHOP_ITEMS[i].price, 0)}
          onAdd={() => onAdd(current)}
          onSecret={onSecret}
          onClose={() => setCurrent(null)}
        />
      )}

      {current === null && (
        <div className="fabs">
          <ChatBot lang={lang} mode="shop" />
          {!botOpen && (
            <button type="button" className="botbtn" onClick={() => setBotOpen(true)}>
              <i><MicIcon stroke="#1d1b1e" size={20} /></i>
              <span>{s('botBtn')}</span>
            </button>
          )}
          <ShopSignGuide lang={lang} />
        </div>
      )}
      {botOpen && <VoiceAssistant lang={lang} onLang={onLang} onClose={() => setBotOpen(false)} onPrice={priceEntered} />}
    </div>
  );
}

function NavBar({ lang, onLang, cartCount, onHome, onCart, voiceState, onVoice }: {
  lang: ShopLang;
  onLang: (l: ShopLang) => void;
  cartCount: number;
  onHome: () => void;
  onCart: () => void;
  voiceState: 'idle' | 'speaking' | 'listening';
  onVoice: () => void;
}) {
  const s = (k: ShopKey) => shopText(lang)[k] as string;
  const info = langInfo(lang);
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  return (
    <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
      <button type="button" className="navlogo" aria-label="Amanah" onClick={onHome}>
        <Logo size={36} wordSize="1.45rem" />
      </button>

      <div className="navtools">
        <button type="button" className={`voicebtn ${voiceState !== 'idle' ? 'on' : ''}`} aria-pressed={voiceState !== 'idle'}
          aria-label={s('voiceHelp')} onClick={onVoice}>
          <MicIcon stroke="currentColor" size={20} />
          <span className="navlbl">{s('voiceHelp')}</span>
        </button>

        <div className="langwrap" ref={wrap}>
          <button type="button" className="langdrop" aria-haspopup="listbox" aria-expanded={open}
            aria-label={`${s('language')}: ${info.native}`} onClick={() => setOpen(!open)}>
            <GlobeIcon />
            <span className="navlbl">{info.native}</span>
            <span aria-hidden="true">▾</span>
          </button>
          {open && (
            <ul className="langmenu" role="listbox" aria-label={s('language')}>
              {LANGS.map((l) => (
                <li key={l.code} role="option" aria-selected={l.code === lang}>
                  <button type="button" lang={l.code} dir={l.dir} className={l.code === lang ? 'sel' : ''}
                    onClick={() => { onLang(l.code); setOpen(false); }}>
                    <span>{l.native}</span>
                    <small>{l.english}</small>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button type="button" className="cartb" aria-label={s('cart')} onClick={onCart}>
          <BagIcon />
          {cartCount > 0 && <b key={cartCount} className="bump">{cartCount}</b>}
        </button>
      </div>
    </header>
  );
}

const GlobeIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c3 3.200 3 14.800 0 18M12 3c-3 3.200-3 14.800 0 18" />
  </svg>
);


/**
 * Item sheet. "Add to cart" adds the item, then a small calculator asks for the total.
 * The real total confirms the cart. Her PIN (1234 by default) opens the safety space.
 * Anything else is just a wrong total.
 */
function ProductSheet({ lang, index, total, onAdd, onSecret, onClose }: {
  lang: ShopLang;
  index: number;
  total: number;
  onAdd: () => void;
  onSecret: (digits: string) => Promise<boolean>;
  onClose: () => void;
}) {
  const s = (k: ShopKey) => shopText(lang)[k] as string;
  const it = SHOP_ITEMS[index];
  const [stage, setStage] = useState<'item' | 'calc'>('item');
  const [display, setDisplay] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const addToCart = () => {
    onAdd();
    buzz();
    setStage('calc');
  };

  const press = (key: string) => {
    if (busy) return;
    setMsg(null);
    if (key === 'C') return setDisplay('');
    if (key === '⌫') return setDisplay((d) => d.slice(0, -1));
    if (key === '=') return submit();
    setDisplay((d) => (d.length < 8 ? d + key : d));
  };

  const submit = async () => {
    const digits = display;
    if (!digits) return;
    setBusy(true);
    if (Number(digits) === total) {
      setMsg({ ok: true, text: s('calcOk') });
      setBusy(false);
      setTimeout(onClose, 1400);
      return;
    }
    const opened = /^\d{4,8}$/.test(digits) && (await onSecret(digits));
    setBusy(false);
    setDisplay('');
    if (!opened) setMsg({ ok: false, text: s('calcBad') });
  };

  // Physical keyboard support while the calculator is open.
  useEffect(() => {
    if (stage !== 'calc') return;
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === 'Enter' || e.key === '=') press('=');
      else if (e.key === 'Backspace') press('⌫');
      else if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (stage === 'calc') {
    return (
      <div className="sheet calc" role="dialog" aria-modal="true" aria-labelledby="calcAsk">
        <button type="button" className="sheetx" aria-label={s('close')} onClick={onClose}>✕</button>
        <div className="calchead">
          <b>{s('calcTitle')}</b>
          <span className="calcadded">✓ {s('added')}</span>
        </div>
        <label id="calcAsk" className="calcask">{s('calcAsk')}</label>
        <output className="calcscreen" aria-live="polite">{display || '0'}<small>{s('birr')}</small></output>
        <div className="calcpad">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].map((k) => (
            <button type="button" key={k} className={k === 'C' || k === '⌫' ? 'fn' : ''} onClick={() => press(k)}
              aria-label={k === '⌫' ? 'Delete' : k === 'C' ? 'Clear' : k}>
              {k}
            </button>
          ))}
          <button type="button" className="eq" disabled={busy} onClick={() => press('=')}>=</button>
        </div>
        <p className={`msg ${msg ? (msg.ok ? 'ok' : 'no') : ''}`} role="status">{msg?.text}</p>
        <button type="button" className="ghost" onClick={onClose}>{s('close')}</button>
      </div>
    );
  }

  return (
    <div className="sheet item" role="dialog" aria-modal="true" aria-labelledby="sName">
      <button type="button" className="sheetx" aria-label={s('close')} onClick={onClose}>✕</button>
      <div className="pic"><img src={it.img} alt="" style={{ objectPosition: it.pos }} /></div>
      <div className="sinfo">
        <span className="scat">{s(it.cat === 'dress' ? 'cDress' : it.cat === 'beauty' ? 'cBeauty' : 'cScarf')}</span>
        <h2 id="sName" className="sname">{shopText(lang).items[index]}</h2>
        <div className="srate" aria-hidden="true">★★★★★ <small>4.9</small></div>
        <div className="sprice">{formatBirr(it.price)} <small>{s('birr')}</small></div>
        <div className="sactions">
          <button type="button" className="cta" onClick={addToCart}>🛍️ {s('add')}</button>
          <button type="button" className="ghost" onClick={onClose}>{s('close')}</button>
        </div>
      </div>
    </div>
  );
}

function Cart({ lang, cart, onBack, onRemove }: { lang: ShopLang; cart: number[]; onBack: () => void; onRemove: (p: number) => void }) {
  const s = (k: ShopKey) => shopText(lang)[k] as string;
  const [soon, setSoon] = useState(false);
  const total = cart.reduce((sum, i) => sum + SHOP_ITEMS[i].price, 0);
  return (
    <section className="tv" aria-label={s('cart')}>
      <div className="thead">
        <button type="button" className="chipb" aria-label={s('back')} onClick={onBack}>←</button>
        <h1 className="ttl" style={{ flex: 1 }}>{s('cart')}</h1>
      </div>
      <div>
        {cart.length === 0 && <p className="tmut">{s('empty')}</p>}
        {cart.map((i, pos) => (
          <div key={pos} className="crow">
            <span>{shopText(lang).items[i]}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {formatBirr(SHOP_ITEMS[i].price)} {s('birr')}
              <button type="button" className="chipb" aria-label={s('remove')} onClick={() => onRemove(pos)}>✕</button>
            </span>
          </div>
        ))}
      </div>
      <div className="crow" style={{ border: 0, fontSize: '1.15rem' }}>
        <b>{s('total')}</b>
        <b style={{ color: 'var(--shop)' }}>{formatBirr(total)} {s('birr')}</b>
      </div>
      <button type="button" className="cta" onClick={() => setSoon(true)}>{s('checkout')}</button>
      <p className="msg" role="status">{soon ? s('soon') : ''}</p>
    </section>
  );
}

const BagIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 7h12l-1 13H7L6 7z" />
    <path d="M9 7a3 3 0 0 1 6 0" />
  </svg>
);

export const MicIcon = ({ stroke, size }: { stroke: string; size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
  </svg>
);


/** Gentle 3D tilt that follows the pointer. */
function tilt(e: React.MouseEvent<HTMLElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  el.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg');
  el.style.setProperty('--ry', (x * 9).toFixed(2) + 'deg');
}
function untilt(e: React.MouseEvent<HTMLElement>) {
  e.currentTarget.style.setProperty('--rx', '0deg');
  e.currentTarget.style.setProperty('--ry', '0deg');
}
