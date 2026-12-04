'use client';
import { useState } from 'react';
import { Phone, Mail, Building2, CalendarDays, Landmark, FileText, Upload, LogOut, ShieldCheck, Pencil, Bell } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, cn } from '@/components/ui';
import { AppHeader, ACard, Sheet, AField, aInput, ABtn, SectionTitle, useMe } from '@/components/app-ui';
import { useApp } from '@/lib/store';
import { useSession } from '@/lib/session';
import { V } from '@/lib/validate';
import { verify } from '@/lib/api';
import { useTheme } from '@/lib/theme';
import { MODES } from '@/components/theme-toggle';

export default function Profile() {
  const me = useMe(); const upd = useApp((s) => s.updatePerson); const out = useSession((s) => s.empLogout); const th = useTheme();
  const [edit, setEdit] = useState(false); const [f, setF] = useState({ phone: me.phone.replace(/\D/g, '').slice(-10), emergency: '', blood: me.blood }); const [err, setErr] = useState<Record<string, string>>({});
  const [bank, setBank] = useState(false); const [b, setB] = useState({ acct: '', acct2: '', ifsc: '', name: me.name }); const [bErr, setBErr] = useState<Record<string, string>>({}); const [busy, setBusy] = useState(false);
  const [docs, setDocs] = useState<string[]>(['Aadhaar (masked).pdf', 'PAN card.pdf']); const [notif, setNotif] = useState(true);
  const saveBank = async () => {
    const x: Record<string, string> = {};
    const a = V.account(b.acct); if (a) x.acct = a; if (b.acct !== b.acct2) x.acct2 = 'Account numbers do not match';
    const i = V.ifsc(b.ifsc.toUpperCase()); if (i) x.ifsc = i; const n = V.name(b.name); if (n) x.name = n;
    setBErr(x); if (Object.keys(x).length) return;
    setBusy(true); const r = await verify({ kind: 'bank', name: b.name, value: b.acct }); setBusy(false);
    upd(me.id, { acct: 'XXXXXX' + b.acct.slice(-4), ifsc: b.ifsc.toUpperCase(), bankStatus: 'Verified' });
    toast.success('Bank account verified', { description: r.message || `Name matched: ${b.name}` }); setBank(false);
  };
  return (<div><AppHeader title="Profile" back="/app/menu" /><div className="px-4">
    <div className="relative overflow-hidden rounded-2xl hero-dark p-6 text-center text-white"><Avatar name={me.name} size={84} className="mx-auto ring-4 ring-gold" /><div className="mt-3 text-xl font-bold">{me.name}</div><div className="text-xs text-white/70">{me.role} · {me.dept}</div><div className="mt-2 inline-flex rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold">{me.id} · {me.type}</div></div>
    <SectionTitle action={<button onClick={() => { setErr({}); setEdit(true); }} className="flex items-center gap-1 text-xs font-bold text-brand-600"><Pencil className="h-3.5 w-3.5" />Edit</button>}>Details</SectionTitle>
    <ACard className="!p-2">{[[Phone, 'Mobile', me.phone], [Mail, 'Work email', me.email], [Building2, 'Office', me.branch], [CalendarDays, 'Joined', me.doj], [ShieldCheck, 'Reports to', me.manager]].map(([I, a, v]: any) => <div key={a} className="flex items-center gap-3 p-3"><I className="h-4 w-4 text-muted" /><span className="w-24 text-xs text-muted">{a}</span><b className="flex-1 truncate text-[13px]">{v}</b></div>)}</ACard>
    <SectionTitle>Bank account</SectionTitle>
    <ACard className="flex items-center gap-3"><Landmark className="h-5 w-5 text-brand-600" /><div className="flex-1"><b className="text-[13px]">{me.bank} · {me.acct}</b><div className={cn('text-[11px] font-bold', me.bankStatus === 'Verified' ? 'text-brand-600' : 'text-red-600')}>{me.bankStatus === 'Verified' ? 'Verified ✓' : me.bankStatus === 'Failed' ? 'Verification failed - update details' : 'Not verified'}</div></div><button onClick={() => { setBErr({}); setBank(true); }} className="rounded-full bg-soft px-3 py-1.5 text-[11px] font-bold">Update</button></ACard>
    <SectionTitle>Documents</SectionTitle>
    <ACard className="!p-2">{docs.map((d) => <div key={d} className="flex items-center gap-3 p-3"><FileText className="h-4 w-4 text-muted" /><span className="flex-1 truncate text-[13px] font-bold">{d}</span></div>)}
      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-soft p-3 text-xs font-bold"><Upload className="h-4 w-4" />Upload document<input type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={(ev) => { const x = ev.target.files?.[0]; if (!x) return; if (!/\.(pdf|jpe?g|png)$/i.test(x.name)) return toast.error('Only PDF, JPG or PNG'); if (x.size > 10 * 1024 * 1024) return toast.error('File must be under 10 MB'); setDocs([...docs, x.name]); toast.success('Uploaded - HR will verify it'); }} /></label></ACard>
    <SectionTitle>Appearance</SectionTitle>
    <ACard className="grid grid-cols-3 gap-2 !p-2">{MODES.map(({ m, label, icon: I }) => <button key={m} onClick={() => th.setApp(m)} className={cn('flex flex-col items-center gap-1.5 rounded-2xl py-3 text-[11px] font-bold transition', (th.app || 'light') === m ? 'bg-brand-700 text-white' : 'text-muted')}><I className="h-5 w-5" />{label === 'System default' ? 'System' : label}</button>)}</ACard>
    <SectionTitle>Settings</SectionTitle>
    <ACard className="flex items-center justify-between"><span className="flex items-center gap-2 text-[13px] font-bold"><Bell className="h-4 w-4" />Push notifications</span><button onClick={() => setNotif(!notif)} className={cn('relative h-7 w-12 rounded-full transition', notif ? 'bg-brand-700' : 'bg-black/15')}><span className={cn('absolute top-1 h-5 w-5 rounded-full bg-white transition-all', notif ? 'left-6' : 'left-1')} /></button></ACard>
    <button onClick={() => { out(); toast('Signed out'); }} className="my-5 flex w-full items-center justify-center gap-2 rounded-full bg-white py-3.5 text-sm font-bold text-red-600 ring-1 ring-black/5"><LogOut className="h-4 w-4" />Sign out</button>
  </div>
  <Sheet open={edit} onClose={() => setEdit(false)} title="Edit details"><div className="space-y-4">
    <AField label="Mobile" error={err.phone}><input inputMode="numeric" className={aInput} value={f.phone} onChange={(ev) => setF({ ...f, phone: ev.target.value.replace(/\D/g, '').slice(0, 10) })} /></AField>
    <AField label="Emergency contact" error={err.emergency} hint="Optional"><input inputMode="numeric" className={aInput} value={f.emergency} onChange={(ev) => setF({ ...f, emergency: ev.target.value.replace(/\D/g, '').slice(0, 10) })} /></AField>
    <AField label="Blood group"><select className={aInput} value={f.blood} onChange={(ev) => setF({ ...f, blood: ev.target.value })}>{['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((x) => <option key={x}>{x}</option>)}</select></AField>
    <ABtn className="w-full" onClick={() => { const x: Record<string, string> = {}; const m = V.mobile(f.phone); if (m) x.phone = m; if (f.emergency) { const em = V.mobile(f.emergency); if (em) x.emergency = em; else if (f.emergency === f.phone) x.emergency = 'Use a different number'; } setErr(x); if (Object.keys(x).length) return; upd(me.id, { phone: `+91 ${f.phone.slice(0, 5)} ${f.phone.slice(5)}`, blood: f.blood }); toast.success('Profile updated'); setEdit(false); }}>Save</ABtn></div></Sheet>
  <Sheet open={bank} onClose={() => setBank(false)} title="Update bank account"><div className="space-y-4">
    <AField label="Account holder name" error={bErr.name}><input className={aInput} value={b.name} onChange={(ev) => setB({ ...b, name: ev.target.value })} /></AField>
    <AField label="Account number" error={bErr.acct}><input inputMode="numeric" type="password" className={aInput} value={b.acct} onChange={(ev) => setB({ ...b, acct: ev.target.value.replace(/\D/g, '').slice(0, 18) })} /></AField>
    <AField label="Confirm account number" error={bErr.acct2}><input inputMode="numeric" className={aInput} value={b.acct2} onChange={(ev) => setB({ ...b, acct2: ev.target.value.replace(/\D/g, '').slice(0, 18) })} /></AField>
    <AField label="IFSC" error={bErr.ifsc}><input className={cn(aInput, 'uppercase')} value={b.ifsc} onChange={(ev) => setB({ ...b, ifsc: ev.target.value.toUpperCase().slice(0, 11) })} placeholder="HDFC0001234" /></AField>
    <ABtn className="w-full" disabled={busy} onClick={saveBank}>{busy ? 'Verifying with bank…' : 'Verify & save'}</ABtn><div className="text-center text-[11px] text-muted">We deposit ₹1 to confirm the account name</div></div></Sheet>
  </div>);
}
