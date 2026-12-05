/**
 * Who she can consult, shown under each case card and used for the report.
 * 7711 is the gender-based violence line the report goes to. Verify every number before launch.
 */
import type { CaseId } from '@/lib/cases';
import type { Lang } from '@/lib/i18n/strings';

export const GBV_NUMBER = '7711';
export const POLICE_NUMBER = '991';

type L = Partial<Record<Lang, string>> & { en: string };
const pick = (o: L, lang: Lang) => o[lang] ?? (lang === 'ti' ? o.am : undefined) ?? o.en;

const TXT = {
  consult: { en: 'You can consult', am: 'ማማከር ትችያለሽ', om: 'Gorsa argachuu dandeessa', ti: 'ክትማኸሪ ትኽእሊ', ar: 'يمكنكِ استشارة', so: 'Waad la tashan kartaa' },
  gbv: { en: 'Gender-based violence line', am: 'የጾታ ጥቃት መስመር', om: 'Sarara miidhaa saalaa', ti: 'መስመር ጾታዊ ዓመጽ', ar: 'خط العنف القائم على النوع', so: 'Khadka rabshadaha jinsiga' },
  gbvNote: { en: 'Free and confidential', am: 'ነጻ እና ሚስጥራዊ', om: 'Bilisaa fi icciitii', ti: 'ብነጻን ብምስጢርን', ar: 'مجاني وسري', so: 'Bilaash iyo qarsoodi' },
  police: { en: 'Police (if you are in danger)', am: 'ፖሊስ (አደጋ ላይ ከሆንሽ)', om: 'Poolisii (balaa keessa yoo jirte)', ti: 'ፖሊስ (ኣብ ሓደጋ እንተሎኺ)', ar: 'الشرطة (إذا كنتِ في خطر)', so: 'Booliska (haddii aad khatar ku jirto)' },
  cyber: { en: 'Police cybercrime unit', am: 'የፖሊስ የሳይበር ወንጀል ክፍል', om: 'Kutaa yakka saayibarii poolisii', ti: 'ክፍሊ ሳይበር ገበን ፖሊስ', ar: 'وحدة الجرائم الإلكترونية في الشرطة', so: 'Qaybta dambiyada internetka ee booliska' },
  call: { en: 'Call', am: 'ደውዪ', om: 'Bilbili', ti: 'ደውሊ', ar: 'اتصال', so: 'Wac' },
  sms: { en: 'SMS', am: 'SMS', om: 'SMS', ti: 'SMS', ar: 'رسالة', so: 'SMS' },
} satisfies Record<string, L>;

export const ct = (k: keyof typeof TXT, lang: Lang) => pick(TXT[k], lang);

export type Contact = { name: string; note?: string; number: string; sms?: boolean };

/** Contacts shown for a case. 7711 always first; police for danger, cybercrime for online attacks. */
export function contactsFor(id: CaseId, lang: Lang): Contact[] {
  const list: Contact[] = [{ name: ct('gbv', lang), note: ct('gbvNote', lang), number: GBV_NUMBER, sms: true }];
  const online: CaseId[] = ['hacked', 'threat', 'silence', 'deepfake', 'doxx', 'messages'];
  if (online.includes(id)) list.push({ name: ct('cyber', lang), number: POLICE_NUMBER });
  else list.push({ name: ct('police', lang), number: POLICE_NUMBER });
  return list;
}
