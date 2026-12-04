'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Minus, ShieldCheck, Smartphone, Briefcase, RotateCcw, History } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader, HR_PINNED, HR_NAV } from '@/components/shell';
import { Button, Card, Badge, cn, Chips } from '@/components/ui';
import { useEngage } from '@/lib/engage';
import { APP_FEATURES } from '@/lib/features';

type Item = { name: string; href: string; icon: any; core?: boolean };
function Box({ state, onClick, label }: { state: 'on' | 'off' | 'some'; onClick: () => void; label: string }) {
  return (
    <button type="button" role="checkbox" aria-checked={state === 'on' ? true : state === 'off' ? false : 'mixed'} aria-label={label} onClick={onClick}
      className={cn('flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition', state === 'off' ? 'border-line bg-white' : 'border-brand-600 bg-brand-600 text-white')}>
      {state === 'on' && <Check className="h-3.5 w-3.5" strokeWidth={3} />}{state === 'some' && <Minus className="h-3.5 w-3.5" strokeWidth={3} />}
    </button>
  );
}

export default function Access() {
  const e = useEngage();
  const [tab, setTab] = useState('HR portal');
  const isHR = tab === 'HR portal';
  const groups: { sec: string; items: Item[] }[] = isHR ? [{ sec: 'Essentials', items: HR_PINNED.filter((i) => i.href !== '/hr') }, ...HR_NAV] : APP_FEATURES;
  const map = isHR ? e.featHR : e.featEmp; const key = isHR ? 'featHR' : 'featEmp';
  const all = groups.flatMap((g) => g.items).filter((i) => !i.core);
  const st = (items: Item[]): 'on' | 'off' | 'some' => { const n = items.filter((i) => map[i.href] !== false).length; return n === items.length ? 'on' : n === 0 ? 'off' : 'some'; };
  const log = (text: string) => useEngage.getState().set({ featLog: [{ at: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }), text }, ...useEngage.getState().featLog].slice(0, 20) });
  const setMany = (items: Item[], v: boolean, what: string) => { const m = { ...map }; items.filter((i) => !i.core).forEach((i) => (m[i.href] = v)); e.set({ [key]: m } as any); log(`${v ? 'Enabled' : 'Disabled'} ${what} for ${isHR ? 'HR' : 'employees'}`); toast.success(`${what} ${v ? 'enabled' : 'disabled'}`, { description: `Applies instantly to ${isHR ? 'the HR portal' : 'the employee app'}` }); };
  const preset = (p: string) => {
    const m: Record<string, boolean> = {};
    const allowHR: Record<string, RegExp> = { 'Payroll only': /requests|team|directory|attendance|leave|shifts|holidays|payroll|payslips|loans|expenses|compliance|reports|billing|settings|helpdesk|copilot/, 'Engagement only': /requests|team|directory|recognition|rewards|gifts|celebrations|leaderboard|groups|challenges|benefits|surveys|announcements|admin|reports|copilot/ };
    const allowEmp: Record<string, RegExp> = { 'Payroll only': /time|wallet|helpdesk|profile|notifications|announcements|incentives/, 'Engagement only': /feed|groups|people|celebrations|announcements|links|recognize|shop|gift|orders|leaderboard|nominate|challenges|benefits|surveys|games|copilot|profile|notifications/ };
    if (p !== 'Everything') all.forEach((i) => (m[i.href] = (isHR ? allowHR : allowEmp)[p].test(i.href)));
    e.set({ [key]: m } as any); log(`Applied "${p}" preset for ${isHR ? 'HR' : 'employees'}`); toast.success(`"${p}" preset applied`);
  };
  const enabled = all.filter((i) => map[i.href] !== false).length;
  return (
    <div>
      <PageHeader title="Access & features" sub="Decide exactly what HR and employees can see. Changes apply instantly." actions={<Button kind="secondary" icon={RotateCcw} onClick={() => preset('Everything')}>Reset to everything</Button>} />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="flex rounded-2xl border border-line bg-white p-1">{[['HR portal', Briefcase], ['Employee app', Smartphone]].map(([t, I]: any) => <button key={t} onClick={() => setTab(t)} className={cn('relative flex items-center gap-2 rounded-xl px-4 py-2 text-[13px] font-semibold transition', tab === t ? 'text-white' : 'text-body hover:text-ink')}>{tab === t && <motion.span layoutId="acc-tab" className="absolute inset-0 rounded-xl bg-brand-700" />}<I className="relative h-4 w-4" /><span className="relative">{t}</span></button>)}</div>
        <span className="text-xs text-muted">Presets</span><Chips items={['Everything', 'Payroll only', 'Engagement only']} value="" onChange={preset} />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Card>
            <div className="flex items-center gap-3"><Box state={st(all)} label="Toggle everything" onClick={() => setMany(all, st(all) !== 'on', 'All features')} /><div className="flex-1"><b className="text-[14px]">Everything in the {isHR ? 'HR portal' : 'employee app'}</b><div className="text-xs text-muted">{enabled} of {all.length} features on · one tick turns all on or off</div></div><Badge tone={enabled === all.length ? 'ok' : enabled ? 'warn' : 'bad'}>{enabled === all.length ? 'Full access' : enabled ? 'Custom' : 'All off'}</Badge></div>
          </Card>
          <div className="grid gap-4 lg:grid-cols-2">
            {groups.map((g, gi) => { const items = g.items.filter((i) => !i.core); if (!items.length) return null; const s = st(items); return (
              <motion.div key={g.sec} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: gi * 0.04 }} className="rounded-3xl border border-line/80 bg-white p-5 shadow-card">
                <div className="mb-3 flex items-center gap-3 border-b border-line2 pb-3"><Box state={s} label={`Toggle ${g.sec}`} onClick={() => setMany(items, s !== 'on', g.sec)} /><b className="flex-1 text-[14px]">{g.sec}</b><span className="text-xs text-muted">{items.filter((i) => map[i.href] !== false).length}/{items.length}</span></div>
                <div className="space-y-1">{items.map((i) => { const v = map[i.href] !== false; return (
                  <label key={i.href} className="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 transition hover:bg-soft">
                    <Box state={v ? 'on' : 'off'} label={`Toggle ${i.name}`} onClick={() => setMany([i], !v, i.name)} />
                    <i.icon className={cn('h-4 w-4', v ? 'text-brand-600' : 'text-muted')} /><span className={cn('flex-1 text-[13px]', v ? 'font-semibold text-ink' : 'text-muted line-through')}>{i.name}</span>
                  </label>); })}</div>
              </motion.div>); })}
          </div>
        </div>
        <div className="space-y-4">
          <Card title="How it works"><ul className="space-y-2 text-[13px] text-body"><li className="flex gap-2"><ShieldCheck className="h-4 w-4 shrink-0 text-brand-600" />Turned-off modules disappear from menus and shortcuts.</li><li className="flex gap-2"><ShieldCheck className="h-4 w-4 shrink-0 text-brand-600" />Direct links show a “turned off” screen, so nothing can be reached by URL.</li><li className="flex gap-2"><ShieldCheck className="h-4 w-4 shrink-0 text-brand-600" />Home, profile and alerts always stay on.</li></ul></Card>
          <Card title="Change log" right={<History className="h-4 w-4 text-muted" />}>{e.featLog.length ? e.featLog.map((l, i) => <div key={i} className="border-b border-line2 py-2 text-xs last:border-0"><div className="font-semibold text-ink">{l.text}</div><div className="text-muted">Jainat · {l.at}</div></div>) : <div className="text-xs text-muted">No changes yet</div>}</Card>
        </div>
      </div>
    </div>
  );
}
