'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Target, CheckCircle2, AlertTriangle, XCircle, Plus, Minus } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Stat, Badge, Avatar, Modal, Field, Input, Select, Chips } from '@/components/ui';
import { useApp } from '@/lib/store';
import { GOALS } from '@/lib/data';

const tone = (s: string) => (s === 'Done' || s === 'On track' ? 'ok' : s === 'At risk' ? 'warn' : 'bad');
const status = (p: number, cur: string) => (p >= 100 ? 'Done' : cur === 'Done' ? 'On track' : cur);
export default function Goals() {
  const s = useApp();
  const [goals, setGoals] = useState(GOALS.map((g, i) => ({ ...g, id: i })));
  const [filter, setFilter] = useState('All');
  const [add, setAdd] = useState(false);
  const [f, setF] = useState({ goal: '', owner: s.people[0].name, team: 'Sales', due: '' });
  const [err, setErr] = useState<Record<string, string>>({});
  const list = goals.filter((g) => filter === 'All' || g.st === filter);
  const bump = (id: number, d: number) => setGoals(goals.map((g) => { if (g.id !== id) return g; const p = Math.max(0, Math.min(100, g.p + d)); if (p === 100 && g.p < 100) toast.success(`Goal completed: ${g.goal}`); return { ...g, p, st: status(p, g.st) }; }));
  const save = () => {
    const e: Record<string, string> = {};
    if (f.goal.trim().length < 8) e.goal = 'Describe the goal in at least 8 characters';
    else if (goals.some((g) => g.goal.toLowerCase() === f.goal.trim().toLowerCase())) e.goal = 'This goal already exists';
    if (!f.due) e.due = 'Due date is required'; else if (new Date(f.due) < new Date('2026-12-01')) e.due = 'Due date cannot be in the past';
    setErr(e); if (Object.keys(e).length) return;
    setGoals([{ id: Date.now(), goal: f.goal.trim(), owner: f.owner, team: f.team, p: 0, st: 'On track' }, ...goals]); toast.success('Goal created'); setAdd(false); setF({ ...f, goal: '', due: '' });
  };
  return (
    <div>
      <PageHeader title="Goals & KPIs" sub="Q4 2026 company and team goals" actions={<Button icon={Plus} onClick={() => setAdd(true)}>Add goal</Button>} />
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat i={0} label="Total goals" num={goals.length} sub={`Avg ${Math.round(goals.reduce((a, g) => a + g.p, 0) / goals.length)}% progress`} icon={Target} />
        <Stat i={1} label="On track / done" num={goals.filter((g) => g.st === 'On track' || g.st === 'Done').length} sub="Healthy" icon={CheckCircle2} tone="info" />
        <Stat i={2} label="At risk" num={goals.filter((g) => g.st === 'At risk').length} sub="Need attention" icon={AlertTriangle} tone="warn" />
        <Stat i={3} label="Off track" num={goals.filter((g) => g.st === 'Off track').length} sub="Escalate" icon={XCircle} tone="bad" />
      </div>
      <div className="mb-4"><Chips items={['All', 'On track', 'At risk', 'Off track', 'Done']} value={filter} onChange={setFilter} /></div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.map((g, i) => (
          <motion.div layout key={g.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="rounded-2xl border border-line bg-white p-5 shadow-card">
            <div className="flex items-start justify-between gap-2"><div className="text-[14px] font-bold text-ink">{g.goal}</div><Badge tone={tone(g.st) as any}>{g.st}</Badge></div>
            <div className="mt-3 flex items-center gap-2 text-xs text-muted"><Avatar name={g.owner} size={24} />{g.owner} · {g.team}</div>
            <div className="mt-4 flex items-center gap-3">
              <div className="relative h-14 w-14"><svg viewBox="0 0 36 36" className="h-14 w-14 -rotate-90"><circle cx="18" cy="18" r="15.9" fill="none" stroke="#E1EAE4" strokeWidth="3" /><motion.circle cx="18" cy="18" r="15.9" fill="none" stroke={g.p >= 100 ? '#047857' : tone(g.st) === 'warn' ? '#C99A3E' : tone(g.st) === 'bad' ? '#DC2626' : '#0DA678'} strokeWidth="3" strokeLinecap="round" strokeDasharray="100" animate={{ strokeDashoffset: 100 - g.p }} initial={{ strokeDashoffset: 100 }} transition={{ duration: 0.8 }} /></svg><b className="absolute inset-0 flex items-center justify-center text-[12px]">{g.p}%</b></div>
              <div className="ml-auto flex items-center gap-1.5">
                <button aria-label="Decrease" onClick={() => bump(g.id, -10)} className="rounded-lg border border-line p-1.5 hover:bg-soft"><Minus className="h-4 w-4" /></button>
                <button aria-label="Increase" onClick={() => bump(g.id, 10)} className="rounded-lg border border-line p-1.5 hover:bg-soft"><Plus className="h-4 w-4" /></button>
                <Select value={g.st} onChange={(v) => setGoals(goals.map((x) => (x.id === g.id ? { ...x, st: v, p: v === 'Done' ? 100 : x.p } : x)))} options={['On track', 'At risk', 'Off track', 'Done']} className="w-28" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      <Modal open={add} onClose={() => setAdd(false)} width={500} title="Add goal">
        <div className="grid gap-4 p-6 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label="Goal" req error={err.goal}><Input value={f.goal} onChange={(e) => setF({ ...f, goal: e.target.value.slice(0, 80) })} placeholder="e.g. Reduce attrition below 8%" /></Field></div>
          <Field label="Owner" req><Select value={f.owner} onChange={(v) => setF({ ...f, owner: v })} options={s.people.map((p) => p.name)} /></Field>
          <Field label="Team" req><Select value={f.team} onChange={(v) => setF({ ...f, team: v })} options={['Sales', 'Engineering', 'Operations', 'Finance', 'People', 'Legal', 'Design']} /></Field>
          <Field label="Due date" req error={err.due}><Input type="date" min="2026-12-01" value={f.due} onChange={(e) => setF({ ...f, due: e.target.value })} /></Field>
          <div className="flex items-end justify-end gap-2.5"><Button kind="secondary" onClick={() => setAdd(false)}>Cancel</Button><Button onClick={save}>Create</Button></div>
        </div>
      </Modal>
    </div>
  );
}
