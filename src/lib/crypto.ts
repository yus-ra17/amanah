/**
 * Small wrappers around the Web Crypto API.
 * All encryption happens in the browser. Keys never leave the device.
 */

export type Sealed = { iv: string; ct: string };

const enc = new TextEncoder();
const dec = new TextDecoder();

/** PBKDF2 work factor. High enough to slow offline guessing, low enough for budget phones. */
const KDF_ITERATIONS = 210_000;

export const toB64 = (bytes: ArrayBuffer | Uint8Array): string => {
  let s = '';
  new Uint8Array(bytes).forEach((c) => (s += String.fromCharCode(c)));
  return btoa(s);
};

export const fromB64 = (b64: string): Uint8Array<ArrayBuffer> =>
  Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

export const randomBytes = (n: number): Uint8Array<ArrayBuffer> =>
  crypto.getRandomValues(new Uint8Array(n));

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', enc.encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Derives an AES-256-GCM key from a PIN or recovery code. */
export async function deriveKey(secret: string, salt: Uint8Array<ArrayBuffer>): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey('raw', enc.encode(secret), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: KDF_ITERATIONS, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export const importDataKey = (raw: Uint8Array<ArrayBuffer>): Promise<CryptoKey> =>
  crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);

export async function seal(key: CryptoKey, bytes: Uint8Array<ArrayBuffer>): Promise<Sealed> {
  const iv = randomBytes(12);
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes);
  return { iv: toB64(iv), ct: toB64(ct) };
}

/** Throws if the key is wrong or the data was changed. */
export async function unseal(key: CryptoKey, box: Sealed): Promise<Uint8Array<ArrayBuffer>> {
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(box.iv) }, key, fromB64(box.ct));
  return new Uint8Array(pt);
}

export const sealJson = (key: CryptoKey, value: unknown) =>
  seal(key, enc.encode(JSON.stringify(value)));

export const unsealJson = async <T>(key: CryptoKey, box: Sealed): Promise<T> =>
  JSON.parse(dec.decode(await unseal(key, box))) as T;

/** True if `secret` opens `box` (sealed with a key derived from `salt`). */
export async function opens(secret: string, salt: string, box: Sealed): Promise<Uint8Array<ArrayBuffer> | null> {
  try {
    return await unseal(await deriveKey(secret, fromB64(salt)), box);
  } catch {
    return null;
  }
}

/* ---------- recovery codes ---------- */

const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

/** 12 characters from a 31-letter alphabet (~59 bits), shown as XXXX-XXXX-XXXX. */
export function newRecoveryCode(): string {
  const limit = 256 - (256 % ALPHABET.length); // avoid modulo bias
  const out: string[] = [];
  while (out.length < 12) {
    for (const b of randomBytes(16)) {
      if (b < limit && out.length < 12) out.push(ALPHABET[b % ALPHABET.length]);
    }
  }
  const c = out.join('');
  return `${c.slice(0, 4)}-${c.slice(4, 8)}-${c.slice(8)}`;
}

export const normaliseCode = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, '');

/** Public lookup id for an online backup. Reveals nothing about the code itself. */
export const backupLookupId = (code: string) => sha256Hex(`tilf-backup-id:${normaliseCode(code)}`);
