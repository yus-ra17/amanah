import { redirect } from 'next/navigation';
import { CASES } from '@/lib/cases';
import { getServerClient } from '@/lib/supabase/server';
import { signOut, updateReport } from './actions';

export const dynamic = 'force-dynamic';

const CATEGORY_NAME: Record<string, string> = Object.fromEntries(CASES.map((c) => [c.id, `${c.icon} ${c.short.en}`]));
const LANG_NAME: Record<string, string> = { en: 'English', am: 'Amharic', om: 'Afaan Oromoo', ti: 'Tigrinya', ar: 'Arabic', so: 'Somali' };
const STATUS: Record<string, string> = { new: 'New', in_progress: 'In progress', closed: 'Closed' };

type Report = {
  id: string;
  created_at: string;
  offender_phone: string | null;
  offender_username: string | null;
  offender_platform: string | null;
  offender_name: string | null;
  category: string | null;
  details: string[] | null;
  contact_method: 'none' | 'sms' | 'call';
  contact_number: string | null;
  lang: string;
  status: string;
  partner_notes: string | null;
  organizations: { name_en: string } | null;
};

export default async function PartnerInbox({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const supabase = await getServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/partner/login');

  const { status } = await searchParams;
  let query = supabase
    .from('reports')
    .select('id, created_at, offender_phone, offender_username, offender_platform, offender_name, category, details, contact_method, contact_number, lang, status, partner_notes, organizations(name_en)')
    .order('created_at', { ascending: false })
    .limit(200);
  if (status && status in STATUS) query = query.eq('status', status);
  const { data: rows, error } = await query;
  const data = rows as unknown as Report[] | null;

  return (
    <main className="partner">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h1>Partner inbox</h1>
        <form action={signOut}><button className="tb">Sign out</button></form>
      </div>
      <p className="mut">Signed in as {user.email}. Each report is the sender&apos;s complaint, not a proven fact.</p>
      <nav className="row">
        {[['', 'All'], ...Object.entries(STATUS)].map(([k, label]) => (
          <a key={k} className={`chip ${status === k || (!status && !k) ? 'c-yes' : 'c-no'}`} href={k ? `/partner?status=${k}` : '/partner'}>
            {label}
          </a>
        ))}
      </nav>
      {error && <div className="card red">Could not load reports.</div>}
      {data?.length === 0 && <div className="card">No reports yet.</div>}
      {data?.map((r) => (
        <article key={r.id} id={r.id} className="card">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <b>{new Date(r.created_at).toLocaleString('en-GB', { timeZone: 'Africa/Addis_Ababa' })}</b>
            <span className={`chip ${r.status === 'new' ? 'c-ns' : r.status === 'closed' ? 'c-no' : 'c-yes'}`}>{STATUS[r.status]}</span>
          </div>
          {r.organizations && <p className="mut">To: {r.organizations.name_en}</p>}
          <dl className="partner-dl">
            <dt>Phone</dt><dd>{r.offender_phone ?? '—'}</dd>
            <dt>Username</dt><dd>{r.offender_username ?? '—'} {r.offender_platform ? `(${r.offender_platform})` : ''}</dd>
            <dt>Name</dt><dd>{r.offender_name ?? '—'}</dd>
            <dt>Problem</dt><dd>{r.category ? CATEGORY_NAME[r.category] : '—'}</dd>
            <dt>She said</dt><dd>{r.details?.length ? r.details.join(' · ') : '—'}</dd>
            <dt>Contact her</dt>
            <dd>
              {r.contact_method === 'none'
                ? 'Do not contact'
                : `${r.contact_method === 'sms' ? 'SMS' : 'Call'}: ${r.contact_number ?? '(no number given)'}`}
              {' '}· language: {LANG_NAME[r.lang] ?? r.lang}
            </dd>
          </dl>
          <form action={updateReport} className="partner-form">
            <input type="hidden" name="id" value={r.id} />
            <select name="status" defaultValue={r.status} className="inp">
              {Object.entries(STATUS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
            </select>
            <textarea name="notes" className="inp" placeholder="Internal notes" defaultValue={r.partner_notes ?? ''} maxLength={4000} />
            <button className="btn sec">Save</button>
          </form>
        </article>
      ))}
    </main>
  );
}
