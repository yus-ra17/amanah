/** Help directory entries as the browser sees them (no private fields). */
import { UI } from '@/lib/i18n/strings';

export type Org = {
  id: string;
  nameEn: string;
  nameAm: string;
  roleEn: string;
  roleAm: string;
  phone: string | null;
  sms: string | null;
  acceptsReports: boolean;
  verifiedAt: string | null;
  /** true for the built-in placeholders shown when the server is unreachable */
  sample?: boolean;
};

/** Offline fallback: the SAMPLE directory from the strings file. Reports cannot be sent to these. */
export const SAMPLE_ORGS: Org[] = (['d1', 'd2', 'd3', 'd4'] as const).map((k, i) => ({
  id: `sample-${k}`,
  nameEn: UI.en[k],
  nameAm: UI.am[k] ?? UI.en[k],
  roleEn: UI.en[`${k}r`],
  roleAm: UI.am[`${k}r`] ?? UI.en[`${k}r`],
  phone: null,
  sms: null,
  acceptsReports: i < 3,
  verifiedAt: null,
  sample: true,
}));

/**
 * Fetches the directory. Deliberately not written to localStorage: plain-text help
 * contacts on the phone would give the disguise away. The service worker keeps the
 * last response for offline use.
 */
export async function loadDirectory(): Promise<Org[]> {
  try {
    const res = await fetch('/api/directory');
    if (res.ok) {
      const { orgs } = (await res.json()) as { orgs: Org[] };
      if (orgs.length) return orgs;
    }
  } catch {
    /* offline and not cached */
  }
  return SAMPLE_ORGS;
}
