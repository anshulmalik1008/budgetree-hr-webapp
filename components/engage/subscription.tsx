'use client';
import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Crown, Check, Lock, Sparkles, Plus, Minus, ArrowRight, Receipt, Download, Users, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { Card, Badge, Button, Stat, cn } from '@/components/ui';
import { useEngage } from '@/lib/engage';
import { useUI } from '@/lib/store';
import { PLANS, ADDONS, Addon, Plan, PlanId, Sub, monthly, hasAddon, addonPrice, planPrice, upgrade } from '@/lib/plans';
import { audit } from '@/lib/audit';
import { useSession, ADMIN_ACCOUNTS } from '@/lib/session';

const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;

/** Shown in place of a page the subscription does not include. */
export function UpgradeWall({ need, app }: { need: { plan?: Plan; addon?: Addon }; app?: boolean }) {
  const portal = useSession((s) => s.portal); const email = useSession((s) => s.email);
  const canBuy = !app && portal === 'mgmt';
  const ref = need.addon ? `addon:${need.addon.id}` : `plan:${need.plan!.id}`;
  const asked = useEngage((e) => e.mgmtApprovals.some((a: any) => a.ref === ref && a.status === 'Pending'));
  const hrName = (email && ADMIN_ACCOUNTS[email]?.name) || 'HR team';
  const title = need.addon ? need.addon.name : `${need.plan!.name} plan`;
  const points = need.addon ? need.addon.points : need.plan!.points.slice(1, 5);
  return (
    <div className={cn('flex min-h-[60vh] items-center justify-center', app ? 'px-5 py-10' : 'py-10')}>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md overflow-hidden rounded-3xl border border-line bg-white shadow-pop">
        <div className="hero-dark p-6 text-white">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/15 text-gold ring-1 ring-gold/30"><Crown className="h-6 w-6" /></div>
          <div className="mt-4 text-[11px] font-semibold uppercase tracking-wider text-white/55">{need.addon ? 'Premium add-on' : 'Available on a higher plan'}</div>
          <div className="mt-1 text-[22px] font-bold">{title}</div>
          <div className="mt-1 text-sm text-white/70">{need.addon ? need.addon.desc : need.plan!.tag}</div>
        </div>
        <div className="space-y-4 p-6">
          <div className="space-y-2">{points.map((p) => <div key={p} className="flex items-start gap-2 text-[13px] text-body"><Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />{p}</div>)}</div>
          <div className="rounded-2xl bg-soft p-3 text-[13px]"><span className="text-muted">Price </span><b className="text-ink">{need.addon ? addonPrice(need.addon) : `₹${need.plan!.yearly} / employee / month, billed yearly`}</b></div>
          {app ? <div className="text-center text-xs text-muted">Your company has not added this yet. Ask HR if you need it.</div>
            : canBuy ? <Link href={`/mgmt/subscription${need.addon ? `?addon=${need.addon.id}` : `?plan=${need.plan!.id}`}`}><Button className="w-full" icon={ArrowRight}>{need.addon ? 'Add to subscription' : `Upgrade to ${need.plan!.name}`}</Button></Link>
            : <><Button className="w-full" icon={Sparkles} disabled={asked} onClick={() => {
              const st = useEngage.getState(); const u = upgrade(st.sub as Sub, ref);
              st.set({ mgmtApprovals: [{ id: `MA-${Date.now().toString(36).toUpperCase()}`, type: 'Upgrade request', title: `Enable ${u.name}`, by: hrName, amount: u.charge, detail: `${need.addon ? addonPrice(need.addon) : `₹${need.plan!.yearly} / employee / month`} · ${u.months === 12 ? 'billed for 12 months' : 'billed this month'}`, status: 'Pending', date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }), ref } as any, ...st.mgmtApprovals] });
              audit('Asked management for upgrade', u.name); toast.success('Request sent to management', { description: 'It is waiting in Management > Approvals' });
            }}>{asked ? 'Requested - waiting for management' : 'Ask management to enable'}</Button><div className="text-center text-xs text-muted">Only management can change the subscription.</div></>}
        </div>
      </motion.div>
    </div>
  );
}

