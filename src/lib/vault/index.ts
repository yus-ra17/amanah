/**
 * The vault: everything she saves, encrypted on this phone.
 *
 * - A random 256-bit data key encrypts every saved item (AES-256-GCM).
 * - That key is wrapped twice: once with her PIN, once with her recovery code.
 * - The duress PIN and the delete PIN are checked by trying to open a sealed marker,
 *   so no fast PIN hash is ever stored.
 * - Nothing here talks to a server. Online backup (see backup.ts) uploads only ciphertext.
 */
import {
  type Sealed,
  backupLookupId,
  deriveKey,
  fromB64,
  importDataKey,
  newRecoveryCode,
  normaliseCode,
  opens,
  randomBytes,
  seal,
  sealJson,
  sha256Hex,
  toB64,
  unseal,
  unsealJson,
} from '@/lib/crypto';
import { idbGet, idbSet } from './idb';

export type ItemType = 'proof' | 'log' | 'time' | 'code' | 'outbox' | 'recovery';

export type ProofData = { img?: string; note?: string };
export type LogData = { to: string; category: string; num: string; user: string; plat: string; via: string };
export type TimeData = { date: string; plat: string; said: string; want: string };
export type CodeData = { phrase: string; num: string };
export type OutboxData = { payload: ReportPayload; to: string };
/** The recovery code of a vault created with the default PIN, kept locked so she can see it later. */
export type RecoveryData = { code: string };

export type ReportPayload = {
  orgId: string;
  deviceId: string;
  /** One of the 8 case ids (see lib/cases.ts) */
  category: string;
  /** What she answered yes or not sure to, in plain English for the partner */
  details: string[];
  num: string;
  user: string;
  plat: string;
  name: string;
  contact: 'none' | 'sms' | 'call';
  contactNumber: string;
  lang: string;
};

type DataOf = {
  proof: ProofData; log: LogData; time: TimeData; code: CodeData; outbox: OutboxData; recovery: RecoveryData;
};

export type VaultItem<T extends ItemType = ItemType> = {
  id: string;
  type: T;
  /** ISO timestamp */
  time: string;
  /** SHA-256 of time + data, shown as a fingerprint next to proof */
  hash: string;
  data: DataOf[T];
};

export type VaultConfig = {
  v: 2;
  deviceId: string;
  kdfSalt: string;
  wrapP: Sealed;
  dSalt: string;
  wrapD: Sealed;
  xSalt: string | null;
  wrapX: Sealed | null;
  rSalt: string;
  wrapR: Sealed;
  delAt?: number;
  sent?: { day: string; n: number };
  bk?: { at: number; where: 'bkFile' | 'bkOnline' };
};

export type BackupFile = { app: 'tilf'; v: 2; rSalt: string; wrapR: Sealed; items: Sealed[] };

export type Session = {
  decoy: boolean;
  key: CryptoKey | null;
  /** Raw data key, kept in memory only while open, so PINs can be changed without re-encrypting. */
  raw: Uint8Array<ArrayBuffer> | null;
  items: VaultItem[];
};

const CFG = 'cfg';
const ITEMS = 'items';

export const loadConfig = () => idbGet<VaultConfig>(CFG);
export const saveConfig = (cfg: VaultConfig) => idbSet(CFG, cfg);

/* ---------- open / unlock ---------- */

async function readItems(key: CryptoKey): Promise<VaultItem[]> {
  const boxes = (await idbGet<Sealed[]>(ITEMS)) ?? [];
  const out: VaultItem[] = [];
  for (const box of boxes) {
    try {
      out.push(await unsealJson<VaultItem>(key, box));
    } catch {
      /* skip anything that does not open */
    }
  }
  return out;
}

/**
 * The secret door. Returns a real session for her PIN, an empty decoy for the
 * duress PIN, or null (the number was just a wrong price).
 */
export async function tryPin(pin: string): Promise<Session | null> {
  const cfg = await loadConfig();
  if (!cfg || !/^\d{4,8}$/.test(pin)) return null;

  const raw = await opens(pin, cfg.kdfSalt, cfg.wrapP);
  if (raw) {
    const key = await importDataKey(raw);
    if (cfg.delAt && Date.now() > cfg.delAt) {
      await idbSet(ITEMS, []);
      delete cfg.delAt;
      await saveConfig(cfg);
    }
    return { decoy: false, key, raw, items: await readItems(key) };
  }
  if (await opens(pin, cfg.dSalt, cfg.wrapD)) return { decoy: true, key: null, raw: null, items: [] };
  return null;
}

/* ---------- saving ---------- */

async function persist(session: Session) {
  if (session.decoy || !session.key) return;
  const boxes: Sealed[] = [];
  for (const item of session.items) boxes.push(await sealJson(session.key, item));
  await idbSet(ITEMS, boxes);
}

/** Adds an item and returns the new list. The decoy saves nothing. */
export async function addItem<T extends ItemType>(session: Session, type: T, data: DataOf[T]): Promise<VaultItem[]> {
  if (session.decoy) return session.items;
  const time = new Date().toISOString();
  const item: VaultItem<T> = {
    id: crypto.randomUUID(),
    type,
    time,
    hash: await sha256Hex(`${time}|${JSON.stringify(data)}`),
    data,
  };
  session.items = [...session.items, item as VaultItem];
  await persist(session);
  return session.items;
}

