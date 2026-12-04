'use client';
import { Glyph, Tile, MoodIcon, IconPick } from '@/components/glyph';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { celebrate } from '@/lib/celebrate';
import { toast } from 'sonner';
import { cn } from '@/components/ui';
import { AppHeader, ACard, ABtn, aInput, Empty2 } from '@/components/app-ui';
import { useEngage } from '@/lib/engage';
const SV = [{ id: 'S-1', title: 'Quarterly pulse - Q4 2026', qs: ['How happy are you at work?', 'Do you have the tools you need?', 'Do you feel recognised for your work?'], enps: true }, { id: 'S-2', title: 'Office cafeteria feedback', qs: ['Rate the food quality', 'Rate the variety'], enps: false }];
export default function Surveys() {
  const e = useEngage();
  const [open, setOpen] = useState<string | null>(null); const [ans, setAns] = useState<Record<string, number>>({}); const [nps, setNps] = useState(-1); const [c, setC] = useState(''); const [err, setErr] = useState('');
  const s = SV.find((x) => x.id === open);
  if (s) return (<div><AppHeader title={s.title} sub="Anonymous · 2 minutes" back="/app/surveys" />
    <div className="space-y-3 px-4">{s.qs.map((q, i) => <ACard key={q} delay={i * 0.05}><div className="text-[14px] font-bold">{i + 1}. {q}</div><div className="mt-3 flex justify-between">{[0, 1, 2, 3, 4].map((m, k) => <motion.button whileTap={{ scale: 0.92 }} key={m} onClick={() => setAns({ ...ans, [q]: k + 1 })} className={cn('flex h-12 w-12 items-center justify-center rounded-2xl', ans[q] === k + 1 ? 'bg-brand-50 text-brand-700' : 'bg-soft')}><MoodIcon i={k} className={ans[q] === k + 1 ? 'h-7 w-7 !text-[#1B1507]' : 'h-7 w-7'} /></motion.button>)}</div></ACard>)}
      {s.enps && <ACard><div className="text-[14px] font-bold">How likely are you to recommend Budgetree as a place to work? (0-10)</div><div className="mt-3 grid grid-cols-11 gap-1">{Array.from({ length: 11 }).map((_, n) => <button key={n} onClick={() => setNps(n)} className={cn('h-9 rounded-lg text-xs font-bold', nps === n ? 'bg-brand-700 text-white' : n < 7 ? 'bg-red-50' : n < 9 ? 'bg-amber-50' : 'bg-emerald-50')}>{n}</button>)}</div></ACard>}
      <ACard><div className="mb-2 text-[14px] font-bold">Anything else? (optional)</div><textarea rows={3} className={cn(aInput, 'h-auto py-3')} value={c} onChange={(ev) => setC(ev.target.value.slice(0, 500))} /></ACard>
      {err && <div className="px-1 text-xs font-semibold text-red-600">{err}</div>}
      <ABtn className="w-full" onClick={() => { const miss = s.qs.filter((q) => !ans[q]).length; if (miss) return setErr(`Answer all questions (${miss} left)`); if (s.enps && nps < 0) return setErr('Pick a score from 0 to 10'); e.set({ surveyDone: [...e.surveyDone, s.id] }); celebrate(); toast.success('Thanks! Your answers are anonymous'); setOpen(null); setAns({}); setNps(-1); setC(''); setErr(''); }}>Submit</ABtn></div></div>);
  const pending = SV.filter((x) => !e.surveyDone.includes(x.id));
  return (<div><AppHeader title="Surveys" back="/app/menu" /><div className="space-y-3 px-4">{!pending.length && <Empty2 emoji="✅" title="All caught up" sub="No pending surveys" />}
    {pending.map((x) => <ACard key={x.id} onClick={() => setOpen(x.id)} className="flex items-center gap-3"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-soft text-gold"><Glyph e="📝" /></span><div className="flex-1"><div className="text-[14px] font-bold">{x.title}</div><div className="text-[11px] text-muted">{x.qs.length + (x.enps ? 1 : 0)} questions · anonymous</div></div><span className="rounded-full bg-brand-700 px-3 py-1.5 text-[11px] font-bold text-white">Start</span></ACard>)}
    {SV.filter((x) => e.surveyDone.includes(x.id)).map((x) => <ACard key={x.id} className="opacity-60"><b className="text-[13px]">{x.title}</b><div className="text-[11px]">Submitted ✓</div></ACard>)}</div></div>);
}
