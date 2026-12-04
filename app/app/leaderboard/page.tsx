'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Avatar, cn } from '@/components/ui';
import { AppHeader, ACard, Seg, useMe } from '@/components/app-ui';
import { useEngage } from '@/lib/engage';
export default function LB() {
  const me = useMe(); const e = useEngage(); const [b, setB] = useState('Points');
  const rows = (b === 'Points' ? Object.entries(e.points) : Object.entries(e.challenge.steps)).sort((a, c) => c[1] - a[1]);
  const rank = rows.findIndex(([n]) => n === me.name);
  return (<div><AppHeader title="Leaderboard" back="/app/menu" /><div className="px-4"><Seg id="lb" items={['Points', 'Steps']} value={b} onChange={setB} />
    <div className="mt-4 flex items-end justify-center gap-3 rounded-[28px] hero-dark px-4 pb-0 pt-8 text-white">{[1, 0, 2].map((i) => rows[i] && <motion.div key={rows[i][0] + b} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.1 }} className="flex flex-col items-center"><Avatar name={rows[i][0]} size={i === 0 ? 62 : 48} className={i === 0 ? 'ring-4 ring-gold' : 'ring-2 ring-white/30'} /><div className="mt-1 max-w-[80px] truncate text-[11px] font-bold">{rows[i][0].split(' ')[0]}</div><div className={cn('mt-2 flex w-[76px] flex-col items-center rounded-t-2xl pt-2', i === 0 ? 'h-24 bg-gold text-ink' : i === 1 ? 'h-16 bg-white/20' : 'h-12 bg-white/10')}><b>{i + 1}</b><span className="text-[10px]">{rows[i][1].toLocaleString('en-IN')}</span></div></motion.div>)}</div>
    {rank >= 0 && <ACard className="mt-3 flex items-center gap-3 bg-gold !ring-0"><b className="w-6 text-center">{rank + 1}</b><Avatar name={me.name} size={34} /><span className="flex-1 text-[13px] font-extrabold">You</span><b>{rows[rank][1].toLocaleString('en-IN')}</b></ACard>}
    <div className="mt-3 space-y-1.5">{rows.slice(3).map(([n, v], i) => <ACard key={n} className="flex items-center gap-3 !p-3"><b className="w-6 text-center text-xs text-muted">{i + 4}</b><Avatar name={n} size={32} /><span className="flex-1 text-[13px] font-bold">{n}</span><b className="text-[13px]">{v.toLocaleString('en-IN')}</b></ACard>)}</div></div></div>);
}
