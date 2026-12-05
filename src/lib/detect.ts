/**
 * Rule-based message checker. Runs on the phone only; it advises, it never reports.
 * Word lists live in strings.ts (CATS, CARE) and must be extended by native speakers.
 */
import { CARE, CATS, type Category } from '@/lib/i18n/strings';

export type DetectSummary = 'detNone' | 'detBluff' | 'detBlack' | 'detStalk' | 'detSex';
export type DetectNext = 'A' | 'C' | 'stalk' | 'reply' | null;

export type Detection = {
  cats: Category[];
  care: boolean;
  nums: string[];
  users: string[];
  links: string[];
  sum: DetectSummary;
  next: DetectNext;
};

const unique = <T,>(xs: T[]) => [...new Set(xs)];

export function detect(text: string): Detection {
  const s = ` ${text.toLowerCase()} `;
  const cats = (Object.keys(CATS) as Category[]).filter((c) => CATS[c].some((w) => s.includes(w.toLowerCase())));
  const care = CARE.some((w) => s.includes(w.toLowerCase()));
  // Ethiopian mobile numbers: +251 or 0, then 7 or 9, then 8 digits
  const nums = unique((text.match(/(\+251|0)[\s-]?[79](?:[\s-]?\d){8}/g) ?? []).map((x) => x.replace(/[\s-]/g, '')));
  const users = unique(text.match(/@[A-Za-z0-9_]{3,}/g) ?? []);
  const links = unique(text.match(/(https?:\/\/\S+|t\.me\/\S+|bit\.ly\/\S+)/gi) ?? []);

  const blackmail = cats.some((c) => c === 'money' || c === 'marriage' || c === 'exposure');
  let sum: DetectSummary = 'detNone';
  let next: DetectNext = null;
  if (blackmail && cats.includes('bluff') && !cats.includes('family')) [sum, next] = ['detBluff', 'C'];
  else if (blackmail) [sum, next] = ['detBlack', 'A'];
  else if (cats.includes('stalking')) [sum, next] = ['detStalk', 'stalk'];
  else if (cats.includes('sexual')) [sum, next] = ['detSex', 'reply'];
  else if (cats.includes('bluff')) [sum, next] = ['detBluff', 'C'];

  return { cats, care, nums, users, links, sum, next };
}
