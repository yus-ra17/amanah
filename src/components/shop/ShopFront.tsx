'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Logo from '@/components/brand/Logo';
import { langInfo, type ShopLang } from '@/lib/i18n/languages';
import { formatBirr, shopText, SHOP_ITEMS, type ShopKey } from '@/lib/shop';
import { buzz } from '@/lib/speech';
import VoiceAssistant from './VoiceAssistant';
import Welcome from './Welcome';

export type PriceResult = 'added' | 'opened' | 'mismatch' | 'none';

type Props = {
  lang: ShopLang | null;
  onLang: (l: ShopLang) => void;
  cart: number[];
  onAdd: (index: number) => void;
  onRemove: (position: number) => void;
  /** Returns true if the number opened the safety space. */
  onSecret: (digits: string) => Promise<boolean>;
};

export default function ShopFront({ lang, onLang, cart, onAdd, onRemove, onSecret }: Props) {
  const [view, setView] = useState<'home' | 'cart'>('home');
  const [current, setCurrent] = useState<number | null>(null);
  const [botOpen, setBotOpen] = useState(false);
  const [changingLang, setChangingLang] = useState(false);

  const pickLang = useCallback(
    (l: ShopLang, viaVoice: boolean) => {
      onLang(l);
      setChangingLang(false);
      // She chose by voice: start the voice assistant so she can carry on without the screen.
      if (viaVoice) setBotOpen(true);
    },
    [onLang],
  );

  if (!lang || changingLang) {
    return (
      <div className="front">
        <Welcome current={lang} onPick={pickLang} onCancel={lang ? () => setChangingLang(false) : undefined} />
      </div>
    );
  }

  const info = langInfo(lang);
  const text = shopText(lang);
  const s = (k: ShopKey) => text[k] as string;
  const names = text.items;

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

  return (
    <div className="front" dir={info.dir} lang={lang}>
      {view === 'home' ? (
        <section className="tv" aria-label="Amanah shop">
          <div className="thead">
            <div style={{ flex: 1 }}><Logo size={36} wordSize="1.5rem" /></div>
            <button type="button" className="chipb" aria-label={s('language')} onClick={() => setChangingLang(true)}>
              🌐 {info.native}
            </button>
            <button type="button" className="cartb" aria-label={s('cart')} onClick={() => setView('cart')}>
              <BagIcon />
              {cart.length > 0 && <b>{cart.length}</b>}
            </button>
          </div>
          <h1 className="ttl">{s('pick')}</h1>
          <p className="tmut">{s('sub')}</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {SHOP_ITEMS.map((it, i) => (
              <button type="button" key={i} className="item" onClick={() => setCurrent(i)}>
                <div className="pic" style={{ background: it.bg }} dangerouslySetInnerHTML={{ __html: it.svg }} />
                <div>
                  <div className="nm">{names[i]}</div>
                  <div className="pr">{formatBirr(it.price)} {s('birr')}</div>
                </div>
                <span className="num" aria-hidden="true">{i + 1}</span>
              </button>
            ))}
          </div>
          <p className="tmut" style={{ textAlign: 'center', fontSize: '.8rem', marginBottom: 72 }}>{s('sample')}</p>
        </section>
      ) : (
        <Cart lang={lang} cart={cart} onBack={() => setView('home')} onRemove={onRemove} />
      )}

      {current !== null && (
        <ProductSheet
          key={current}
          lang={lang}
          index={current}
          onClose={() => setCurrent(null)}
          onPrice={(raw) => priceEntered(raw, current)}
        />
      )}

      {!botOpen && current === null && (
        <button type="button" className="botbtn" onClick={() => setBotOpen(true)}>
          <i><MicIcon stroke="#1d1b1e" size={20} /></i>
          <span>{s('botBtn')}</span>
        </button>
      )}
      {botOpen && <VoiceAssistant lang={lang} onClose={() => setBotOpen(false)} onPrice={priceEntered} />}
    </div>
  );
}

function ProductSheet({ lang, index, onClose, onPrice }: {
  lang: ShopLang;
  index: number;
  onClose: () => void;
  onPrice: (raw: string) => Promise<PriceResult>;
}) {
  const s = (k: ShopKey) => shopText(lang)[k] as string;
  const it = SHOP_ITEMS[index];
  const [value, setValue] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const id = setTimeout(() => input.current?.focus(), 50);
    return () => clearTimeout(id);
  }, []);

  const submit = async () => {
    if (busy) return;
    setBusy(true);
    const raw = value;
    setValue('');
    const r = await onPrice(raw);
    setBusy(false);
    if (r === 'added') {
      setMsg({ ok: true, text: s('added') });
      buzz();
      setTimeout(onClose, 900);
    } else if (r === 'mismatch') {
      setMsg({ ok: false, text: s('mismatch').replace('{p}', formatBirr(it.price)) });
    }
  };

  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="sName">
      <div className="pic" style={{ background: it.bg }} dangerouslySetInnerHTML={{ __html: it.svg }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
        <b id="sName" style={{ fontSize: '1.2rem' }}>{shopText(lang).items[index]}</b>
        <b style={{ color: 'var(--shop)', fontSize: '1.2rem', whiteSpace: 'nowrap' }}>{formatBirr(it.price)} {s('birr')}</b>
      </div>
      <label htmlFor="sIn" style={{ fontWeight: 700 }}>{s('ask')}</label>
      <input ref={input} id="sIn" className="priceIn" inputMode="numeric" maxLength={8} autoComplete="off"
        value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} />
      <button type="button" className="cta" onClick={submit}>{s('add')}</button>
      <p className={`msg ${msg ? (msg.ok ? 'ok' : 'no') : ''}`} role="status">{msg?.text}</p>
      <button type="button" className="ghost" onClick={onClose}>{s('close')}</button>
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
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#c2185b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
