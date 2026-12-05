import { NextResponse } from 'next/server';
import type { Org } from '@/lib/directory';
import { getAdminClient } from '@/lib/supabase/admin';

export const revalidate = 300;

export async function GET() {
  const db = getAdminClient();
  if (!db) return NextResponse.json({ orgs: [] satisfies Org[] });

  const { data, error } = await db
    .from('organizations')
    .select('id, name_en, name_am, role_en, role_am, phone, sms_number, accepts_reports, verified_at')
    .eq('is_active', true)
    .order('sort_order');

  if (error) return NextResponse.json({ orgs: [] }, { status: 502 });

  const orgs: Org[] = data.map((o) => ({
    id: o.id,
    nameEn: o.name_en,
    nameAm: o.name_am,
    roleEn: o.role_en,
    roleAm: o.role_am,
    phone: o.phone,
    sms: o.sms_number,
    acceptsReports: o.accepts_reports,
    verifiedAt: o.verified_at,
  }));
  return NextResponse.json({ orgs });
}
