'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { ClipboardList, Smile, Users, Plus, Trash2, BarChart3, Send } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { LineTabs } from '@/components/ui';
import { MoodPanel, ActionPlan } from '@/components/engage/mood';
import { Button, Stat, Badge, Card, Modal, Field, Input, Select, Progress, Toggle } from '@/components/ui';
import { Bars } from '@/components/charts';

type Survey = { id: number; title: string; qs: string[]; resp: number; total: number; status: string; anon: boolean; ends: string };
export default function Surveys() {
  const [sec, setView2] = useState('Surveys');
  const [list, setList] = useState<Survey[]>([
    { id: 1, title: 'Quarterly pulse - Q4 2026', qs: ['How happy are you at work?', 'Do you have the tools you need?', 'Would you recommend Budgetree as a workplace?'], resp: 11, total: 12, status: 'Live', anon: true, ends: '05 Dec 2026' },
    { id: 2, title: 'Office cafeteria feedback', qs: ['Rate food quality', 'Rate variety'], resp: 9, total: 12, status: 'Live', anon: false, ends: '10 Dec 2026' },
    { id: 3, title: 'Diwali party feedback', qs: ['How was the event?'], resp: 12, total: 12, status: 'Closed', anon: true, ends: '20 Nov 2026' },
  ]);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<Survey | null>(null);
  const [f, setF] = useState({ title: '', qs: [''], anon: true, ends: '' });
  const [err, setErr] = useState<Record<string, string>>({});
  const create = () => {
    const e: Record<string, string> = {};
    if (f.title.trim().length < 5) e.title = 'Title must be at least 5 characters';
    const qs = f.qs.map((q) => q.trim()).filter(Boolean);
    if (!qs.length) e.qs = 'Add at least one question';
    else if (f.qs.some((q) => q.trim() && q.trim().length < 5)) e.qs = 'Each question needs at least 5 characters';
    else if (new Set(qs.map((q) => q.toLowerCase())).size !== qs.length) e.qs = 'Questions must be unique';
    if (!f.ends) e.ends = 'Pick a closing date'; else if (new Date(f.ends) <= new Date('2026-12-01')) e.ends = 'Closing date must be after today';
    setErr(e); if (Object.keys(e).length) return;
    setList([{ id: Date.now(), title: f.title.trim(), qs, resp: 0, total: 12, status: 'Live', anon: f.anon, ends: new Date(f.ends).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) }, ...list]);
    toast.success('Survey published', { description: 'Sent to 12 active employees on the app' }); setOpen(false); setF({ title: '', qs: [''], anon: true, ends: '' });
  };
  return (
    <div>
      <PageHeader title="Surveys & mood" sub="Pulse, eNPS, lifecycle surveys, Mood-o-meter and action plans" actions={sec === 'Surveys' && <Button icon={Plus} onClick={() => { setErr({}); setOpen(true); }}>Create survey</Button>} />
      <div className="mb-5"><LineTabs id="sv" tabs={['Surveys', 'Mood-o-meter', 'Action plan']} value={sec} onChange={setView2} /></div>
      {sec === 'Mood-o-meter' && <MoodPanel />}
      {sec === 'Action plan' && <ActionPlan />}
      {sec === 'Surveys' && <>
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat i={0} label="eNPS" num={52} sub="+6 vs last quarter" icon={Smile} />
        <Stat i={1} label="Live surveys" num={list.filter((s) => s.status === 'Live').length} sub="Collecting responses" icon={ClipboardList} tone="info" />
        <Stat i={2} label="Response rate" num={Math.round((list.reduce((a, s) => a + s.resp, 0) / list.reduce((a, s) => a + s.total, 0)) * 100)} suffix="%" sub="All surveys" icon={Users} tone="vio" />
        <Stat i={3} label="Happiness score" num={4.2} decimals={1} suffix=" / 5" sub="Pulse Q4" icon={BarChart3} tone="warn" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.map((s, i) => (
          <motion.div key={s.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="rounded-2xl border border-line bg-white p-5 shadow-card">
            <div className="flex items-start justify-between gap-2"><b className="text-[14px]">{s.title}</b><Badge tone={s.status === 'Live' ? 'ok' : 'neu'}>{s.status}</Badge></div>
            <div className="mt-1 text-xs text-muted">{s.qs.length} question{s.qs.length > 1 ? 's' : ''} · {s.anon ? 'Anonymous' : 'Named'} · closes {s.ends}</div>
            <div className="mt-4 mb-1 flex justify-between text-xs"><span>Responses</span><b>{s.resp} / {s.total}</b></div><Progress value={(s.resp / s.total) * 100} />
            <div className="mt-4 flex gap-2"><Button size="sm" kind="secondary" icon={BarChart3} onClick={() => setView(s)}>Results</Button>
              {s.status === 'Live' && <><Button size="sm" kind="ghost" icon={Send} onClick={() => toast.success(`Reminder sent to ${s.total - s.resp} employees`)}>Remind</Button><Button size="sm" kind="ghost" onClick={() => { setList(list.map((x) => (x.id === s.id ? { ...x, status: 'Closed' } : x))); toast('Survey closed'); }}>Close</Button></>}</div>
          </motion.div>))}
      </div>
      <Modal open={!!view} onClose={() => setView(null)} width={600} title={view?.title || ''} sub={`${view?.resp} responses`}>
        {view && <div className="space-y-5 p-6">{view.resp === 0 ? <div className="py-8 text-center text-sm text-muted">No responses yet</div> : view.qs.map((q, i) => <div key={q}><div className="mb-2 text-[13px] font-semibold">{i + 1}. {q}</div><Bars h={140} data={[1, 2, 3, 4, 5].map((n) => ({ name: `${n}★`, v: Math.max(0, Math.round(view.resp * [0.02, 0.06, 0.18, 0.42, 0.32][n - 1] + ((i + n) % 2))) }))} /></div>)}</div>}
      </Modal>
      <Modal open={open} onClose={() => setOpen(false)} width={560} title="Create survey" sub="Answers use a 1-5 scale">
        <div className="space-y-4 p-6">
          <Field label="Title" req error={err.title}><Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value.slice(0, 60) })} placeholder="e.g. Work from home survey" /></Field>
          <Field label="Questions" req error={err.qs}><div className="space-y-2">{f.qs.map((q, i) => <div key={i} className="flex gap-2"><Input value={q} onChange={(e) => setF({ ...f, qs: f.qs.map((x, k) => (k === i ? e.target.value.slice(0, 120) : x)) })} placeholder={`Question ${i + 1}`} />{f.qs.length > 1 && <button aria-label="Remove" onClick={() => setF({ ...f, qs: f.qs.filter((_, k) => k !== i) })} className="rounded-lg p-2 hover:bg-red-50"><Trash2 className="h-4 w-4 text-red-500" /></button>}</div>)}
            {f.qs.length < 10 && <button onClick={() => setF({ ...f, qs: [...f.qs, ''] })} className="text-[13px] font-semibold text-brand-700">+ Add question</button>}</div></Field>
          <div className="grid gap-4 sm:grid-cols-2"><Field label="Closes on" req error={err.ends}><Input type="date" min="2026-12-02" value={f.ends} onChange={(e) => setF({ ...f, ends: e.target.value })} /></Field>
            <Field label="Anonymous responses"><div className="flex h-10 items-center"><Toggle on={f.anon} onChange={(v) => setF({ ...f, anon: v })} /></div></Field></div>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={create}>Publish</Button></div>
        </div>
      </Modal>
      </>}
    </div>
  );
}
