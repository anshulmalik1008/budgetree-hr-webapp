'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { cn } from '@/components/ui';
import { AppHeader, ACard, ABtn, AField, aInput, Sheet, useMe, Empty2 } from '@/components/app-ui';
import { useEngage } from '@/lib/engage';
export default function HD() {
  const me = useMe(); const e = useEngage(); const mine = e.empReqs.filter((r) => r.who === me.name && r.kind === 'ticket');
  const [open, setOpen] = useState(false); const [f, setF] = useState({ cat: 'HR', subject: '', text: '' }); const [err, setErr] = useState<Record<string, string>>({});
  return (<div><AppHeader title="Help desk" back="/app/menu" /><div className="space-y-3 px-4"><div className="rounded-3xl hero-dark p-5 text-white"><div className="text-[17px] font-bold">How can we help?</div><div className="mt-1 text-xs text-white/65">HR usually replies within 4 working hours</div><ABtn kind="lime" className="mt-4 w-full" onClick={() => { setErr({}); setOpen(true); }}>Raise a ticket</ABtn></div>
    <div className="grid grid-cols-2 gap-2.5">{([['Payroll', 'Payslip or salary query', 'Payslip query'], ['IT', 'Laptop, email or access', 'Laptop or access issue'], ['HR', 'Leave, policy or documents', 'Leave balance query'], ['Admin', 'ID card, seat or travel', 'ID card request']] as const).map(([c, d, subj]) => <button key={c} onClick={() => { setErr({}); setF({ cat: c, subject: subj, text: '' }); setOpen(true); }} className="rounded-2xl border border-line bg-white p-3.5 text-left transition active:scale-[.98]"><div className="text-[14px] font-semibold text-ink">{c}</div><div className="text-[11px] text-muted">{d}</div></button>)}</div>
    <div className="pt-1 text-[13px] font-semibold text-ink">My tickets</div>
    {!mine.length && <Empty2 emoji="🛟" title="No tickets" sub="Payroll, IT, HR or admin - we are here to help" />}
    {mine.map((t) => <ACard key={t.id} className="flex items-center gap-3"><div className="min-w-0 flex-1"><div className="text-[13px] font-bold">{t.title}</div><div className="truncate text-[11px] text-muted">{t.id} · {t.detail}</div></div><span className={cn('rounded-full px-2.5 py-1 text-[10px] font-bold', t.status === 'Resolved' ? 'bg-brand-50 text-brand-700' : 'bg-amber-100 text-amber-700')}>{t.status === 'Pending' ? 'Open' : t.status}</span></ACard>)}</div>
    <Sheet open={open} onClose={() => setOpen(false)} title="New ticket"><div className="space-y-4">
      <div className="flex flex-wrap gap-2">{['HR', 'Payroll', 'IT', 'Admin'].map((c) => <button key={c} onClick={() => setF({ ...f, cat: c })} className={cn('rounded-full px-3.5 py-2 text-xs font-bold', f.cat === c ? 'bg-brand-700 text-white' : 'bg-soft')}>{c}</button>)}</div>
      <AField label="Subject" error={err.subject}><input className={aInput} value={f.subject} onChange={(ev) => setF({ ...f, subject: ev.target.value.slice(0, 80) })} /></AField>
      <AField label="Describe the issue" error={err.text}><textarea rows={4} className={cn(aInput, 'h-auto py-3')} value={f.text} onChange={(ev) => setF({ ...f, text: ev.target.value.slice(0, 500) })} /></AField>
      <ABtn className="w-full" onClick={() => { const x: Record<string, string> = {}; if (f.subject.trim().length < 8) x.subject = 'At least 8 characters'; if (f.text.trim().length < 15) x.text = 'At least 15 characters'; setErr(x); if (Object.keys(x).length) return; const id = e.addReq({ kind: 'ticket', who: me.name, title: f.subject.trim(), detail: `${f.cat} · ${f.text.trim()}` }); toast.success(`Ticket ${id} raised`, { description: 'HR usually replies within 4 hours' }); setOpen(false); setF({ ...f, subject: '', text: '' }); }}>Submit</ABtn></div></Sheet>
  </div>);
}