function PlanCard({ p, sub, onPick, i }: { p: Plan; sub: Sub; onPick?: (id: PlanId) => void; i: number }) {
  const cur = sub.plan === p.id; const pop = p.id === 'growth';
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className={cn('relative flex min-w-0 flex-col rounded-3xl border bg-white p-5 shadow-card', cur ? 'border-brand-600 ring-2 ring-brand-100' : 'border-line/80')}>
      {pop && <span className="absolute -top-2.5 left-5 rounded-full bg-gold px-2.5 py-0.5 text-[10.5px] font-bold text-[#1B1507]">Most popular</span>}
      <div className="flex items-center justify-between"><div className="text-[17px] font-bold text-ink">{p.name}</div>{cur && <Badge tone="ok">Current</Badge>}</div>
      <div className="text-xs text-muted">{p.tag}</div>
      <div className="mt-4 flex items-end gap-1"><span className="text-[30px] font-bold leading-none text-ink">₹{planPrice(p, sub.cycle)}</span><span className="pb-0.5 text-xs text-muted">/ employee / month</span></div>
      <div className="mt-1 text-[11px] text-muted">{sub.cycle === 'yearly' ? `Billed yearly · save ${Math.round((1 - p.yearly / p.price) * 100)}%` : 'Billed monthly'} · min {p.min} employees</div>
      <div className="mt-4 flex-1 space-y-2">{p.points.map((x) => <div key={x} className="flex items-start gap-2 text-[13px] text-body"><Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />{x}</div>)}</div>
      {onPick && <Button className="mt-5 w-full" kind={cur ? 'secondary' : 'primary'} disabled={cur} onClick={() => onPick(p.id)}>{cur ? 'Your plan' : `Switch to ${p.name}`}</Button>}
    </motion.div>
  );
}

