'use client';
import { Glyph, Tile, MoodIcon, IconPick } from '@/components/glyph';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Sparkles, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button, Card, Badge, Modal, Field, Input, Select, Avatar, Chips } from '@/components/ui';
import { Bars, Lines } from '@/components/charts';
import { useEngage, uid } from '@/lib/engage';
import { useApp } from '@/lib/store';

const EM = ['😣', '😕', '😐', '😊', '😍'];
export function MoodPanel() {
  const e = useEngage();
  const today = e.moods.filter((m) => m.date === '04 Dec');
  const avg = today.length ? today.reduce((a, m) => a + m.mood, 0) / today.length : 0;
  const themes = [['Workload', 'Neg', 38], ['Team support', 'Pos', 64], ['Recognition', 'Pos', 52], ['Career growth', 'Neg', 27], ['Tools & systems', 'Neu', 19]] as const;
  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <Card title="Today's mood" sub={`${today.length} check-ins · anonymous`}>
        <div className="flex items-center gap-4"><motion.span initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} ><MoodIcon i={Math.max(0, Math.round(avg) - 1)} className="h-16 w-16" /></motion.span><div><div className="text-3xl font-extrabold">{avg.toFixed(1)}<span className="text-base text-muted"> / 5</span></div><div className="text-xs text-muted">Company average</div></div></div>
        <div className="mt-5 grid grid-cols-5 gap-1 text-center">{EM.map((m, i) => <div key={m}><MoodIcon i={i} className="mx-auto h-6 w-6" /><div className="text-xs font-bold">{today.filter((x) => x.mood === i + 1).length}</div></div>)}</div>
      </Card>
      <Card title="Mood trend" sub="Last 6 weeks" className="xl:col-span-2"><Lines h={200} data={['W1', 'W2', 'W3', 'W4', 'W5', 'Now'].map((w, i) => ({ name: w, mood: [3.6, 3.8, 3.5, 3.9, 4.0, Number(avg.toFixed(1)) || 3.7][i], enps: [44, 46, 45, 48, 50, 52][i] / 12 }))} keys={[{ k: 'mood', c: '#047857' }, { k: 'enps', c: '#64748B' }]} /></Card>
      <Card title="AI themes from comments" sub="What people are talking about" className="xl:col-span-2">
        <div className="space-y-3">{themes.map(([t, s, n]) => <div key={t} className="flex items-center gap-3"><span className="w-32 text-[13px] font-semibold">{t}</span><div className="h-2.5 flex-1 overflow-hidden rounded-full bg-line2"><motion.div initial={{ width: 0 }} animate={{ width: `${n}%` }} className={`h-full rounded-full ${s === 'Pos' ? 'bg-brand-600' : s === 'Neg' ? 'bg-rose-500' : 'bg-gray-400'}`} /></div><Badge tone={s === 'Pos' ? 'ok' : s === 'Neg' ? 'bad' : 'neu'}>{s === 'Pos' ? 'Positive' : s === 'Neg' ? 'Negative' : 'Neutral'}</Badge></div>)}</div>
        <div className="mt-4 flex items-start gap-2 rounded-2xl bg-teal-50 p-3 text-[13px] text-teal-900"><Sparkles className="mt-0.5 h-4 w-4 shrink-0" />Workload stress is rising in Sales and Operations. Suggested action: a counselling session and a review of Q4 targets. Add it to the action plan.</div>
      </Card>
      <Card title="By department"><Bars h={200} data={[['Eng', 3.6], ['Sales', 2.9], ['Ops', 3.4], ['Product', 4.1], ['People', 4.3]].map(([name, v]) => ({ name: name as string, v: v as number }))} /></Card>
    </div>
  );
}

