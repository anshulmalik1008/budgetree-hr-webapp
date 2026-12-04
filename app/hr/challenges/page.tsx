'use client';
import { Glyph, Tile, MoodIcon, IconPick } from '@/components/glyph';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Footprints, Plus, Trophy, Gamepad2, Trash2, Activity, Users } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Card, Stat, Badge, LineTabs, Modal, Field, Input, Select, Avatar, Progress, Toggle, Chips } from '@/components/ui';
import { useEngage } from '@/lib/engage';

const APPS = [['Google Fit', '🟢'], ['Apple Health', '❤️'], ['Fitbit', '⌚'], ['Strava', '🟠'], ['Samsung Health', '💙'], ['Garmin', '🧭']];
export default function Challenges() {
  const e = useEngage();
  const [tab, setTab] = useState('Challenges');
  const [list, setList] = useState([{ id: 'CH-1', name: e.challenge.name, type: 'Steps', goal: e.challenge.goal, prize: e.challenge.prize, ends: e.challenge.ends, status: 'Live' }, { id: 'CH-2', name: '5K Hustle (weekend)', type: 'Running km', goal: 5, prize: 2000, ends: '13 Dec 2026', status: 'Upcoming' }, { id: 'CH-3', name: 'Move Oct!', type: 'Active minutes', goal: 600, prize: 1500, ends: '31 Oct 2026', status: 'Ended' }]);
  const [add, setAdd] = useState(false); const [f, setF] = useState({ name: '', type: 'Steps', goal: '', prize: '500', ends: '' }); const [err, setErr] = useState<Record<string, string>>({});
  const [quiz, setQuiz] = useState([{ q: 'In which year did Budgetree start?', a: '2019' }, { q: 'Which brand runs our cards and portals?', a: 'SiriPay' }, { q: 'How many gift card brands do we offer?', a: '500+' }]);
  const [qf, setQf] = useState({ q: '', a: '' }); const [qErr, setQErr] = useState('');
  const [spin, setSpin] = useState(true); const [spinMax, setSpinMax] = useState('Up to 100 points');
  const board = Object.entries(e.challenge.steps).sort((a, b) => b[1] - a[1]);
  const save = () => {
    const x: Record<string, string> = {};
    if (f.name.trim().length < 4) x.name = 'Name must be at least 4 characters';
    if (!Number(f.goal) || Number(f.goal) <= 0) x.goal = 'Enter a goal greater than 0';
    if (!Number(f.prize) || Number(f.prize) > 20000) x.prize = 'Prize must be 1 - 20,000 points';
    if (!f.ends) x.ends = 'Pick an end date'; else if (new Date(f.ends) <= new Date('2026-12-04')) x.ends = 'End date must be in the future';
    setErr(x); if (Object.keys(x).length) return;
    setList([{ id: 'CH-' + Date.now(), name: f.name.trim(), type: f.type, goal: Number(f.goal), prize: Number(f.prize), ends: new Date(f.ends).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }), status: 'Upcoming' }, ...list]);
    toast.success('Challenge created', { description: 'Employees can join from the app' }); setAdd(false); setF({ ...f, name: '', goal: '', ends: '' });
  };
  return (
    <div>
      <PageHeader title="Challenges & games" sub="Wellness challenges, fitness apps and the games zone" actions={<Button icon={Plus} onClick={() => setAdd(true)}>New challenge</Button>} />
      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat i={0} label="Live challenges" num={list.filter((c) => c.status === 'Live').length} sub={`${list.length} total`} icon={Footprints} />
        <Stat i={1} label="Participants" num={e.challenge.joined.length} sub="Stepathon" icon={Users} tone="info" />
        <Stat i={2} label="Steps logged" num={Object.values(e.challenge.steps).reduce((a, b) => a + b, 0)} sub="This challenge" icon={Activity} tone="vio" />
        <Stat i={3} label="Fitness apps" num={e.fitnessApps.length} sub="Connected" icon={Trophy} tone="warn" />
      </div>
      <LineTabs id="ch" tabs={['Challenges', 'Fitness apps', 'Games zone']} value={tab} onChange={setTab} />
      <div className="mt-5">
        {tab === 'Challenges' && <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
          <div className="grid gap-4 sm:grid-cols-2">{list.map((c, i) => (
            <motion.div key={c.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className={`overflow-hidden rounded-3xl ${i === 0 ? 'hero-dark text-white sm:col-span-2' : 'border border-line/80 bg-white'}`}>
              <div className="p-5"><div className="flex items-center justify-between"><Badge tone={c.status === 'Live' ? 'ok' : c.status === 'Upcoming' ? 'info' : 'neu'}>{c.status}</Badge><span className="text-xs opacity-75">ends {c.ends}</span></div>
                <div className="mt-3 text-lg font-extrabold">{c.name}</div><div className="text-xs opacity-75">Goal {c.goal.toLocaleString('en-IN')} {c.type.toLowerCase()} · prize {c.prize.toLocaleString('en-IN')} points</div>
                {c.status !== 'Ended' && <Button size="sm" kind="secondary" className="mt-4" onClick={() => { setList(list.map((x) => (x.id === c.id ? { ...x, status: c.status === 'Live' ? 'Ended' : 'Live' } : x))); toast.success(c.status === 'Live' ? 'Challenge ended - winners notified' : 'Challenge is live'); }}>{c.status === 'Live' ? 'End now' : 'Start now'}</Button>}</div>
            </motion.div>))}</div>
          <Card title="Stepathon leaderboard" sub={`Goal ${e.challenge.goal.toLocaleString('en-IN')} steps`}>{board.map(([n, v], i) => <div key={n} className="py-2"><div className="mb-1 flex items-center gap-2"><span className="w-5 text-xs font-bold text-muted">{i + 1}</span><Avatar name={n} size={28} /><span className="flex-1 text-[13px] font-semibold">{n}</span><b className="text-xs">{v.toLocaleString('en-IN')}</b></div><Progress value={(v / e.challenge.goal) * 100} /></div>)}</Card>
        </div>}
        {tab === 'Fitness apps' && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{APPS.map(([n, em]) => { const on = e.fitnessApps.includes(n); return (
          <div key={n} className="flex items-center gap-4 rounded-3xl border border-line/80 bg-white p-5"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-soft text-brand-600"><Glyph e={em} /></span><div className="flex-1"><b>{n}</b><div className="text-xs text-muted">{on ? 'Syncing steps every hour' : 'Not connected'}</div></div><Toggle on={on} onChange={(v) => { e.set({ fitnessApps: v ? [...e.fitnessApps, n] : e.fitnessApps.filter((x) => x !== n) }); toast.success(v ? `${n} connected` : `${n} disconnected`); }} /></div>); })}</div>}
        {tab === 'Games zone' && <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Company quiz" sub="Employees earn 20 points per correct answer">
            {quiz.map((q, i) => <div key={i} className="flex items-start gap-3 border-b border-line2 py-2.5 last:border-0"><Gamepad2 className="mt-0.5 h-4 w-4 text-teal-600" /><div className="flex-1 text-[13px]"><b>{q.q}</b><div className="text-xs text-muted">Answer: {q.a}</div></div><button aria-label="Delete question" onClick={() => setQuiz(quiz.filter((_, k) => k !== i))} className="rounded-lg p-1.5 hover:bg-red-50"><Trash2 className="h-4 w-4 text-red-400" /></button></div>)}
            <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_140px_auto]"><Input value={qf.q} onChange={(ev) => setQf({ ...qf, q: ev.target.value.slice(0, 100) })} placeholder="Question" /><Input value={qf.a} onChange={(ev) => setQf({ ...qf, a: ev.target.value.slice(0, 30) })} placeholder="Answer" /><Button onClick={() => { if (qf.q.trim().length < 8) return setQErr('Question must be at least 8 characters'); if (!qf.a.trim()) return setQErr('Answer is required'); setQuiz([...quiz, { q: qf.q.trim(), a: qf.a.trim() }]); setQf({ q: '', a: '' }); setQErr(''); toast.success('Question added'); }}>Add</Button></div>
            {qErr && <div className="mt-1 text-xs font-semibold text-red-600">{qErr}</div>}
          </Card>
          <Card title="Daily spin wheel" sub="One spin per employee per day">
            <div className="flex items-center justify-between text-[13px] font-semibold">Spin wheel enabled<Toggle on={spin} onChange={(v) => { setSpin(v); toast.success(v ? 'Spin wheel on' : 'Spin wheel off'); }} /></div>
            <div className="mt-4 text-xs font-bold uppercase text-muted">Reward range</div><div className="mt-2"><Chips items={['Up to 50 points', 'Up to 100 points', 'Up to 250 points']} value={spinMax} onChange={setSpinMax} /></div>
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 12, ease: 'linear' }} className="mx-auto mt-6 h-40 w-40 rounded-full" style={{ background: 'conic-gradient(#065F46 0 60deg,#C99A3E 60deg 120deg,#0F766E 120deg 180deg,#334155 180deg 240deg,#10B981 240deg 300deg,#8A6A2B 300deg 360deg)' }} />
          </Card>
        </div>}
      </div>
      <Modal open={add} onClose={() => setAdd(false)} width={500} title="New challenge">
        <div className="grid gap-4 p-6 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label="Name" req error={err.name}><Input value={f.name} onChange={(ev) => setF({ ...f, name: ev.target.value.slice(0, 40) })} placeholder="e.g. 10K Triumph" /></Field></div>
          <Field label="Metric"><Select value={f.type} onChange={(v) => setF({ ...f, type: v })} options={['Steps', 'Running km', 'Cycling km', 'Active minutes', 'Yoga sessions']} /></Field>
          <Field label="Goal" req error={err.goal}><Input value={f.goal} onChange={(ev) => setF({ ...f, goal: ev.target.value.replace(/\D/g, '').slice(0, 7) })} /></Field>
          <Field label="Prize (points)" req error={err.prize}><Input value={f.prize} onChange={(ev) => setF({ ...f, prize: ev.target.value.replace(/\D/g, '').slice(0, 5) })} /></Field>
          <Field label="Ends on" req error={err.ends}><Input type="date" min="2026-12-05" value={f.ends} onChange={(ev) => setF({ ...f, ends: ev.target.value })} /></Field>
          <div className="flex justify-end gap-2.5 sm:col-span-2"><Button kind="secondary" onClick={() => setAdd(false)}>Cancel</Button><Button onClick={save}>Create challenge</Button></div>
        </div>
      </Modal>
    </div>
  );
}
