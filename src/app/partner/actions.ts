'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { getServerClient } from '@/lib/supabase/server';

const Update = z.object({
  id: z.uuid(),
  status: z.enum(['new', 'in_progress', 'closed']),
  notes: z.string().max(4000),
});

/** RLS guarantees a partner can only update reports sent to their organization. */
export async function updateReport(form: FormData) {
  const parsed = Update.safeParse({ id: form.get('id'), status: form.get('status'), notes: form.get('notes') ?? '' });
  if (!parsed.success) return;
  const supabase = await getServerClient();
  await supabase
    .from('reports')
    .update({ status: parsed.data.status, partner_notes: parsed.data.notes || null })
    .eq('id', parsed.data.id);
  revalidatePath('/partner');
}

export async function signOut() {
  const supabase = await getServerClient();
  await supabase.auth.signOut();
  redirect('/partner/login');
}
