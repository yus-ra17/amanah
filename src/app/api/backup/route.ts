import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminClient } from '@/lib/supabase/admin';
import { sameOrigin } from '@/lib/security';

/**
 * Zero-knowledge backup store. The browser uploads an already-encrypted blob under a
 * lookup id derived from her recovery code. The server never sees the code or the data.
 */

// Vercel functions accept request bodies up to 4.5 MB.
const MAX_BYTES = 4 * 1024 * 1024;

const LookupId = z.string().regex(/^[0-9a-f]{64}$/);
const Sealed = z.object({ iv: z.string().max(64), ct: z.string() });
const Backup = z.object({
  app: z.literal('tilf'),
  v: z.literal(2),
  rSalt: z.string().max(64),
  wrapR: Sealed,
  items: z.array(Sealed).max(2000),
});

export async function GET(req: Request) {
  const id = LookupId.safeParse(new URL(req.url).searchParams.get('id'));
  if (!id.success) return NextResponse.json({ error: 'invalid' }, { status: 400 });
  const db = getAdminClient();
  if (!db) return NextResponse.json({ error: 'unavailable' }, { status: 503 });

  const { data } = await db.from('backups').select('payload').eq('lookup_id', id.data).maybeSingle();
  if (!data) return NextResponse.json({ error: 'not found' }, { status: 404 });
  return NextResponse.json(data.payload, { headers: { 'cache-control': 'no-store' } });
}

export async function PUT(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  const id = LookupId.safeParse(new URL(req.url).searchParams.get('id'));
  if (!id.success) return NextResponse.json({ error: 'invalid' }, { status: 400 });

  const text = await req.text();
  if (text.length > MAX_BYTES) return NextResponse.json({ error: 'too big' }, { status: 413 });

  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: 'invalid' }, { status: 400 });
  }
  const backup = Backup.safeParse(json);
  if (!backup.success) return NextResponse.json({ error: 'invalid' }, { status: 400 });

  const db = getAdminClient();
  if (!db) return NextResponse.json({ error: 'unavailable' }, { status: 503 });

  const { error } = await db.from('backups').upsert({
    lookup_id: id.data,
    payload: backup.data,
    size_bytes: text.length,
    updated_at: new Date().toISOString(),
  });
  if (error) return NextResponse.json({ error: 'save failed' }, { status: 500 });
  return NextResponse.json({ ok: true });
}
