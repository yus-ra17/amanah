import 'server-only';
import { createHash } from 'node:crypto';

/** Salted one-way hash for rate-limit keys. The raw value is never stored. */
export function rateKey(kind: 'device' | 'ip', value: string): string {
  const salt = process.env.REPORT_HASH_SALT ?? '';
  return createHash('sha256').update(`${kind}:${salt}:${value}`).digest('hex');
}

export function clientIp(headers: Headers): string {
  return headers.get('x-forwarded-for')?.split(',')[0]?.trim() || headers.get('x-real-ip') || 'unknown';
}

/** Rejects cross-site form posts. Same-origin fetches send a matching Origin header. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(req.url).host;
  } catch {
    return false;
  }
}
