'use client';
import { motion } from 'framer-motion';
import { cn } from '@/components/ui';
import { useState } from 'react';
import { toast } from 'sonner';
import { AppHeader, ACard, useMe, Sheet, AField, aInput, ABtn } from '@/components/app-ui';
import { useEngage } from '@/lib/engage';
import { inr } from '@/lib/data';
export default function Inc() {
  const [ref, setRef] = useState(false); const [rf, setRf] = useState({ name: '', phone: '', role: '' }); const [err, setErr] = useState('');
  const me = useMe(); const e = useEngage(); const list = e.incentives.filter((i) => i.who === me.name);
  const earned = list.filter((i) => i.status !== 'In progress').reduce((a, i) => a + i.payout, 0);
  return (<div><AppHeader title="My incentives" back="/app/wallet" /><div className="space-y-3 px-4">
    <div className="rounded-2xl hero-dark p-6 text-white"><div className="text-xs text-white/60">Earned this quarter</div><div className="text-[32px] font-bold">{inr(earned)}</div><div className="text-xs text-gold">{list.length ? `${list.length} active plan${list.length === 1 ? '' : 's'}` : 'Join a programme below to start earning'}</div></div>
    {!list.length && <div className="rounded-2xl border border-dashed border-line bg-white p-4 text-center text-[13px] text-muted">You are not on a sales or milestone plan yet. Join an open programme below.</div>}
    {list.map((i) => <ACard key={i.id}><div className="flex justify-between"><b className="text-[14px]">{i.name}</b><span className={cn('rounded-full px-2 py-0.5 text-[10px] font-bold', i.status === 'Paid' ? 'bg-brand-50 text-brand-700' : i.status === 'Earned' ? 'bg-amber-100' : 'bg-sky-100')}>{i.status}</span></div><div className="text-[11px] text-muted">{i.type} · payout {inr(i.payout)}</div><div className="mt-3 h-2 overflow-hidden rounded-full bg-black/5"><motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, (i.achieved / i.target) * 100)}%` }} className="h-full rounded-full bg-brand-700" /></div><div className="mt-1 text-[11px] font-bold">{Math.round((i.achieved / i.target) * 100)}% of target</div></ACard>)}
    <div className="pt-2 text-[13px] font-semibold text-ink">Open to everyone</div>
    {([['Refer a friend', '₹15,000 when your referral completes 3 months', 'referral'], ['Learning bonus', '₹2,000 for each approved certification', 'learning'], ['Fitness milestone', '500 points for 2 lakh steps in a month', 'fitness']] as const).map(([t, d, k]) => <ACard key={k} className="flex items-center gap-3"><div className="min-w-0 flex-1"><div className="text-[14px] font-semibold text-ink">{t}</div><div className="text-[11px] text-muted">{d}</div></div><button onClick={() => { if (k === 'referral') { setRef(true); setErr(''); } else toast.success(`You joined ${t}`, { description: 'HR tracks your progress here' }); }} className="rounded-xl bg-brand-700 px-3.5 py-2 text-xs font-semibold text-white">{k === 'referral' ? 'Refer' : 'Join'}</button></ACard>)}
    <Sheet open={ref} onClose={() => setRef(false)} title="Refer a friend"><div className="space-y-4">
      <AField label="Friend's name" error={err && !rf.name.trim() ? err : ''}><input className={aInput} value={rf.name} onChange={(ev) => setRf({ ...rf, name: ev.target.value.slice(0, 60) })} /></AField>
      <AField label="Mobile number"><input className={aInput} inputMode="numeric" value={rf.phone} onChange={(ev) => setRf({ ...rf, phone: ev.target.value.replace(/\D/g, '').slice(0, 10) })} placeholder="10-digit number" /></AField>
      <AField label="Role"><input className={aInput} value={rf.role} onChange={(ev) => setRf({ ...rf, role: ev.target.value.slice(0, 60) })} placeholder="e.g. Sales Executive" /></AField>
      {err && <div className="text-xs font-semibold text-red-600">{err}</div>}
      <ABtn className="w-full" onClick={() => { if (rf.name.trim().length < 3) return setErr('Enter your friend\'s full name'); if (!/^[6-9]\d{9}$/.test(rf.phone)) return setErr('Enter a valid 10-digit mobile number'); if (rf.role.trim().length < 3) return setErr('Which role are you referring for?'); e.addReq({ kind: 'ticket', who: me.name, title: `Referral: ${rf.name.trim()}`, detail: `${rf.role.trim()} · +91 ${rf.phone}` }); toast.success('Referral sent to HR', { description: 'You earn ₹15,000 when they complete 3 months' }); setRf({ name: '', phone: '', role: '' }); setRef(false); }}>Send referral</ABtn>
    </div></Sheet>
  </div></div>);
}