export function ActionPlan() {
  const e = useEngage(); const people = useApp((s) => s.people).filter((p) => p.status !== 'Inactive');
  const [filter, setFilter] = useState('All');
  const [add, setAdd] = useState(false); const [f, setF] = useState({ title: '', desc: '', owner: 'Anshul Malik', due: '', tag: 'Wellbeing' }); const [err, setErr] = useState<Record<string, string>>({});
  const save = () => {
    const x: Record<string, string> = {};
    if (f.title.trim().length < 5) x.title = 'Title must be at least 5 characters';
    if (f.desc.trim().length < 10) x.desc = 'Add a short description (10+ characters)';
    if (!f.due) x.due = 'Pick a due date'; else if (new Date(f.due) < new Date('2026-12-04')) x.due = 'Due date cannot be in the past';
    setErr(x); if (Object.keys(x).length) return;
    e.set({ actionPlans: [{ id: uid('AP'), title: f.title.trim(), desc: f.desc.trim(), owner: f.owner, due: new Date(f.due).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }), status: 'To do', tag: f.tag }, ...e.actionPlans] });
    toast.success('Task added to the action plan'); setAdd(false); setF({ ...f, title: '', desc: '', due: '' });
  };
  const cols = ['To do', 'In progress', 'Completed'] as const;
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3"><Chips items={['All', 'Assigned to me']} value={filter} onChange={setFilter} /><div className="flex-1" /><Button icon={Plus} onClick={() => { setErr({}); setAdd(true); }}>Create task</Button></div>
      <div className="grid gap-4 lg:grid-cols-3">{cols.map((c) => (
        <div key={c} className="rounded-3xl bg-soft p-3"><div className="mb-2 flex items-center justify-between px-2 text-[13px] font-bold">{c}<Badge tone="neu">{e.actionPlans.filter((a) => a.status === c && (filter === 'All' || a.owner === 'Anshul Malik')).length}</Badge></div>
          <div className="space-y-2">{e.actionPlans.filter((a) => a.status === c && (filter === 'All' || a.owner === 'Anshul Malik')).map((a) => (
            <motion.div layout key={a.id} className="rounded-2xl bg-white p-4 shadow-card">
              <div className="flex items-start justify-between gap-2"><b className="text-[13px]">{a.title}</b><button aria-label="Delete task" onClick={() => e.set({ actionPlans: e.actionPlans.filter((x) => x.id !== a.id) })} className="rounded p-1 hover:bg-red-50"><Trash2 className="h-3.5 w-3.5 text-red-400" /></button></div>
              <div className="mt-1 text-xs text-muted">{a.desc}</div>
              <div className="mt-3 flex items-center gap-2"><Avatar name={a.owner} size={22} /><span className="text-[11px] text-muted">{a.due}</span><Badge tone="info" className="ml-auto">{a.tag}</Badge></div>
              <div className="mt-3"><Select value={a.status} onChange={(v) => { e.set({ actionPlans: e.actionPlans.map((x) => (x.id === a.id ? { ...x, status: v as any } : x)) }); toast.success(`Moved to ${v}`); }} options={[...cols]} /></div>
            </motion.div>))}</div></div>))}</div>
      <Modal open={add} onClose={() => setAdd(false)} width={500} title="Create task">
        <div className="grid gap-4 p-6 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label="Title" req error={err.title}><Input value={f.title} onChange={(ev) => setF({ ...f, title: ev.target.value.slice(0, 60) })} /></Field></div>
          <div className="sm:col-span-2"><Field label="Description" req error={err.desc}><Input value={f.desc} onChange={(ev) => setF({ ...f, desc: ev.target.value.slice(0, 160) })} /></Field></div>
          <Field label="Owner"><Select value={f.owner} onChange={(v) => setF({ ...f, owner: v })} options={['Anshul Malik', 'Jainat', ...people.map((p) => p.name)]} /></Field>
          <Field label="Due" req error={err.due}><Input type="date" min="2026-12-04" value={f.due} onChange={(ev) => setF({ ...f, due: ev.target.value })} /></Field>
          <Field label="Tag"><Select value={f.tag} onChange={(v) => setF({ ...f, tag: v })} options={['Wellbeing', 'Communication', 'Career', 'Workload', 'Recognition']} /></Field>
          <div className="flex items-end justify-end gap-2.5"><Button kind="secondary" onClick={() => setAdd(false)}>Cancel</Button><Button onClick={save}>Add task</Button></div>
        </div>
      </Modal>
    </div>
  );
}
