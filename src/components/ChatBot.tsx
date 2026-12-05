'use client';

import { useEffect, useRef, useState } from 'react';
import { LogoMark } from '@/components/brand/Logo';
import { langInfo, type ShopLang, type UiLang } from '@/lib/i18n/languages';
import { addisListenLang, canRecord, listenAddis, type Recording } from '@/lib/addis/client';
import { speakLines, stopSpeaking } from '@/lib/speech';

/** Emojis are for the eyes; strip them before reading aloud. */
const forVoice = (s: string) => s.replace(/\p{Extended_Pictographic}|\uFE0F/gu, '').replace(/\s+/g, ' ').trim().slice(0, 580);

type Msg = { who: 'u' | 'b'; text: string };

type ChatText = { speak: string; listen: string; fab: string; title: string; sub: string; ph: string; send: string; close: string; typing: string; fail: string; welcome: string; tips: string[] };

/** Chat strings. Non-English text is a first draft for native-speaker review. */
const T: Record<UiLang, { shop: ChatText; safe: Pick<ChatText, 'welcome' | 'tips'> }> = {
  en: {
    shop: {
      speak: 'Speak to Amanah', listen: 'Listening… speak now', fab: 'Type & ask Amanah', title: 'Amanah AI', sub: 'Here to help 💚', ph: 'Ask me anything…', send: 'Send', close: 'Close', typing: 'Amanah is typing…',
      fail: 'Sorry, I could not answer just now 🌿 Please try again in a moment.',
      welcome: 'Hello and welcome 🌸\nI\'m Amanah, your assistant. Take a deep breath, there is no rush 💚\nAsk me anything about how to use the app, in your own language 😊',
      tips: ['How do I add to cart? 🛍️', 'How do I change the language? 🌍', 'How does voice help work? 🎙️'],
    },
    safe: {
      welcome: 'You are not alone 🤍\nI\'m Amanah. This is your private space, and none of this is your fault 🌸\nTell me what is happening, or ask how any tool works. I\'m here with you 💚',
      tips: ['What should I do first? 🌱', 'How do I report him? 📝', 'How do I keep proof safe? 🔒'],
    },
  },
  am: {
    shop: {
      speak: 'ለአማናህ ተናገሪ', listen: 'እያዳመጥኩ ነው… አሁን ተናገሪ', fab: 'ጽፈሽ አማናህን ጠይቂ', title: 'አማናህ AI', sub: 'ልረዳሽ ዝግጁ ነኝ 💚', ph: 'ማንኛውንም ጠይቂኝ…', send: 'ላኪ', close: 'ዝጊ', typing: 'አማናህ እየጻፈች ነው…',
      fail: 'ይቅርታ፣ አሁን መመለስ አልቻልኩም 🌿 እባክሽ ትንሽ ቆይተሽ እንደገና ሞክሪ።',
      welcome: 'ሰላም፣ እንኳን ደህና መጣሽ 🌸\nእኔ አማናህ ነኝ፣ ረዳትሽ። በረጅሙ ተንፈሺ፣ ምንም ቸኮላ የለም 💚\nመተግበሪያውን እንዴት እንደምትጠቀሚ በቋንቋሽ ጠይቂኝ 😊',
      tips: ['እንዴት ወደ ጋሪ እጨምራለሁ? 🛍️', 'ቋንቋ እንዴት እቀይራለሁ? 🌍', 'የድምፅ እርዳታ እንዴት ይሠራል? 🎙️'],
    },
    safe: {
      welcome: 'ብቻሽን አይደለሽም 🤍\nእኔ አማናህ ነኝ። ይህ የግልሽ ቦታ ነው፣ ይህ ሁሉ ያንቺ ጥፋት አይደለም 🌸\nምን እየሆነ እንደሆነ ንገሪኝ፣ ወይም ማንኛውም መሳሪያ እንዴት እንደሚሠራ ጠይቂኝ። ከአንቺ ጋር ነኝ 💚',
      tips: ['መጀመሪያ ምን ላድርግ? 🌱', 'እንዴት ሪፖርት አደርጋለሁ? 📝', 'ማስረጃዬን እንዴት እጠብቃለሁ? 🔒'],
    },
  },
  om: {
    shop: {
      speak: 'Amanaahitti dubbadhu', listen: 'Dhaggeeffachaa jira… amma dubbadhu', fab: 'Barreessii Amanaah gaafadhu', title: 'Amanaah AI', sub: 'Si gargaaruuf qophiidha 💚', ph: 'Waan barbaadde na gaafadhu…', send: 'Ergi', close: 'Cufi', typing: 'Amanaah barreessaa jirti…',
      fail: 'Dhiifama, amma deebisuu hin dandeenye 🌿 Maaloo yeroo muraasa booda irra deebi\'ii yaali.',
      welcome: 'Akkam, baga nagaan dhufte 🌸\nAni Amanaah, gargaartuu keeti. Suuta jedhi, ariifannaan hin jiru 💚\nAkkaataa appicha itti fayyadamtu afaan keetiin na gaafadhu 😊',
      tips: ['Akkamitti gaaritti dabala? 🛍️', 'Afaan akkamitti jijjiira? 🌍', 'Gargaarsi sagalee akkamitti hojjeta? 🎙️'],
    },
    safe: {
      welcome: 'Ati kophaa miti 🤍\nAni Amanaah. Kun bakka dhuunfaa keeti, kun hundi balleessaa kee miti 🌸\nWaan ta\'aa jiru natti himi, ykn meeshaan kamiyyuu akkamitti akka hojjetu na gaafadhu. Si bira jira 💚',
      tips: ['Jalqaba maal gochuu qaba? 🌱', 'Akkamitti gabaasa? 📝', 'Ragaa koo akkamitti eega? 🔒'],
    },
  },
  ti: {
    shop: {
      speak: 'ንኣማናህ ተዛረቢ', listen: 'ይሰምዕ ኣለኹ… ሕጂ ተዛረቢ', fab: 'ጽሒፍኪ ኣማናህ ሕተቲ', title: 'ኣማናህ AI', sub: 'ክሕግዘኪ ድሉው እየ 💚', ph: 'ዝኾነ ሕተትኒ…', send: 'ስደዲ', close: 'ዕጸዊ', typing: 'ኣማናህ ትጽሕፍ ኣላ…',
      fail: 'ይቅሬታ፣ ሕጂ ክምልስ ኣይከኣልኩን 🌿 በጃኺ ድሕሪ ቁሩብ እንደገና ፈትኒ።',
      welcome: 'ሰላም፣ እንቋዕ ብደሓን መጻእኪ 🌸\nኣነ ኣማናህ እየ፣ ሓጋዚትኺ። ብቐስታ ተንፍሲ፣ ህጹጽ የለን 💚\nነቲ መተግበሪ ብኸመይ ከም እትጥቀምሉ ብቋንቋኺ ሕተትኒ 😊',
      tips: ['ናብ ጋሪ ብኸመይ እውስኽ? 🛍️', 'ቋንቋ ብኸመይ እቕይር? 🌍', 'ሓገዝ ድምጺ ብኸመይ ይሰርሕ? 🎙️'],
    },
    safe: {
      welcome: 'በይንኺ ኣይኮንኪን 🤍\nኣነ ኣማናህ እየ። እዚ ናይ ብሕትኺ ቦታ እዩ፣ እዚ ኹሉ ጌጋኺ ኣይኮነን 🌸\nእንታይ ይኸውን ከም ዘሎ ንገርኒ፣ ወይ ዝኾነ መሳርሒ ብኸመይ ከም ዝሰርሕ ሕተትኒ። ምሳኺ እየ 💚',
      tips: ['ቀዳማይ እንታይ ክገብር? 🌱', 'ብኸመይ ሪፖርት እገብር? 📝', 'መርትዖይ ብኸመይ እሕሉ? 🔒'],
    },
  },
  ar: {
    shop: {
      speak: 'تحدثي إلى أمانة', listen: 'أستمع… تحدثي الآن', fab: 'اكتبي واسألي أمانة', title: 'أمانة AI', sub: 'هنا لمساعدتك 💚', ph: 'اسأليني أي شيء…', send: 'إرسال', close: 'إغلاق', typing: 'أمانة تكتب…',
      fail: 'عذرًا، لم أستطع الرد الآن 🌿 حاولي مرة أخرى بعد قليل.',
      welcome: 'مرحبًا وأهلًا بك 🌸\nأنا أمانة، مساعدتك. خذي نفسًا عميقًا، لا داعي للعجلة 💚\nاسأليني عن أي شيء في استخدام التطبيق، بلغتك 😊',
      tips: ['كيف أضيف إلى السلة؟ 🛍️', 'كيف أغيّر اللغة؟ 🌍', 'كيف تعمل المساعدة الصوتية؟ 🎙️'],
    },
    safe: {
      welcome: 'لستِ وحدك 🤍\nأنا أمانة. هذه مساحتك الخاصة، وكل هذا ليس ذنبك 🌸\nأخبريني بما يحدث، أو اسألي كيف تعمل أي أداة. أنا معك 💚',
      tips: ['ماذا أفعل أولًا؟ 🌱', 'كيف أبلّغ عنه؟ 📝', 'كيف أحفظ الأدلة بأمان؟ 🔒'],
    },
  },
  so: {
    shop: {
      speak: 'La hadal Amanah', listen: 'Waan dhegaysanayaa… hadda hadal', fab: 'Qor oo weydii Amanah', title: 'Amanah AI', sub: 'Waxaan u joogaa inaan ku caawiyo 💚', ph: 'Wax kasta i weydii…', send: 'Dir', close: 'Xir', typing: 'Amanah way qoraysaa…',
      fail: 'Raali ahow, hadda ma jawaabi karin 🌿 Fadlan mar kale isku day wax yar kadib.',
      welcome: 'Salaan, ku soo dhawoow 🌸\nWaxaan ahay Amanah, caawiyahaaga. Si tartiib ah u neefso, degdeg ma jiro 💚\nI weydii sida loo isticmaalo app-ka, luqaddaada 😊',
      tips: ['Sideen gaadhiga ugu daraa? 🛍️', 'Sideen luqadda u beddelaa? 🌍', 'Caawinta codku sidee u shaqeysaa? 🎙️'],
    },
    safe: {
      welcome: 'Kaligaa ma tihid 🤍\nWaxaan ahay Amanah. Kani waa meeshaada gaarka ah, waxan oo dhan ma aha qaladkaaga 🌸\nIi sheeg waxa dhacaya, ama i weydii sida qalab kasta u shaqeeyo. Waan kula joogaa 💚',
      tips: ['Maxaan marka hore sameeyaa? 🌱', 'Sideen u soo sheegaa? 📝', 'Sideen caddeymaha u ilaaliyaa? 🔒'],
    },
  },
};

