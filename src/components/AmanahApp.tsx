'use client';

import { useCallback, useEffect, useState } from 'react';
import ShopFront from '@/components/shop/ShopFront';
import SafetyApp from '@/components/safety/SafetyApp';
import ChatBot from '@/components/ChatBot';
import { langInfo, type ShopLang } from '@/lib/i18n/languages';
import type { Lang } from '@/lib/i18n/strings';
import { createDefaultVault, DEFAULT_PIN, loadConfig, tryPin, type Session } from '@/lib/vault';

type Mode = { kind: 'shop' } | { kind: 'safe'; session: Session };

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
   * The secret door (the calculator after "Add to cart", or the assistant).
   * New phone: the default PIN (1234) creates the vault and opens it.
   * Afterwards: her PIN opens it, the duress PIN opens the empty decoy.
   * Any other number is just a wrong total, so the shop stays a shop.
   */
  const onSecret = useCallback(async (digits: string) => {
    if (!(await loadConfig())) {
      if (digits !== DEFAULT_PIN) return false;
      setMode({ kind: 'safe', session: await createDefaultVault() });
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
    <div className={mode.kind === 'shop' ? 'shopwrap' : 'safewrap'}>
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
          session={mode.session}
          lang={safetyLang}
          onLang={setSafetyLang}
          onExit={exit}
        />
      )}
      {mode.kind === 'safe' && (
        <div className="fabs">
          <ChatBot lang={safetyLang} mode="safe" />
        </div>
      )}
    </div>
  );
}
