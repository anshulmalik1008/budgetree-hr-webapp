'use client';
import { motion } from 'framer-motion';
import { cn } from '@/components/ui';
import { AppHeader, ACard, useMe, Empty2 } from '@/components/app-ui';
import { useEngage } from '@/lib/engage';
import { inr } from '@/lib/data';
export default function Inc() {
  const me = useMe(); const e = useEngage(); const list = e.incentives.filter((i) => i.who === me.name);
  const earned = list.filter((i) => i.status !== 'In progress').reduce((a, i) => a + i.payout, 0);
  return (<div><AppHeader title="My incentives" back="/app/wallet" /><div className="space-y-3 px-4">
    <div className="rounded-2xl hero-dark p-6 text-white"><div className="text-xs text-white/60">Earned this quarter</div><div className="text-[32px] font-bold">{inr(earned)}</div><div className="text-xs text-gold">{list.length} active plan{list.length === 1 ? '' : 's'}</div></div>
    {!list.length && <Empty2 emoji="🎯" title="No incentive plans yet" sub="Sales, referral and milestone plans show up here" />}
    {list.map((i) => <ACard key={i.id}><div className="flex justify-between"><b className="text-[14px]">{i.name}</b><span className={cn('rounded-full px-2 py-0.5 text-[10px] font-bold', i.status === 'Paid' ? 'bg-brand-50 text-brand-700' : i.status === 'Earned' ? 'bg-amber-100' : 'bg-sky-100')}>{i.status}</span></div><div className="text-[11px] text-muted">{i.type} · payout {inr(i.payout)}</div><div className="mt-3 h-2 overflow-hidden rounded-full bg-black/5"><motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, (i.achieved / i.target) * 100)}%` }} className="h-full rounded-full bg-brand-700" /></div><div className="mt-1 text-[11px] font-bold">{Math.round((i.achieved / i.target) * 100)}% of target</div></ACard>)}
  </div></div>);
}
