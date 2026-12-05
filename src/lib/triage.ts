/**
 * Triage: which questions to ask, what the answers suggest, and which steps to show.
 * Reviewed rules table (Addendum 18.5). Pure functions, easy to unit-test.
 */
import { Q, READ, type Answers, type Bi, type Box, type Question } from '@/lib/i18n/strings';

export const questionsFor = (box: Box, ans: Answers): Question[] =>
  Q[box].filter((q) => !q.when || q.when(ans));

/** Ordered advice keys (see ADV) for the answers given. */
export function adviceFor(box: Box, a: Answers): string[] {
  const y = (k: string) => a[k] === 'yes';
  const maybe = (k: string) => a[k] === 'yes' || a[k] === 'ns';
  const out: string[] = [];
  const add = (k: string) => {
    if (!out.includes(k)) out.push(k);
  };

  if (box === 'A') {
    if (y('paid')) add('stoppay');
    else if (maybe('money')) add('nopay');
    if (maybe('more')) {
      add('nosend');
      add('nomeet');
    }
    if (maybe('marry')) add('coerce');
    if (y('deadline')) add('deadline');
    add(y('proof') ? 'preblock' : 'bluff');
    ['tell', 'proof', 'stopreply', 'lock'].forEach(add);
  } else if (box === 'B') {
    if (maybe('minor')) add('minor');
    if (y('talk')) add('talk');
    if (maybe('public') || maybe('visible')) add('takedown');
    if (maybe('family')) add('family');
    ['preblock', 'proof', 'tell', 'lock'].forEach(add);
  } else {
    if (maybe('link')) add('link');
    if (y('rush')) add('deadline');
    add(y('proof') ? 'preblock' : 'bluff');
    if (maybe('access')) add('check');
    ['stopreply', 'tell', 'proof'].forEach(add);
  }
  return out;
}

/** One-line reading of the situation. Never says "you are definitely safe". */
export function readingFor(box: Box, a: Answers): Bi {
  if (box === 'A') return a.proof === 'yes' ? READ.A_real : READ.A_maybe;
  if (box === 'B') return READ.B;
  if (a.proof === 'yes' || (a.sent === 'yes' && a.access === 'yes')) return READ.C_real;
  if (a.proof === 'no' && a.sent !== 'yes') return READ.C_bluff;
  return READ.C_ns;
}
