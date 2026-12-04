'use client';
import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, ArrowRight, ShieldCheck, Smartphone, Building2, Calculator } from 'lucide-react';
import { toast } from 'sonner';
import { BrandLogo, BrandMark } from '@/components/brand';
import { Button, Field, Input, cn } from '@/components/ui';
import { PLANS, ADDONS, addonPrice, PlanId } from '@/lib/plans';

const FAQ: [string, string][] = [
  ['Is there a free trial?', '14 days on the Growth plan with all add-ons switched on, no card needed.'],
  ['How is billing counted?', 'Per active employee per month. Employees who leave stop counting from the next bill.'],
  ['Can we add a premium feature later?', 'Yes. Management can add or remove add-ons any time from the Subscription page. The difference is charged pro-rata.'],
  ['Where is our data stored?', 'On Indian cloud servers, encrypted at rest and in transit. Budgetree is ISO/IEC 27001:2022 certified.'],
];

export default function Pricing() {
  const [cycle, setCycle] = useState<'monthly' | 'yearly'>('yearly');
  const [emp, setEmp] = useState(50); const [plan, setPlan] = useState<PlanId>('growth'); const [adds, setAdds] = useState<string[]>(['geofence']);
  const [f, setF] = useState({ name: '', email: '', phone: '', company: '' }); const [err, setErr] = useState<Record<string, string>>({});
  const p = PLANS.find((x) => x.id === plan)!; const price = cycle === 'yearly' ? p.yearly : p.price;
  const addCost = adds.reduce((a, id) => { const x = ADDONS.find((y) => y.id === id)!; if (x.includedIn && (plan === 'enterprise')) return a; return a + (x.unit === 'employee' ? x.price * emp : x.unit === 'month' ? x.price : 0); }, 0);
  const total = price * emp + addCost;
  const book = () => {
    const e: Record<string, string> = {};
    if (f.name.trim().length < 2) e.name = 'Enter your name';
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(f.email.trim())) e.email = 'Enter a valid work email';
    else if (/@(gmail|yahoo|outlook|hotmail|rediffmail|icloud)\./i.test(f.email)) e.email = 'Please use your work email';
    if (!/^[6-9]\d{9}$/.test(f.phone.replace(/\D/g, '').slice(-10))) e.phone = 'Enter a 10-digit mobile number';
    if (f.company.trim().length < 2) e.company = 'Enter your company name';
    setErr(e); if (Object.keys(e).length) return;
    toast.success('Demo booked', { description: 'Our team will call you within one working day.' }); setF({ name: '', email: '', phone: '', company: '' });
  };
  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-3"><BrandMark size={34} /><BrandLogo className="h-6" /><span className="ml-1 hidden rounded-md bg-brand-50 px-1.5 py-0.5 text-[10px] font-bold text-brand-700 sm:inline">HR</span><div className="flex-1" /><Link href="/" className="whitespace-nowrap text-sm font-semibold text-body">Sign in</Link><a href="#demo"><Button size="sm">Book a demo</Button></a></div>
      </header>
      <section className="hero-dark px-5 pb-24 pt-14 text-center text-white">
        <div className="mx-auto max-w-3xl"><div className="text-xs font-semibold uppercase tracking-[.2em] text-gold">Pricing</div><h1 className="mt-3 text-[34px] font-bold leading-tight tracking-tight sm:text-[46px]">One platform for HR, payroll and culture</h1><p className="mx-auto mt-3 max-w-xl text-white/70">Pick a plan by team size and add premium features only when you need them.</p>
          <div className="mx-auto mt-6 inline-flex rounded-xl bg-white/10 p-1">{(['monthly', 'yearly'] as const).map((c) => <button key={c} onClick={() => setCycle(c)} className={cn('rounded-lg px-4 py-2 text-sm font-semibold transition', cycle === c ? 'bg-white text-ink' : 'text-white/75')}>{c === 'monthly' ? 'Monthly' : 'Yearly · save 20%'}</button>)}</div></div>
      </section>
      <section className="mx-auto -mt-16 grid max-w-6xl gap-4 px-5 lg:grid-cols-3">{PLANS.map((x, i) => (
        <motion.div key={x.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className={cn('relative flex flex-col rounded-3xl border bg-white p-6 shadow-pop', x.id === 'growth' ? 'border-brand-600 ring-2 ring-brand-100' : 'border-line')}>
          {x.id === 'growth' && <span className="absolute -top-3 left-6 rounded-full bg-gold px-3 py-1 text-[11px] font-bold text-[#1B1507]">Most popular</span>}
          <div className="text-[19px] font-bold text-ink">{x.name}</div><div className="text-sm text-muted">{x.tag}</div>
          <div className="mt-5 flex items-end gap-1"><span className="text-[38px] font-bold leading-none text-ink">₹{cycle === 'yearly' ? x.yearly : x.price}</span><span className="pb-1 text-sm text-muted">/ employee / month</span></div>
          <div className="mt-1 text-xs text-muted">Minimum {x.min} employees{cycle === 'yearly' ? ' · billed yearly' : ''}</div>
          <div className="mt-5 flex-1 space-y-2.5">{x.points.map((t) => <div key={t} className="flex items-start gap-2 text-sm text-body"><Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />{t}</div>)}</div>
          <a href="#demo" className="mt-6"><Button className="w-full" kind={x.id === 'growth' ? 'primary' : 'secondary'} icon={ArrowRight}>Start free trial</Button></a>
        </motion.div>))}</section>

      <section className="mx-auto max-w-6xl px-5 py-14"><h2 className="text-[26px] font-bold tracking-tight text-ink">Premium add-ons</h2><p className="text-sm text-muted">Add to any plan. Cancel any time.</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{ADDONS.map((a) => <div key={a.id} className="rounded-2xl border border-line bg-white p-5"><div className="text-[15px] font-semibold text-ink">{a.name}</div><div className="text-[13px] font-semibold text-gold">{addonPrice(a)}</div><p className="mt-2 text-[13px] text-body">{a.desc}</p>{a.includedIn && <div className="mt-2 text-xs text-brand-700">Included free in {PLANS.find((p) => p.id === a.includedIn)!.name}</div>}</div>)}</div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-5 pb-14 lg:grid-cols-2">
        <div className="rounded-3xl border border-line bg-white p-6"><div className="flex items-center gap-2 text-[17px] font-bold text-ink"><Calculator className="h-5 w-5 text-brand-600" />Estimate your monthly cost</div>
          <div className="mt-5 space-y-4">
            <Field label={`Employees: ${emp}`}><input type="range" min={10} max={1000} step={5} value={emp} onChange={(ev) => setEmp(+ev.target.value)} className="w-full accent-[#0f5a44]" aria-label="Employees" /></Field>
            <div className="flex flex-wrap gap-1.5">{PLANS.map((x) => <button key={x.id} onClick={() => setPlan(x.id)} className={cn('rounded-xl border px-3 py-1.5 text-xs font-semibold', plan === x.id ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-line text-body')}>{x.name}</button>)}</div>
            <div className="flex flex-wrap gap-1.5">{ADDONS.filter((a) => a.unit !== 'payout').map((a) => <button key={a.id} onClick={() => setAdds(adds.includes(a.id) ? adds.filter((x) => x !== a.id) : [...adds, a.id])} className={cn('rounded-xl border px-3 py-1.5 text-xs font-semibold', adds.includes(a.id) ? 'border-gold bg-gold-soft text-gold' : 'border-line text-body')}>{a.name}</button>)}</div>
            <div className="rounded-2xl hero-dark p-5 text-white"><div className="text-xs text-white/60">Estimated per month, plus GST</div><div className="mt-1 text-[32px] font-bold text-gold">₹{Math.round(total).toLocaleString('en-IN')}</div><div className="text-xs text-white/60">Plan ₹{(price * emp).toLocaleString('en-IN')} + add-ons ₹{addCost.toLocaleString('en-IN')}</div></div>
          </div></div>
        <div id="demo" className="scroll-mt-24 rounded-3xl border border-line bg-white p-6"><div className="text-[17px] font-bold text-ink">Book a demo</div><p className="text-sm text-muted">See your own team on Budgetree HR in 30 minutes.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Field label="Your name" error={err.name}><Input value={f.name} onChange={(ev) => setF({ ...f, name: ev.target.value })} /></Field>
            <Field label="Company" error={err.company}><Input value={f.company} onChange={(ev) => setF({ ...f, company: ev.target.value })} /></Field>
            <Field label="Work email" error={err.email}><Input value={f.email} onChange={(ev) => setF({ ...f, email: ev.target.value })} placeholder="you@company.com" /></Field>
            <Field label="Mobile" error={err.phone}><Input inputMode="numeric" value={f.phone} onChange={(ev) => setF({ ...f, phone: ev.target.value.replace(/[^\d+ ]/g, '').slice(0, 14) })} placeholder="98xxxxxxxx" /></Field>
          </div>
          <Button className="mt-4 w-full" onClick={book}>Book my demo</Button>
          <div className="mt-5 grid grid-cols-3 gap-2 text-center text-[11px] text-body">{[[ShieldCheck, 'ISO 27001'], [Smartphone, 'Android app'], [Building2, 'Indian cloud']].map(([I, t]: any) => <div key={t} className="rounded-xl bg-soft p-2.5"><I className="mx-auto mb-1 h-4 w-4 text-brand-600" />{t}</div>)}</div>
        </div>
      </section>
      <section className="mx-auto max-w-3xl px-5 pb-20"><h2 className="text-[22px] font-bold text-ink">Questions</h2><div className="mt-4 divide-y divide-line rounded-2xl border border-line bg-white">{FAQ.map(([q, a]) => <details key={q} className="group p-4"><summary className="cursor-pointer list-none text-[14px] font-semibold text-ink">{q}</summary><p className="mt-2 text-sm text-body">{a}</p></details>)}</div></section>
      <footer className="border-t border-line py-6 text-center text-xs text-muted">Budgetree Technology Pvt. Ltd. · Greater Noida · www.budgetree.in</footer>
    </div>
  );
}