/**
 * "Amanah AI": a small chat button that opens an AI helper (Addis AI). Works in every language of the app.
 * In the shop it only explains shopping; inside the safety space it explains every tool.
 */
export default function ChatBot({ lang, mode, voiceFab }: { lang: ShopLang; mode: 'shop' | 'safe'; /** Also show a 'speak' button that opens the chat and listens at once. */ voiceFab?: boolean }) {
  const ui = langInfo(lang).ui;
  const base = T[ui].shop;
  const welcome = mode === 'safe' ? T[ui].safe.welcome : base.welcome;
  const tips = mode === 'safe' ? T[ui].safe.tips : base.tips;

  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recRef = useRef<Recording | null>(null);
  const [listening, setListening] = useState(false);

  useEffect(() => () => { recRef.current?.cancel(); stopSpeaking(); }, []);

  // A fresh welcome in the current language each time she opens it.
  useEffect(() => {
    if (open) setMsgs((m) => (m.length === 0 ? [{ who: 'b', text: welcome }] : m));
  }, [open, welcome]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: 1e6, behavior: 'smooth' });
  }, [msgs, busy]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 150);
  }, [open]);

  const ask = async (text: string, spoken?: ShopLang) => {
    const q = text.trim();
    if (!q || busy) return;
    setInput('');
    const history = msgs.slice(1); // skip the welcome
    setMsgs((m) => [...m, { who: 'u', text: q }]);
    setBusy(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message: q, history, lang: spoken ?? lang, mode }),
      });
      const json = res.ok ? ((await res.json()) as { reply?: string }) : null;
      const reply = json?.reply || base.fail;
      setMsgs((m) => [...m, { who: 'b', text: reply }]);
      // She spoke, so answer out loud, in the language she spoke.
      if (spoken) speakLines([{ text: forVoice(reply), lang: spoken }]);
    } catch {
      setMsgs((m) => [...m, { who: 'b', text: base.fail }]);
    } finally {
      setBusy(false);
    }
  };

  /** Listen once (Addis AI works out the language), then ask. Tap again to stop early. */
  const talk = () => {
    if (recRef.current) return recRef.current.stop();
    if (!canRecord()) return setMsgs((m) => [...m, { who: 'b', text: base.fail }]);
    stopSpeaking();
    const prefer = lang === 'en' ? 'en' : addisListenLang(lang) ?? 'en';
    const r = listenAddis('auto', 12000, prefer);
    recRef.current = r;
    setListening(true);
    r.result.then((text) => {
      recRef.current = null;
      setListening(false);
      if (text) ask(text, (r.heardLang() ?? prefer) as ShopLang);
    });
  };

  const openAndTalk = () => {
    setOpen(true);
    setTimeout(talk, 250);
  };

  return (
    <>
      {!open && voiceFab && (
        <button type="button" className="voicefab" aria-label={base.speak} onClick={openAndTalk}>
          <span aria-hidden="true">🎙️</span> {base.speak}
        </button>
      )}
      {!open && (
        <button type="button" className="chatfab" aria-label={base.title} onClick={() => setOpen(true)}>
          <span className="chatfab-ic" aria-hidden="true">💬</span>
          <span className="chatfab-tx">{base.fab}</span>
          <span className="chatfab-lb" aria-hidden="true">AI</span>
        </button>
      )}

      {open && (
        <section className="chat" role="dialog" aria-modal="true" aria-label={base.title} dir={langInfo(lang).dir} lang={lang}>
          <header className="chathead">
            <LogoMark size={34} />
            <div style={{ flex: 1 }}>
              <b>{base.title}</b>
              <small>{base.sub}</small>
            </div>
            <button type="button" className="chatx" aria-label={base.close} onClick={() => setOpen(false)}>✕</button>
          </header>

          <div className="chatlog" ref={logRef} aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={`cm ${m.who}`}>{m.text}</div>
            ))}
            {msgs.length === 1 && !busy && (
              <div className="chattips">
                {tips.map((t) => (
                  <button key={t} type="button" onClick={() => ask(t)}>{t}</button>
                ))}
              </div>
            )}
            {busy && (
              <div className="cm b typing" aria-label={base.typing}><i /><i /><i /></div>
            )}
          </div>

          <form className="chatin" onSubmit={(e) => { e.preventDefault(); ask(input); }}>
            <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} placeholder={listening ? base.listen : base.ph} aria-label={base.ph} maxLength={600} />
            <button type="button" className={`chatmic ${listening ? 'on' : ''}`} aria-pressed={listening} aria-label={base.speak} onClick={talk}>🎙️</button>
            <button type="submit" disabled={busy || !input.trim()} aria-label={base.send}>➤</button>
          </form>
        </section>
      )}
    </>
  );
}
