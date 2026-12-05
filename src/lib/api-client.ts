/** Browser-side calls to our own route handlers. */
import { backupLookupId } from '@/lib/crypto';
import { isBackupFile, type BackupFile, type ReportPayload } from '@/lib/vault';

export type SendResult = 'ok' | 'limit' | 'retry' | 'invalid';

export async function postReport(payload: ReportPayload): Promise<SendResult> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return 'retry';
  try {
    const res = await fetch('/api/report', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) return 'ok';
    if (res.status === 429) return 'limit';
    if (res.status === 400) return 'invalid';
    return 'retry';
  } catch {
    return 'retry';
  }
}

export type BackupUploadResult = 'ok' | 'tooBig' | 'fail';

export async function uploadBackup(code: string, backup: BackupFile): Promise<BackupUploadResult> {
  const body = JSON.stringify(backup);
  if (body.length > 4 * 1024 * 1024) return 'tooBig';
  try {
    const res = await fetch(`/api/backup?id=${await backupLookupId(code)}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body,
    });
    if (res.status === 413) return 'tooBig';
    return res.ok ? 'ok' : 'fail';
  } catch {
    return 'fail';
  }
}

export async function downloadBackup(code: string): Promise<BackupFile | null> {
  try {
    const res = await fetch(`/api/backup?id=${await backupLookupId(code)}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const json: unknown = await res.json();
    return isBackupFile(json) ? json : null;
  } catch {
    return null;
  }
}
