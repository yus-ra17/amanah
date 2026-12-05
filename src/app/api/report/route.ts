import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminClient } from '@/lib/supabase/admin';
import { clientIp, rateKey, sameOrigin } from '@/lib/security';

const DEVICE_DAILY_LIMIT = 3;
// Mobile carriers share IP addresses (CGNAT), so the IP limit is only a coarse abuse brake.
const IP_DAILY_LIMIT = 30;

const clean = (max: number) => z.string().trim().max(max).default('');

const Report = z.object({
  orgId: z.uuid(),
  deviceId: z.uuid(),
  num: clean(32).refine((v) => /^[\d+\s-]*$/.test(v), 'bad number'),
  user: clean(64),
  plat: clean(32),
  name: clean(120),
  want: z.enum(['money', 'marry', 'photos', 'other', '']).default(''),
  contact: z.enum(['none', 'sms', 'call']).default('none'),
  contactNumber: clean(32).refine((v) => /^[\d+\s-]*$/.test(v), 'bad number'),
  lang: z.enum(['en', 'am']).default('en'),
});

const DEMANDS: Record<string, string> = { money: 'Money', marry: 'Marriage or to come back', photos: 'More photos', other: 'Something else' };

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  const db = getAdminClient();
  if (!db) return NextResponse.json({ error: 'unavailable' }, { status: 503 });

  const parsed = Report.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'invalid' }, { status: 400 });
  const r = parsed.data;
  if (!r.num && !r.user && !r.name) return NextResponse.json({ error: 'empty' }, { status: 400 });

  const deviceHash = rateKey('device', r.deviceId);
  const ipHash = rateKey('ip', clientIp(req.headers));
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const [byDevice, byIp] = await Promise.all([
    db.from('reports').select('id', { count: 'exact', head: true }).eq('device_hash', deviceHash).gte('created_at', since),
    db.from('reports').select('id', { count: 'exact', head: true }).eq('ip_hash', ipHash).gte('created_at', since),
  ]);
  if ((byDevice.count ?? 0) >= DEVICE_DAILY_LIMIT || (byIp.count ?? 0) >= IP_DAILY_LIMIT) {
    return NextResponse.json({ error: 'limit' }, { status: 429 });
  }

  const { data: org } = await db
    .from('organizations')
    .select('id, slug, telegram_chat_id')
    .eq('id', r.orgId)
    .eq('is_active', true)
    .eq('accepts_reports', true)
    .maybeSingle();
  if (!org) return NextResponse.json({ error: 'unknown recipient' }, { status: 400 });

  const wantsContact = r.contact !== 'none';
  const { data: saved, error } = await db
    .from('reports')
    .insert({
      org_id: org.id,
      offender_phone: r.num || null,
      offender_username: r.user || null,
      offender_platform: r.plat || null,
      offender_name: r.name || null,
      demand: r.want || null,
      contact_method: r.contact,
      contact_number: wantsContact ? r.contactNumber || null : null,
      lang: r.lang,
      device_hash: deviceHash,
      ip_hash: ipHash,
    })
    .select('id')
    .single();
  if (error) return NextResponse.json({ error: 'save failed' }, { status: 500 });

  if (org.telegram_chat_id) await notifyTelegram(org.telegram_chat_id, saved.id, r).catch(() => {});

  return NextResponse.json({ ok: true });
}

/** Tells the partner a report arrived. Details stay in the partner inbox, not in Telegram. */
async function notifyTelegram(chatId: string, reportId: string, r: z.infer<typeof Report>) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return;
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? '';
  const lines = [
    'New report received.',
    r.want ? `Demand: ${DEMANDS[r.want]}` : null,
    r.contact !== 'none' ? `She asked to be contacted by ${r.contact === 'sms' ? 'SMS' : 'phone call'}.` : 'She asked not to be contacted.',
    site ? `Open the inbox: ${site}/partner?report=${reportId}` : null,
  ].filter(Boolean);
  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text: lines.join('\n'), disable_web_page_preview: true }),
    signal: AbortSignal.timeout(5000),
  });
}
