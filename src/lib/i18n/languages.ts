/**
 * Languages offered on the first page and in the shop.
 *
 * The safety space itself only has English and Amharic text (see strings.ts), so each
 * shop language names the safety language it opens with. Translations for the other
 * languages must be reviewed by native speakers before launch.
 */
import type { Lang } from '@/lib/i18n/strings';

export type ShopLang = 'en' | 'am' | 'om' | 'ti' | 'ar' | 'sid' | 'so';
/** Languages that have their own shop text. Sidama borrows Amharic until it is translated. */
export type UiLang = Exclude<ShopLang, 'sid'>;

export type LangInfo = {
  code: ShopLang;
  /** The language written in itself. */
  native: string;
  /** English name, also what the voice reads out. */
  english: string;
  dir: 'ltr' | 'rtl';
  /** Which shop text to show. */
  ui: UiLang;
  /** Language the safety space opens in. */
  safety: Lang;
  /** Speech recognition language. */
  recog: string;
  /** Speech synthesis voices to try, in order, by BCP-47 prefix. */
  voices: string[];
  /** Words a person might say to pick this language by voice. */
  say: string[];
};

export const LANGS: LangInfo[] = [
  {
    code: 'en', native: 'English', english: 'English', dir: 'ltr', ui: 'en', safety: 'en',
    recog: 'en-US', voices: ['en'],
    say: ['english', 'እንግሊዝኛ', 'انجليزي', 'إنجليزي', 'ingiliz'],
  },
  {
    code: 'am', native: 'አማርኛ', english: 'Amharic', dir: 'ltr', ui: 'am', safety: 'am',
    recog: 'am-ET', voices: ['am'],
    say: ['amharic', 'amarigna', 'amarinya', 'amharinya', 'amarna', 'አማርኛ', 'أمهري', 'امهرية'],
  },
  {
    code: 'om', native: 'Afaan Oromoo', english: 'Oromo', dir: 'ltr', ui: 'om', safety: 'en',
    recog: 'om', voices: ['om', 'en'],
    say: ['oromo', 'oromoo', 'oromiffa', 'oromifa', 'oromigna', 'afaan', 'afan', 'ኦሮምኛ', 'ኦሮሞ', 'أورومو'],
  },
  {
    code: 'ti', native: 'ትግርኛ', english: 'Tigrinya', dir: 'ltr', ui: 'ti', safety: 'am',
    recog: 'ti', voices: ['ti', 'am'],
    say: ['tigrinya', 'tigrigna', 'tigrinia', 'tigrina', 'ትግርኛ', 'ትግረኛ', 'تيغرينيا', 'تجرينيا'],
  },
  {
    code: 'ar', native: 'العربية', english: 'Arabic', dir: 'rtl', ui: 'ar', safety: 'en',
    recog: 'ar-SA', voices: ['ar'],
    say: ['arabic', 'arabi', 'arabiya', 'አረብኛ', 'عربي', 'العربية', 'عربية'],
  },
  {
    code: 'sid', native: 'Sidaamu Afoo', english: 'Sidama', dir: 'ltr', ui: 'am', safety: 'am',
    recog: 'am-ET', voices: ['am'],
    say: ['sidama', 'sidamigna', 'sidamo', 'sidaamu', 'sidaama', 'ሲዳምኛ', 'ሲዳማ', 'سيداما'],
  },
  {
    code: 'so', native: 'Soomaali', english: 'Somali', dir: 'ltr', ui: 'so', safety: 'en',
    recog: 'so-SO', voices: ['so', 'en'],
    say: ['somali', 'soomaali', 'somalia', 'ሶማሊኛ', 'صومالي'],
  },
];

export const langInfo = (code: ShopLang): LangInfo => LANGS.find((l) => l.code === code) ?? LANGS[0];

const NUMBER_WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7,
  'አንድ': 1, 'ሁለት': 2, 'ሶስት': 3, 'ሦስት': 3, 'አራት': 4, 'አምስት': 5, 'ስድስት': 6, 'ሰባት': 7,
  'واحد': 1, 'اثنين': 2, 'اثنان': 2, 'ثلاثة': 3, 'اربعة': 4, 'أربعة': 4, 'خمسة': 5, 'ستة': 6, 'سبعة': 7,
};

/** Works out which language a spoken phrase means: by name, or by its number on the page. */
export function matchSpokenLang(phrases: string[]): ShopLang | null {
  for (const raw of phrases) {
    const text = raw.toLowerCase().trim();
    if (!text) continue;
    for (const l of LANGS) if (l.say.some((w) => text.includes(w.toLowerCase()))) return l.code;
    const digit = text.match(/\b([1-7])\b/);
    let n = digit ? Number(digit[1]) : 0;
    if (!n) {
      const word = Object.keys(NUMBER_WORDS).find((w) => text.split(/\s+/).includes(w));
      n = word ? NUMBER_WORDS[word] : 0;
    }
    if (n >= 1 && n <= LANGS.length) return LANGS[n - 1].code;
  }
  return null;
}
