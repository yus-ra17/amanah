/**
 * Ethiopian organizations that support women facing gender-based violence,
 * shown after every card's result and on "Get help now".
 *
 * Sources (checked by the team, December 2026):
 *  - 7711: national toll-free GBV hotline run by EWLA, in Amharic, Afaan Oromo and Tigrigna
 *    (UNFPA Ethiopia: https://ethiopia.unfpa.org/en/news/unfpa-supported-hotline-sexual-and-gender-based-violence-launched
 *     and https://ethiopia.unfpa.org/en/news/hotline-service-helping-gbv-survivors-seek-legal-aid-protection)
 *  - 991: police emergency (Addis Ababa Police Commission: https://addispolice.gov.et/emergency)
 *  - 929: GBV helpline (ITU important numbers for Ethiopia:
 *    https://www.itu.int/net/itu-t/inrdb/e129_important_numbers.aspx?country=69)
 *  - Websites from each organization.
 * Re-check numbers and links before launch. Descriptions in om/ti/ar/so are drafts.
 */
import type { CaseId } from '@/lib/cases';
import type { Bi } from '@/lib/i18n/strings';

export type SupportOrg = {
  id: string;
  name: string;
  /** Short name for the round badge */
  short: string;
  color: string;
  about: Bi;
  phone?: string;
  web?: string;
  /** Cards this organization is most relevant to (shown first for those). */
  bestFor: CaseId[] | 'all';
};

export const HOTLINES = {
  gbv: '7711',
  police: '991',
  gbv2: '929',
};