export async function removeItem(session: Session, id: string): Promise<VaultItem[]> {
  if (session.decoy) return session.items;
  session.items = session.items.filter((i) => i.id !== id);
  await persist(session);
  return session.items;
}

export const itemsOf = <T extends ItemType>(items: VaultItem[], type: T) =>
  items.filter((i): i is VaultItem<T> => i.type === type);

/* ---------- first-time setup and restore ---------- */

export type SetupPins = { pin: string; duress: string; del?: string };
export type RestoreSource = { raw: Uint8Array<ArrayBuffer>; backup: BackupFile };

/** Creates the vault. Returns the new session and, for a fresh vault, the recovery code to show once. */
export async function setupVault(pins: SetupPins, restore?: RestoreSource): Promise<{ session: Session; code: string | null }> {
  const raw = restore?.raw ?? randomBytes(32);
  const kdfSalt = randomBytes(16);
  const dSalt = randomBytes(16);
  const xSalt = randomBytes(16);
  const rSalt = randomBytes(16);
  const code = restore ? null : newRecoveryCode();

  const cfg: VaultConfig = {
    v: 2,
    deviceId: crypto.randomUUID(),
    kdfSalt: toB64(kdfSalt),
    wrapP: await seal(await deriveKey(pins.pin, kdfSalt), raw),
    dSalt: toB64(dSalt),
    wrapD: await seal(await deriveKey(pins.duress, dSalt), randomBytes(16)),
    xSalt: pins.del ? toB64(xSalt) : null,
    wrapX: pins.del ? await seal(await deriveKey(pins.del, xSalt), randomBytes(16)) : null,
    rSalt: restore ? restore.backup.rSalt : toB64(rSalt),
    wrapR: restore ? restore.backup.wrapR : await seal(await deriveKey(normaliseCode(code!), rSalt), raw),
  };
  await saveConfig(cfg);
  await idbSet(ITEMS, restore ? restore.backup.items : []);

  const key = await importDataKey(raw);
  return { session: { decoy: false, key, raw, items: await readItems(key) }, code };
}

/** Opens a backup with a recovery code. Throws if the code is wrong. */
export async function openBackup(code: string, backup: BackupFile): Promise<RestoreSource> {
  const key = await deriveKey(normaliseCode(code), fromB64(backup.rSalt));
  return { raw: await unseal(key, backup.wrapR), backup };
}

export function isBackupFile(x: unknown): x is BackupFile {
  const b = x as BackupFile;
  return !!b && b.app === 'tilf' && b.v === 2 && typeof b.rSalt === 'string' && !!b.wrapR && Array.isArray(b.items);
}

/* ---------- backup ---------- */

export async function buildBackup(): Promise<BackupFile> {
  const cfg = await loadConfig();
  if (!cfg) throw new Error('No vault');
  return { app: 'tilf', v: 2, rSalt: cfg.rSalt, wrapR: cfg.wrapR, items: (await idbGet<Sealed[]>(ITEMS)) ?? [] };
}

export { backupLookupId };

export async function markBackup(where: 'bkFile' | 'bkOnline') {
  const cfg = await loadConfig();
  if (!cfg) return;
  cfg.bk = { at: Date.now(), where };
  await saveConfig(cfg);
}

/* ---------- delayed delete ---------- */

const DELETE_DELAY_MS = 24 * 60 * 60 * 1000;

/** Schedules deletion in 24 hours if the delete PIN is right. */
export async function scheduleDelete(pin: string): Promise<boolean> {
  const cfg = await loadConfig();
  if (!cfg?.wrapX || !cfg.xSalt) return false;
  if (!(await opens(pin, cfg.xSalt, cfg.wrapX))) return false;
  cfg.delAt = Date.now() + DELETE_DELAY_MS;
  await saveConfig(cfg);
  return true;
}

export async function cancelDelete() {
  const cfg = await loadConfig();
  if (!cfg) return;
  delete cfg.delAt;
  await saveConfig(cfg);
}

/** Records one report sent today. Returns false if the daily limit (3) is reached. */
export async function countReport(): Promise<boolean> {
  const cfg = await loadConfig();
  if (!cfg) return true;
  const day = new Date().toDateString();
  const n = cfg.sent?.day === day ? cfg.sent.n : 0;
  if (n >= 3) return false;
  cfg.sent = { day, n: n + 1 };
  await saveConfig(cfg);
  return true;
}

/* ---------- the PIN ---------- */

/** The one PIN that opens the safety space. */
export const DEFAULT_PIN = '1234';

/**
 * Creates (or replaces) the vault so it opens with 1234, optionally restoring a backup.
 * The duress PIN is a random number nobody knows; the delete PIN is 1234 (still with the
 * 24-hour wait). A fresh vault's recovery code is kept locked inside it for her backups.
 */
export async function createDefaultVault(restore?: RestoreSource): Promise<Session> {
  const randomDuress = String(10_000_000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 89_999_999));
  const { session, code } = await setupVault({ pin: DEFAULT_PIN, duress: randomDuress, del: DEFAULT_PIN }, restore);
  if (code) await addItem(session, 'recovery', { code });
  return session;
}

/**
 * Opens the safety space with 1234. A vault left over from an older version that used a
 * different PIN can no longer be opened, so it is replaced with a fresh one.
 */
export async function openWithDefaultPin(): Promise<Session> {
  if (await loadConfig()) {
    const session = await tryPin(DEFAULT_PIN);
    if (session && !session.decoy) return session;
  }
  return createDefaultVault();
}
