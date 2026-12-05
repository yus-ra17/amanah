import { NextResponse } from 'next/server';
import { getServerClient } from '@/lib/supabase/server';

/** Finishes the email sign-in link and sends the partner to their inbox. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const next = url.searchParams.get('next');
  const safeNext = next?.startsWith('/partner') ? next : '/partner';

  if (code) {
    const supabase = await getServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(safeNext, url.origin));
  }
  return NextResponse.redirect(new URL('/partner/login', url.origin));
}
