'use client';

import { useCallback, useEffect, useState } from 'react';
import ShopFront from '@/components/shop/ShopFront';
import SafetyApp from '@/components/safety/SafetyApp';
import { langInfo, type ShopLang } from '@/lib/i18n/languages';
import type { Lang } from '@/lib/i18n/strings';
import { loadConfig, tryPin, type Session } from '@/lib/vault';

type Mode =
  | { kind: 'shop' }
  | { kind: 'setup' }
  | { kind: 'safe'; session: Session };

/**
 * Top level: the shop everyone sees, and the safety space behind it.
 * Leaving the safety space unmounts it, so nothing she saw stays in memory or on screen.
 */
export default function AmanahApp() {
  const [lang, setLang] = useState<ShopLang>('en');
  // The safety space only has English and Amharic text. It opens in the closest one.
  const [safetyLang, setSafetyLang] = useState<Lang>('en');
  const [mode, setMode] = useState<Mode>({ kind: 'shop' });
  const [cart, setCart] = useState<number[]>([]);
  // Changing this remounts the shop, which closes any open sheet or assistant.
  const [shopKey, setShopKey] = useState(0);

  useEffect(() => {
    document.documentElement.lang = mode.kind === 'shop' ? lang : safetyLang;
  }, [lang, safetyLang, mode.kind]);

  useEffect(() => {
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  /** Changing language only translates the page. It never leaves the shop. */
  const chooseLang = useCallback((l: ShopLang) => {
    setLang(l);
    setSafetyLang(langInfo(l).safety);
  }, []);

  /**
   * The secret door (the price box or the assistant).
   * With a vault: her PIN opens it, the duress PIN opens the decoy.
   * Before any PIN exists (new phone): any 4–8 digit number that isn't the price
   * starts setup, so the setup screen is never shown to someone just browsing.
   */
  const onSecret = useCallback(async (digits: string) => {
    if (!(await loadConfig())) {
      setMode({ kind: 'setup' });
      return true;
    }
    const session = await tryPin(digits);
    if (!session) return false;
    setMode({ kind: 'safe', session });
    return true;
  }, []);

  const exit = useCallback(() => {
    setMode({ kind: 'shop' });
    setShopKey((k) => k + 1);
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className={mode.kind === 'shop' ? 'shopwrap' : 'phone'}>
      {mode.kind === 'shop' ? (
        <ShopFront
          key={shopKey}
          lang={lang}
          onLang={chooseLang}
          cart={cart}
          onAdd={(i) => setCart((c) => [...c, i])}
          onRemove={(pos) => setCart((c) => c.filter((_, p) => p !== pos))}
          onSecret={onSecret}
        />
      ) : (
        <SafetyApp
          session={mode.kind === 'safe' ? mode.session : null}
          lang={safetyLang}
          onLang={setSafetyLang}
          onExit={exit}
        />
      )}
    </div>
  );
}