export const SUPPORT_ORGS: SupportOrg[] = [
  {
    id: 'ewla', name: 'Ethiopian Women Lawyers Association (EWLA)', short: 'EWLA', color: '#3346c7',
    phone: '7711', web: 'https://ewla.org.et/', bestFor: 'all',
    about: {
      en: 'Free legal advice and support for survivors. Hotline in Amharic, Afaan Oromo and Tigrinya.',
      am: 'ለተጎጂዎች ነጻ የሕግ ምክርና ድጋፍ። የስልክ መስመሩ በአማርኛ፣ በአፋን ኦሮሞና በትግርኛ ይሰራል።',
      om: 'Gorsa seeraa fi deeggarsa bilisaa miidhamtootaaf. Sarara bilbilaa Afaan Amaaraa, Afaan Oromoo fi Tigrinyaan.',
      ti: 'ንግዳያት ብናጻ ሕጋዊ ምኽርን ደገፍን። መስመር ተሌፎን ብኣምሓርኛ፣ ኦሮምኛን ትግርኛን።',
      ar: 'استشارة ودعم قانوني مجاني للناجيات. الخط الساخن بالأمهرية والأورومو والتغرينية.',
      so: 'Talo iyo taageero sharci oo bilaash ah oo loogu talagalay badbaadayaasha. Khadka waa Amxaari, Oromo iyo Tigrinya.',
    },
  },
  {
    id: 'awsad', name: "Association for Women's Sanctuary and Development (AWSAD)", short: 'AWSAD', color: '#2e7d32',
    web: 'https://awsadethiopia.org.et/', bestFor: ['partner', 'tracking', 'doxx', 'threat'],
    about: {
      en: 'Safe shelter, counselling and legal help for women facing violence.',
      am: 'ጥቃት ለደረሰባቸው ሴቶች ደህንነቱ የተጠበቀ መጠለያ፣ የምክር አገልግሎትና የሕግ እርዳታ።',
      om: 'Iddoo jireenyaa nagaa, gorsa fi gargaarsa seeraa dubartoota miidhamaniif.',
      ti: 'ንዓመጽ ዘጋጠመን ደቂ ኣንስትዮ ውሑስ መዕቆቢ፣ ምኽርን ሕጋዊ ሓገዝን።',
      ar: 'مأوى آمن واستشارة نفسية ومساعدة قانونية للنساء المعرّضات للعنف.',
      so: 'Hoy ammaan ah, la-talin iyo caawimaad sharci oo loogu talagalay haweenka xadgudubku haleelay.',
    },
  },
  {
    id: 'setaweet', name: 'Setaweet Movement', short: 'S', color: '#7b1fa2',
    web: 'https://setaweet.com/', bestFor: ['silence', 'deepfake', 'hacked', 'messages', 'partner'],
    about: {
      en: 'Feminist movement offering psychosocial support and awareness on gender-based violence.',
      am: 'የስነ-ልቦና ድጋፍና ስለ ጾታዊ ጥቃት ግንዛቤ የሚሰጥ የሴቶች ንቅናቄ።',
      om: 'Sochii dubartootaa deeggarsa xinsammuu fi hubannoo miidhaa saalaa kennu.',
      ti: 'ስነ-ኣእምሮኣዊ ደገፍን ብዛዕባ ጾታዊ ዓመጽ ግንዛበን ዝህብ ምንቅስቓስ ደቂ ኣንስትዮ።',
      ar: 'حركة نسوية تقدّم دعمًا نفسيًا وتوعية حول العنف القائم على النوع الاجتماعي.',
      so: 'Dhaqdhaqaaq haween oo bixiya taageero nafsi iyo wacyigelin ku saabsan xadgudubka jinsiga.',
    },
  },
  {
    id: 'tco', name: 'Tsigereda Charity Organization (TCO)', short: 'TCO', color: '#c2185b',
    web: 'https://tcocharity.org.et/', bestFor: ['threat', 'deepfake', 'messages'],
    about: {
      en: 'Help after sexual violence: counselling, legal aid and referrals.',
      am: 'ከጾታዊ ጥቃት በኋላ እርዳታ፦ የምክር አገልግሎት፣ የሕግ ድጋፍና ሪፈራል።',
      om: 'Gargaarsa booda miidhaa saalaa: gorsa, gargaarsa seeraa fi ergama.',
      ti: 'ድሕሪ ጾታዊ ዓመጽ ሓገዝ፦ ምኽሪ፣ ሕጋዊ ሓገዝን ምሕላፍን።',
      ar: 'مساعدة بعد العنف الجنسي: استشارة ومساعدة قانونية وإحالات.',
      so: 'Caawimaad kadib xadgudub galmo: la-talin, gargaar sharci iyo gudbin.',
    },
  },
  {
    id: 'newa', name: "Network of Ethiopian Women's Associations (NEWA)", short: 'NEWA', color: '#b26a00',
    web: 'https://newaethiopia.org/', bestFor: [],
    about: {
      en: 'A network of women-led organizations that can connect you to support near you.',
      am: 'በአቅራቢያሽ ካለ ድጋፍ ሊያገናኝሽ የሚችል የሴቶች ድርጅቶች ኅብረት።',
      om: 'Walitti hidhamiinsa dhaabbilee dubartootaa kan si bira jiru deeggarsa waliin si wal qunnamsiisu.',
      ti: 'ኣብ ጥቓኺ ዘሎ ደገፍ ከራኽበኪ ዝኽእል ኔትወርክ ትካላት ደቂ ኣንስትዮ።',
      ar: 'شبكة منظمات نسائية يمكنها ربطكِ بالدعم القريب منكِ.',
      so: 'Shabakad ururo haween ah oo kugu xiri kara taageero kuu dhow.',
    },
  },
];

/** Organizations for a card: the most relevant first, everyone else after. */
export function orgsFor(caseId?: CaseId | null): SupportOrg[] {
  if (!caseId) return SUPPORT_ORGS;
  const rank = (o: SupportOrg) => (o.bestFor === 'all' ? 0 : o.bestFor.includes(caseId) ? 1 : 2);
  return [...SUPPORT_ORGS].sort((a, b) => rank(a) - rank(b));
}

export const siteLabel = (url: string) => url.replace(/^https?:\/\//, '').replace(/\/$/, '');