/** Subscription management - only management can buy or change. */
export function SubscriptionPage({ canBuy }: { canBuy: boolean }) {
  const e = useEngage(); const { openPayment } = useUI(); const sub = e.sub as Sub;
  const [seats, setSeats] = useState(sub.seats);
  const m = monthly(sub); const yearMul = sub.cycle === 'yearly' ? 12 : 1;
  const save = (next: Sub, label: string) => { e.set({ sub: next }); audit('Changed subscription', label); };
  const charge = (title: string, amount: number, lines: { label: string; value: string }[], next: Sub, label: string) => {
    if (amount <= 0) { save(next, label); return toast.success(label); }
    openPayment({ title, subtitle: 'Engage subscription', amount: Math.round(amount), purpose: label, source: 'gateway', otp: amount > 50000, lines: [...lines, { label: 'GST 18%', value: 'Included' }], onSuccess: (txn) => { save(next, label); e.set({ invoices: [{ id: `INV-${txn.slice(-4).toUpperCase()}`, date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }), desc: label, amount: Math.round(amount), status: 'Paid' }, ...useEngage.getState().invoices] }); toast.success(label, { description: 'Invoice added below' }); } });
  };
  const pickPlan = (id: PlanId) => {
    const p = PLANS.find((x) => x.id === id)!; const next = { ...sub, plan: id }; const diff = monthly(next).total - m.total;
    if (sub.seats < p.min) return toast.error(`${p.name} needs at least ${p.min} employees`);
    charge(`Switch to ${p.name}`, Math.max(0, diff) * yearMul, [{ label: 'New plan', value: `${p.name} · ${sub.seats} employees` }, { label: 'Difference', value: `${inr(diff)} / month` }], next, `Plan changed to ${p.name}`);
  };
  const toggleAddon = (a: Addon) => {
    if (sub.addons.includes(a.id)) { save({ ...sub, addons: sub.addons.filter((x) => x !== a.id) }, `Removed add-on ${a.name}`); return toast(`${a.name} removed from next bill`); }
    const next = { ...sub, addons: [...sub.addons, a.id] }; const diff = monthly(next).total - m.total;
    charge(`Add ${a.name}`, diff * yearMul, [{ label: 'Add-on', value: addonPrice(a) }, { label: 'Billed', value: sub.cycle === 'yearly' ? 'For the rest of the year' : 'This month' }], next, `Added ${a.name}`);
  };
  const applySeats = () => {
    const p = PLANS.find((x) => x.id === sub.plan)!;
    if (seats < p.min) return toast.error(`Minimum ${p.min} employees on ${p.name}`);
    const next = { ...sub, seats }; const diff = monthly(next).total - m.total;
    charge(`Update to ${seats} employees`, Math.max(0, diff) * yearMul, [{ label: 'Employees', value: `${sub.seats} → ${seats}` }], next, `Seats changed to ${seats}`);
  };
  const cycle = (c: Sub['cycle']) => { if (c === sub.cycle) return; save({ ...sub, cycle: c }, `Billing cycle ${c}`); toast.success(c === 'yearly' ? 'Yearly billing from next renewal - you save about 20%' : 'Monthly billing from next renewal'); };
  const q = typeof window !== 'undefined' ? new URLSearchParams(location.search) : null; const focus = q?.get('addon') || q?.get('plan');
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat i={0} label="Plan" value={PLANS.find((p) => p.id === sub.plan)!.name} icon={Crown} sub={`${sub.status} · renews ${sub.renews}`} />
        <Stat i={1} label="Employees" value={sub.seats} icon={Users} tone="info" sub="Billed seats" />
        <Stat i={2} label="Add-ons" value={sub.addons.length} icon={Zap} tone="ok" sub={sub.addons.map((a) => ADDONS.find((x) => x.id === a)?.name).join(', ') || 'None'} />
        <Stat i={3} label="Monthly cost" value={inr(m.total)} icon={Receipt} tone="warn" sub={`Plan ${inr(m.base)} + add-ons ${inr(m.add)}`} />
      </div>
      {!canBuy && <div className="flex items-start gap-3 rounded-2xl bg-soft p-4 text-[13px] text-body"><Lock className="mt-0.5 h-4 w-4 shrink-0 text-muted" />Only management can change the plan or buy add-ons. You can see what is included and ask for an upgrade from any locked page.</div>}

      <Card title="Plans" sub="Per employee per month. Change any time - the difference is charged or credited pro-rata." right={<div className="flex gap-1 rounded-xl bg-soft p-1">{(['monthly', 'yearly'] as const).map((c) => <button key={c} disabled={!canBuy} onClick={() => cycle(c)} className={cn('rounded-lg px-3 py-1.5 text-xs font-semibold', sub.cycle === c ? 'bg-white text-ink shadow-sm' : 'text-muted')}>{c === 'monthly' ? 'Monthly' : 'Yearly · save 20%'}</button>)}</div>}>
        <div className="grid gap-4 lg:grid-cols-3">{PLANS.map((p, i) => <PlanCard key={p.id} p={p} sub={sub} i={i} onPick={canBuy ? pickPlan : undefined} />)}</div>
        {canBuy && <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-line p-4">
          <div className="min-w-0 flex-1"><div className="text-[14px] font-semibold text-ink">Employees on the plan</div><div className="text-xs text-muted">Add seats when you hire. Removing seats applies from the next bill.</div></div>
          <div className="flex items-center gap-2"><button aria-label="Fewer employees" onClick={() => setSeats(Math.max(1, seats - 5))} className="rounded-xl border border-line p-2"><Minus className="h-4 w-4" /></button><input aria-label="Employees" value={seats} onChange={(ev) => setSeats(Math.min(5000, Number(ev.target.value.replace(/\D/g, '')) || 0))} className="h-10 w-20 rounded-xl border border-line text-center text-[15px] font-semibold outline-none focus:border-brand-500" /><button aria-label="More employees" onClick={() => setSeats(seats + 5)} className="rounded-xl border border-line p-2"><Plus className="h-4 w-4" /></button></div>
          <Button disabled={seats === sub.seats} onClick={applySeats}>Update</Button>
        </div>}
      </Card>

      <Card title="Premium add-ons" sub="Pay only for what you use. Some come free with Enterprise.">
        <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">{ADDONS.map((a, i) => { const own = hasAddon(sub, a.id); const viaPlan = own && !sub.addons.includes(a.id); return (
          <motion.div key={a.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className={cn('flex min-w-0 flex-col rounded-2xl border p-4', own ? 'border-brand-200 bg-brand-50/40' : 'border-line', focus === a.id && 'ring-2 ring-gold')}>
            <div className="flex items-start gap-2"><div className="min-w-0 flex-1"><div className="text-[14px] font-semibold text-ink">{a.name}</div><div className="text-[12px] font-semibold text-gold">{addonPrice(a)}</div></div>{own && <Badge tone="ok">{viaPlan ? 'In your plan' : 'Active'}</Badge>}</div>
            <p className="mt-2 flex-1 text-xs text-body">{a.desc}</p>
            <div className="mt-2 space-y-1">{a.points.map((x) => <div key={x} className="flex items-center gap-1.5 text-[11.5px] text-body"><Check className="h-3 w-3 text-brand-600" />{x}</div>)}</div>
            {a.includedIn && !own && <div className="mt-2 text-[11px] text-muted">Free on {PLANS.find((p) => p.id === a.includedIn)!.name}</div>}
            {canBuy && !viaPlan && <Button size="sm" className="mt-3 w-full" kind={own ? 'secondary' : 'primary'} onClick={() => toggleAddon(a)}>{own ? 'Remove' : 'Add'}</Button>}
          </motion.div>); })}</div>
      </Card>

      <Card title="Invoices" sub="GST invoices for every payment">
        <div className="divide-y divide-line">{e.invoices.map((v) => <div key={v.id} className="flex flex-wrap items-center gap-3 py-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-soft text-muted"><Receipt className="h-4 w-4" /></span><div className="min-w-0 flex-1"><div className="text-[13px] font-semibold text-ink">{v.id} · {v.date}</div><div className="truncate text-xs text-muted">{v.desc}</div></div><b className="text-[13px]">{inr(v.amount)}</b><Badge tone="ok">{v.status}</Badge><button aria-label={`Download ${v.id}`} onClick={() => toast.success(`${v.id}.pdf downloaded`)} className="rounded-lg p-1.5 text-muted hover:bg-soft"><Download className="h-4 w-4" /></button></div>)}</div>
      </Card>
    </div>
  );
}

export { PlanCard };
