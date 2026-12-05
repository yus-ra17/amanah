/** Public settings. Set them in Vercel → Project → Settings → Environment Variables. */

/** Ethiopian Federal Police emergency line. Verify before launch. */
export const EMERGENCY_NUMBER = process.env.NEXT_PUBLIC_EMERGENCY_NUMBER || '991';

/** Minutes of inactivity before the safety space locks itself. */
export const IDLE_LOCK_MS = 3 * 60 * 1000;
