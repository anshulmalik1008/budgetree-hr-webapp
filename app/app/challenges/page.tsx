'use client';
import { Glyph, Tile, MoodIcon, IconPick } from '@/components/glyph';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { celebrate } from '@/lib/celebrate';
import { toast } from 'sonner';
import { Avatar, cn } from '@/components/ui';
import { AppHeader, ACard, ABtn, AField, aInput, Sheet, SectionTitle, useMe } from '@/components/app-ui';
import { useEngage } from '@/lib/engage';
export default function Challenges() {
  const me = useMe(); const e = useEngage(); const c = e.challenge; const joined = c.joined.includes(me.name);
  const mine = c.steps[me.name] || 0; const [log, setLog] = useState(false); const [v, setV] = useState(''); const [err, setErr] = useState('');
  const board = Object.entries(c.steps).sort((a, b) => b[1] - a[1]);
  return (<div><AppHeader title="Challenges" back="/app/menu" /><div className="px-4">
    <div className="relative overflow-hidden rounded-[28px] hero-gold p-6 text-white"><motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute -right-3 bottom-2 opacity-30"><Glyph e="👟" className="h-20 w-20 text-gold" /></motion.div>
      <div className="text-xs font-bold uppercase tracking-widest text-white/80">Live · ends {c.ends}</div><div className="mt-1 text-2xl font-extrabold">{c.name}</div><div className="text-xs text-white/85">Walk {c.goal.toLocaleString('en-IN')} steps · win {c.prize} points</div>
      {joined && <><div className="mt-4 h-3 overflow-hidden rounded-full bg-white/25"><motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, (mine / c.goal) * 100)}%` }} className="h-full rounded-full bg-white" /></div><div className="mt-1 text-xs font-bold">{mine.toLocaleString('en-IN')} / {c.goal.toLocaleString('en-IN')} steps</div></>}
      <div className="mt-4 flex gap-2">{joined ? <ABtn kind="light" onClick={() => { setErr(''); setV(''); setLog(true); }}>Log steps</ABtn> : <ABtn kind="light" onClick={() => { e.set({ challenge: { ...c, joined: [...c.joined, me.name], steps: { ...c.steps, [me.name]: 0 } } }); toast.success('You are in! Connect a fitness app or log steps'); }}>Join challenge</ABtn>}</div></div>
    <SectionTitle>Sync from</SectionTitle>
    <div className="grid grid-cols-3 gap-2">{[['Google Fit', '🟢'], ['Apple Health', '❤️'], ['Strava', '🟠']].map(([n, em]) => { const on = e.fitnessApps.includes(n); return <ACard key={n} onClick={() => { e.set({ fitnessApps: on ? e.fitnessApps.filter((x) => x !== n) : [...e.fitnessApps, n] }); toast.success(on ? `${n} disconnected` : `${n} connected`); }} className={cn('text-center !p-3', on && 'bg-gold !ring-0')}><Glyph e={em} className="mx-auto h-6 w-6" /><div className="mt-1 text-[11px] font-bold">{n}</div><div className="text-[10px] text-muted">{on ? 'Connected' : 'Connect'}</div></ACard>; })}</div>
    <SectionTitle>Leaderboard</SectionTitle>
    <div className="space-y-1.5">{board.map(([n, s], i) => <ACard key={n} className={cn('flex items-center gap-3 !p-3', n === me.name && 'bg-gold !ring-0')}><b className="w-5 text-xs">{i + 1}</b><Avatar name={n} size={32} /><span className="flex-1 text-[13px] font-bold">{n === me.name ? 'You' : n}</span><b className="text-[13px]">{s.toLocaleString('en-IN')}</b></ACard>)}</div>
  </div>
  <Sheet open={log} onClose={() => setLog(false)} title="Log today's steps"><div className="space-y-4"><AField label="Steps" error={err} hint="Max 60,000 per day"><input inputMode="numeric" className={aInput} value={v} onChange={(ev) => setV(ev.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="8500" /></AField>
    <ABtn className="w-full" onClick={() => { const n = Number(v); if (!n) return setErr('Enter your steps'); if (n > 60000) return setErr('That is more than 60,000 - please check'); const total = mine + n; e.set({ challenge: { ...c, steps: { ...c.steps, [me.name]: total } } }); if (total >= c.goal && mine < c.goal) { celebrate(); toast.success(`Goal reached! ${c.prize} points are on the way`); } else toast.success(`${n.toLocaleString('en-IN')} steps added`); setLog(false); }}>Save</ABtn></div></Sheet>
  </div>);
}
