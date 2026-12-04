'use client';
import { Glyph, Tile, MoodIcon, IconPick } from '@/components/glyph';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { celebrate } from '@/lib/celebrate';
import { Search, Wand2, X, Lightbulb } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, cn } from '@/components/ui';
import { AppHeader, ABtn, AField, aInput, useMe } from '@/components/app-ui';
import { useEngage } from '@/lib/engage';
import { useApp } from '@/lib/store';
import { aiWrite } from '@/components/engage/feed';

export default function Recognize() {
  const me = useMe(); const e = useEngage(); const router = useRouter();
  const people = useApp((s) => s.people).filter((p) => p.status !== 'Inactive' && p.id !== me.id);
  const [q, setQ] = useState(''); const [to, setTo] = useState<string[]>([]);
  const [aw, setAw] = useState(e.awards.find((a) => a.active && !a.approval)?.id || ''); const [val, setVal] = useState(e.coreValues[0]);
  const [text, setText] = useState(''); const [tone, setTone] = useState('Warm'); const [err, setErr] = useState<Record<string, string>>({});
  const award = e.awards.find((a) => a.id === aw); const budget = e.budgets[me.name] || 0;
  const smart = useMemo(() => { const got = new Set(e.feed.filter((f) => f.kind === 'recognition').flatMap((f) => f.to || [])); return people.filter((p) => !got.has(p.name)).slice(0, 5); }, [e.feed, people]);
  const send = () => {
    const x: Record<string, string> = {};
    if (!to.length) x.to = 'Pick at least one colleague';
    if (!award) x.aw = 'Pick an award';
    else if (award.points * to.length > budget) x.aw = `Needs ${award.points * to.length} points, you have ${budget}`;
    if (text.trim().length < 15) x.text = 'Write at least 15 characters';
    setErr(x); if (Object.keys(x).length) return;
    const r = e.recognize({ by: me.name, to, awardId: aw, value: val, text: text.trim(), points: award!.points });
    if (!r.ok) return setErr({ aw: r.error || 'Could not send' });
    celebrate();
    toast.success(r.pending ? 'Sent for approval' : `${to.join(', ')} got your ${award!.name}!`);
    setTimeout(() => router.push('/app'), 900);
  };
  return (
    <div>
      <AppHeader title="Recognize" sub={`${budget.toLocaleString('en-IN')} points left to give`} back="/app" />
      <div className="space-y-5 px-5">
        {smart.length > 0 && <div className="rounded-2xl bg-teal-50 p-3"><div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-teal-700"><Lightbulb className="h-3.5 w-3.5" />Haven’t been recognised lately</div><div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto">{smart.map((p) => <button key={p.id} onClick={() => !to.includes(p.name) && setTo([...to, p.name])} className="flex shrink-0 flex-col items-center gap-1 rounded-2xl bg-white p-2 text-[11px] font-bold"><Avatar name={p.name} size={40} />{p.name.split(' ')[0]}</button>)}</div></div>}
        <AField label="Who" error={err.to}>
          {to.length > 0 && <div className="mb-2 flex flex-wrap gap-1.5">{to.map((n) => <span key={n} className="flex items-center gap-1 rounded-full bg-brand-700 py-1 pl-1 pr-2.5 text-xs font-bold text-white"><Avatar name={n} size={22} />{n.split(' ')[0]}<button aria-label={`Remove ${n}`} onClick={() => setTo(to.filter((x) => x !== n))}><X className="h-3.5 w-3.5" /></button></span>)}</div>}
          <div className="relative"><Search className="absolute left-4 top-3.5 h-5 w-5 text-muted" /><input className={cn(aInput, 'pl-11')} value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="Search colleagues" /></div>
          {q && <div className="mt-2 max-h-48 overflow-y-auto rounded-2xl bg-white ring-1 ring-black/5">{people.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()) && !to.includes(p.name)).map((p) => <button key={p.id} onClick={() => { setTo([...to, p.name]); setQ(''); }} className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-[13px] hover:bg-soft"><Avatar name={p.name} size={30} /><div><b>{p.name}</b><div className="text-[11px] text-muted">{p.role}</div></div></button>)}</div>}
        </AField>
        <AField label="Award" error={err.aw}><div className="grid grid-cols-3 gap-2">{e.awards.filter((a) => a.active).map((a) => <motion.button whileTap={{ scale: 0.94 }} key={a.id} onClick={() => setAw(a.id)} className={cn('flex flex-col items-center rounded-2xl p-3 text-center transition', aw === a.id ? 'bg-brand-700 text-white' : 'bg-white ring-1 ring-black/5')}><Glyph e={a.emoji} className={cn('h-7 w-7', aw === a.id ? 'text-gold' : 'text-brand-600')} /><span className="mt-1 text-[11px] font-bold leading-tight">{a.name}</span><span className={cn('text-[10px]', aw === a.id ? 'text-gold' : 'text-muted')}>{a.points} pts</span></motion.button>)}</div></AField>
        <AField label="Core value"><div className="flex flex-wrap gap-2">{e.coreValues.map((v) => <button key={v} onClick={() => setVal(v)} className={cn('rounded-full px-3.5 py-2 text-xs font-bold', val === v ? 'bg-brand-50 text-brand-700 ring-1 ring-brand-200' : 'bg-white text-body ring-1 ring-black/5')}>{v}</button>)}</div></AField>
        <AField label="Message" error={err.text}>
          <textarea rows={4} className={cn(aInput, 'h-auto bg-white py-3')} value={text} onChange={(ev) => setText(ev.target.value.slice(0, 500))} placeholder="What did they do? Why did it matter?" />
          <div className="mt-2 flex items-center gap-2"><Wand2 className="h-4 w-4 text-teal-600" /><div className="no-scrollbar flex flex-1 gap-1.5 overflow-x-auto">{['Warm', 'Formal', 'Fun', 'Short'].map((t) => <button key={t} onClick={() => setTone(t)} className={cn('rounded-full px-3 py-1 text-[11px] font-bold', tone === t ? 'bg-teal-600 text-white' : 'bg-teal-50 text-teal-700')}>{t}</button>)}</div><button onClick={() => { if (!to.length) return setErr({ to: 'Pick a colleague first' }); setText(aiWrite(to.length > 1 ? 'team' : to[0], award?.name || 'Award', val, tone)); setErr({}); }} className="rounded-full bg-teal-600 px-3 py-1.5 text-[11px] font-bold text-white">Write for me</button></div>
        </AField>
        <ABtn kind="dark" className="w-full" onClick={send}>Send {award ? `· ${award.points * Math.max(1, to.length)} pts` : ''}</ABtn>
      </div>
    </div>
  );
}
