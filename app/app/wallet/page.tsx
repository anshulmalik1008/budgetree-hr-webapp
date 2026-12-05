'use client';
import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, Zap, Receipt, ShoppingBag, ChevronRight, Eye, EyeOff, Upload, Gift, Ticket, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/components/ui';
import { AppHeader, ACard, Seg, Sheet, AField, aInput, ABtn, SectionTitle, useMe, Empty2 } from '@/components/app-ui';
import { useEngage } from '@/lib/engage';
import { inr, payrollRow } from '@/lib/data';
import { downloadText } from '@/lib/download';

export default function WalletPage() {
  const me = useMe(); const e = useEngage();
  const [tab, setTab] = useState('Salary'); const [show, setShow] = useState(false);
  const r = payrollRow(me);
  const [adv, setAdv] = useState(false); const [af, setAf] = useState({ kind: 'Early wage', amount: '', reason: '' }); const [aErr, setAErr] = useState<Record<string, string>>({});
  const [cl, setCl] = useState(false); const [cf, setCf] = useState({ cat: 'Travel', amount: '', date: '', desc: '', file: '' }); const [cErr, setCErr] = useState<Record<string, string>>({});
  const earned = Math.round((me.ctc * 4) / 30);
  const maxAdv = af.kind === 'Early wage' ? Math.floor(earned * 0.5) : me.ctc * 2;
  const slip = (m: string) => `BUDGETREE TECHNOLOGY PVT. LTD.\nPayslip ${m}\n\n${me.name} (${me.id}) · ${me.role}\nGross: ${inr(r.earned)}\nPF: ${inr(r.pf)}\nPT: ${inr(r.pt)}\nTDS: ${inr(r.tds)}\nNet pay: ${inr(r.net)}\n`;
  const submitAdv = () => {
    const x: Record<string, string> = {}; const a = Number(af.amount);
    if (!me.ctc) x.amount = 'Your salary is not set yet. Contact HR.';
    else if (!a || a < 500) x.amount = 'Minimum ₹500';
    else if (a > maxAdv) x.amount = `Maximum ${inr(maxAdv)}`;
    if (af.reason.trim().length < 5) x.reason = 'Add a reason (5+ characters)';
    if (me.bankStatus !== 'Verified') x.amount = 'Your bank account is not verified yet. Update it in Profile.';
    setAErr(x); if (Object.keys(x).length) return;
    e.addReq({ kind: 'advance', who: me.name, title: af.kind === 'Early wage' ? 'Early wage withdrawal' : 'Salary advance', detail: af.reason.trim(), amount: a });
    toast.success('Request sent to HR', { description: 'Money reaches your bank within minutes of approval' }); setAdv(false); setAf({ ...af, amount: '', reason: '' });
  };
  const submitClaim = () => {
    const x: Record<string, string> = {}; const a = Number(cf.amount);
    if (!a || a < 1) x.amount = 'Enter the amount';
    else if (cf.cat === 'Food' && a > 600) x.amount = 'Food claims are capped at ₹600 per day';
    else if (a > 50000) x.amount = 'Claims above ₹50,000 need a manual approval form';
    if (!cf.date) x.date = 'Pick the expense date'; else if (new Date(cf.date) > new Date('2026-12-04')) x.date = 'Date cannot be in the future'; else if (new Date(cf.date) < new Date('2026-09-04')) x.date = 'Claims older than 90 days are not allowed';
    if (cf.desc.trim().length < 5) x.desc = 'Describe the expense';
    if (!cf.file) x.file = 'Attach the bill or receipt';
    setCErr(x); if (Object.keys(x).length) return;
    const auto = e.automations.find((z) => z.id === 'AU-3'); const ok = auto?.on && a <= (auto.value || 0);
    const id = e.addReq({ kind: 'claim', who: me.name, title: `${cf.cat} claim`, detail: `${cf.desc.trim()} · ${cf.file}`, amount: a });
    if (ok) e.setReq(id, 'Approved');
    toast.success(ok ? 'Claim auto-approved' : 'Claim submitted', { description: ok ? 'Under the auto-approval limit - added to this month’s salary' : `Sent to ${me.manager}` }); setCl(false); setCf({ ...cf, amount: '', desc: '', file: '' });
  };
  const myReqs = e.empReqs.filter((x) => x.who === me.name && (x.kind === 'claim' || x.kind === 'advance'));
  const received = e.feed.filter((f) => f.kind === 'recognition' && f.status === 'Live' && f.to?.includes(me.name));
  const orders = e.orders.filter((o) => o.by === me.name);
  return (
    <div>
      <AppHeader title="Wallet" sub="Salary, claims and points" />
      <div className="px-4"><Seg id="wl" items={['Salary', 'Points & shop']} value={tab} onChange={setTab} />
        {tab === 'Salary' && <>
          <div className="relative mt-4 overflow-hidden rounded-2xl hero-dark p-6 text-white">
            <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
            <div className="relative z-10 flex items-center justify-between text-xs text-white/60">November net pay<button aria-label={show ? 'Hide salary' : 'Show salary'} onClick={() => setShow(!show)} className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[12px] font-semibold text-white transition active:scale-95">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}{show ? 'Hide' : 'Show'}</button></div>
            <button onClick={() => setShow(!show)} aria-label={show ? 'Hide salary' : 'Show salary'} className="relative z-10 mt-2 block text-left text-[34px] font-bold tracking-tight">{show ? inr(r.net) : <span className="tracking-[.2em]">₹ ••,•••</span>}</button>
            {!show && <div className="relative z-10 text-[11px] text-white/45">Tap to see your salary</div>}
            <div className="text-xs text-white/60">Credited 01 Dec to {me.bank} {me.acct.slice(-4)}</div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-[11px]">{[['Gross', r.earned], ['Deductions', r.ded], ['Paid days', me.days]].map(([a, b]) => <div key={a as string} className="rounded-2xl bg-white/10 p-2.5"><div className="text-white/50">{a}</div><b className="text-[13px]">{a === 'Paid days' ? b : show ? inr(b as number) : '•••'}</b></div>)}</div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <ACard onClick={() => { setAErr({}); setAdv(true); }} className="!p-4"><Zap className="h-5 w-5 text-amber-500" /><div className="mt-2 text-[14px] font-bold">Get paid early</div><div className="text-[11px] text-muted">{inr(Math.floor(earned * 0.5))} available</div></ACard>
            <ACard onClick={() => { setCErr({}); setCl(true); }} className="!p-4"><Receipt className="h-5 w-5 text-brand-600" /><div className="mt-2 text-[14px] font-bold">Claim expense</div><div className="text-[11px] text-muted">Snap the bill</div></ACard>
          </div>
          <SectionTitle>Payslips</SectionTitle>
          <ACard className="!p-2">{['Nov 2026', 'Oct 2026', 'Sep 2026', 'Aug 2026'].map((m) => <button key={m} onClick={() => downloadText(`payslip-${me.id}-${m.replace(' ', '-')}.txt`, slip(m))} className="flex w-full items-center gap-3 rounded-2xl p-3 text-left hover:bg-soft"><span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-soft"><Download className="h-4 w-4" /></span><div className="flex-1"><div className="text-[13px] font-bold">{m}</div><div className="text-[11px] text-muted">PDF · {show ? inr(r.net) : 'tap to download'}</div></div><ChevronRight className="h-4 w-4 text-muted" /></button>)}</ACard>
          <SectionTitle>Requests</SectionTitle>
          {myReqs.length === 0 ? <Empty2 emoji="🧾" title="No claims or advances yet" /> : <div className="space-y-2">{myReqs.map((x) => <ACard key={x.id} className="flex items-center gap-3"><div className="min-w-0 flex-1"><div className="text-[13px] font-bold">{x.title}</div><div className="truncate text-[11px] text-muted">{x.detail}</div></div><div className="text-right"><b className="text-[13px]">{inr(x.amount || 0)}</b><div className={cn('text-[10px] font-bold', x.status === 'Approved' ? 'text-brand-600' : x.status === 'Rejected' ? 'text-red-600' : 'text-amber-600')}>{x.status}</div></div></ACard>)}</div>}
        </>}
        {tab === 'Points & shop' && <>
          <div className="relative mt-4 overflow-hidden rounded-2xl hero-dark p-6 text-white">
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 20, ease: 'linear' }} className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full border-[18px] border-white/5" />
            <div className="text-xs font-semibold text-white/60">My points</div><div className="mt-1 text-[38px] font-bold tracking-tight text-gold">{(e.points[me.name] || 0).toLocaleString('en-IN')}</div><div className="text-xs font-semibold">Worth {inr((e.points[me.name] || 0) * e.pointValue)} · 500+ brands</div>
            <Link href="/app/shop"><ABtn kind="lime" className="mt-4" icon={ShoppingBag}>Shop now</ABtn></Link>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">{[[Gift, 'Gift a friend', '/app/gift'], [Ticket, 'My vouchers', '/app/orders'], [TrendingUp, 'Incentives', '/app/incentives']].map(([I, t, h]: any) => <Link key={t} href={h}><ACard className="flex flex-col items-center gap-1.5 !p-3 text-center"><I className="h-5 w-5 text-brand-600" /><span className="text-[11px] font-bold">{t}</span></ACard></Link>)}</div>
          <SectionTitle>Points history</SectionTitle>
          <ACard className="!p-2">{[...received.map((f) => ({ k: f.id, t: `${f.award} from ${f.by}`, s: f.time, v: +(f.points || 0) })), ...orders.map((o) => ({ k: o.id, t: o.item, s: o.date, v: -o.pts })), { k: 'bd', t: 'Birthday gift', s: 'Today', v: 1000 }].map((x) => <div key={x.k} className="flex items-center gap-3 p-3"><div className="min-w-0 flex-1"><div className="truncate text-[13px] font-bold">{x.t}</div><div className="text-[11px] text-muted">{x.s}</div></div><b className={x.v > 0 ? 'text-brand-600' : 'text-coral'}>{x.v > 0 ? '+' : ''}{x.v.toLocaleString('en-IN')}</b></div>)}</ACard>
        </>}
      </div>
      <Sheet open={adv} onClose={() => setAdv(false)} title="Get paid early">
        <div className="space-y-4">
          <div className="flex gap-2">{['Early wage', 'Salary advance'].map((k) => <button key={k} onClick={() => setAf({ ...af, kind: k })} className={cn('flex-1 rounded-2xl p-3 text-left text-xs', af.kind === k ? 'bg-brand-700 text-white' : 'bg-soft')}><b className="block text-[13px]">{k}</b>{k === 'Early wage' ? 'From salary already earned' : 'Recovered in EMIs'}</button>)}</div>
          <AField label="Amount (₹)" error={aErr.amount} hint={`Up to ${inr(maxAdv)}`}><input inputMode="numeric" className={aInput} value={af.amount} onChange={(ev) => setAf({ ...af, amount: ev.target.value.replace(/\D/g, '').slice(0, 6) })} placeholder="5000" /></AField>
          <AField label="Reason" error={aErr.reason}><input className={aInput} value={af.reason} onChange={(ev) => setAf({ ...af, reason: ev.target.value.slice(0, 120) })} placeholder="e.g. Rent due" /></AField>
          <ABtn className="w-full" onClick={submitAdv}>Request {af.amount ? inr(Number(af.amount)) : ''}</ABtn>
        </div>
      </Sheet>
      <Sheet open={cl} onClose={() => setCl(false)} title="Claim an expense">
        <div className="space-y-4">
          <AField label="Category"><div className="flex flex-wrap gap-2">{['Travel', 'Food', 'Internet & phone', 'Client meeting', 'Stationery', 'Fuel'].map((c) => <button key={c} onClick={() => setCf({ ...cf, cat: c })} className={cn('rounded-full px-3 py-1.5 text-xs font-bold', cf.cat === c ? 'bg-brand-700 text-white' : 'bg-soft')}>{c}</button>)}</div></AField>
          <div className="grid grid-cols-2 gap-3"><AField label="Amount (₹)" error={cErr.amount}><input inputMode="numeric" className={aInput} value={cf.amount} onChange={(ev) => setCf({ ...cf, amount: ev.target.value.replace(/\D/g, '').slice(0, 6) })} /></AField><AField label="Date" error={cErr.date}><input type="date" max="2026-12-04" className={aInput} value={cf.date} onChange={(ev) => setCf({ ...cf, date: ev.target.value })} /></AField></div>
          <AField label="Description" error={cErr.desc}><input className={aInput} value={cf.desc} onChange={(ev) => setCf({ ...cf, desc: ev.target.value.slice(0, 120) })} placeholder="Cab to client office" /></AField>
          <AField label="Bill / receipt" error={cErr.file} hint="JPG, PNG or PDF up to 5 MB">
            <label className="flex h-24 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-black/15 bg-soft text-xs font-bold text-muted"><Upload className="mb-1 h-5 w-5" />{cf.file || 'Tap to upload'}
              <input type="file" accept=".jpg,.jpeg,.png,.pdf" className="hidden" onChange={(ev) => { const f = ev.target.files?.[0]; if (!f) return; if (!/\.(jpe?g|png|pdf)$/i.test(f.name)) return setCErr({ ...cErr, file: 'Only JPG, PNG or PDF' }); if (f.size > 5 * 1024 * 1024) return setCErr({ ...cErr, file: 'File is larger than 5 MB' }); setCErr({ ...cErr, file: '' }); setCf({ ...cf, file: f.name }); }} /></label>
          </AField>
          <ABtn className="w-full" onClick={submitClaim}>Submit claim</ABtn>
        </div>
      </Sheet>
    </div>
  );
}
