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
  // Becomes true the first time she picks a language herself.
  const [chosen, setChosen] = useState(false);
  // The safety space only has English and Amharic text. It opens in the closest one.
  const [safetyLang, setSafetyLang] = useState<Lang>('en');
  const [mode, setMode] = useState<Mode>({ kind: 'shop' });
  const [cart, setCart] = useState<number[]>([]);
  const [hasVault, setHasVault] = useState<boolean | null>(null);
  // Changing this remounts the shop, which closes any open sheet or assistant.
  const [shopKey, setShopKey] = useState(0);

  useEffect(() => {
    loadConfig().then((c) => setHasVault(!!c));
  }, []);

  useEffect(() => {
    document.documentElement.lang = mode.kind === 'shop' ? lang : safetyLang;
  }, [lang, safetyLang, mode.kind]);

  useEffect(() => {
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  const chooseLang = useCallback(
    (l: ShopLang) => {
      const first = !chosen;
      setLang(l);
      setChosen(true);
      setSafetyLang(langInfo(l).safety);
      // First open on a new phone: she sets her own PIN. There is no default.
      if (first && hasVault === false) setMode({ kind: 'setup' });
    },
    [chosen, hasVault],
  );

  const onSecret = useCallback(async (digits: string) => {
    const session = await tryPin(digits);
    if (!session) return false;
    setMode({ kind: 'safe', session });
    return true;
  }, []);

  const exit = useCallback(() => {
    setMode({ kind: 'shop' });
    setShopKey((k) => k + 1);
    loadConfig().then((c) => setHasVault(!!c));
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
