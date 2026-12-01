'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserPlus, FileText, Briefcase, CheckCircle2, Calendar, Send, Gift, Plus, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Avatar, Button, Card, Stat, Drawer, Check, Progress, Badge, Modal, Field, Input, Select, cn } from '@/components/ui';
import { useUI } from '@/lib/store';
import { V } from '@/lib/validate';

type Joiner = { name: string; role: string; date: string; stage: string; tasks: { t: string; own: string; done: boolean; sec: string }[] };
const TASKS = (d: number) => [['Offer letter signed', 'Candidate', 'Before joining'], ['Upload Aadhaar & PAN', 'Candidate', 'Before joining'], ['Background verification', 'System', 'Before joining'], ['Bank account penny-drop', 'System', 'Before joining'],
  ['Upload education documents', 'Candidate', 'Before joining'], ['Laptop & ID card issued', 'Kabir Sethi', 'Day 1'], ['Email & Slack accounts', 'IT', 'Day 1'], ['Welcome kit (Budgetree gifting)', 'Riya Sen', 'Day 1'],
  ['Policy acknowledgement', 'Candidate', 'Day 1'], ['Buddy intro meeting', 'Buddy', 'First week'], ['Payroll & PF enrolment', 'Sara Khan', 'First week'], ['30-60-90 day goals set', 'Manager', 'First week']].map(([t, own, sec], i) => ({ t, own, sec, done: i < d }));
const STAGES = ['Pre-joining', 'Day 1', 'First week', 'Completed'];

export default function Onboarding() {
  const { openPayment } = useUI();
  const [list, setList] = useState<Joiner[]>([
    { name: 'Ananya Singh', role: 'Marketing Executive', date: '07 Dec', stage: 'Pre-joining', tasks: TASKS(5) }, { name: 'Farhan Ali', role: 'Sales Executive', date: '14 Dec', stage: 'Pre-joining', tasks: TASKS(2) },
    { name: 'Neha Gupta', role: 'Accountant', date: 'Today', stage: 'Day 1', tasks: TASKS(8) }, { name: 'Siddharth Rao', role: 'DevOps Engineer', date: '24 Nov', stage: 'First week', tasks: TASKS(10) },
    { name: 'Kavya Menon', role: 'Designer', date: '03 Nov', stage: 'Completed', tasks: TASKS(12) }, { name: 'Ritesh Kumar', role: 'Support', date: '27 Oct', stage: 'Completed', tasks: TASKS(12) },
  ]);
  const [open, setOpen] = useState<string | null>(null);
  const [add, setAdd] = useState(false);
  const [f, setF] = useState({ name: '', role: '', date: '' });
  const [err, setErr] = useState<Record<string, string>>({});
  const cur = list.find((j) => j.name === open);
  const upd = (name: string, fn: (j: Joiner) => Joiner) => setList(list.map((j) => (j.name === name ? fn(j) : j)));
  const toggle = (i: number) => upd(cur!.name, (j) => { const tasks = j.tasks.map((t, k) => (k === i ? { ...t, done: !t.done } : t)); const d = tasks.filter((t) => t.done).length; return { ...j, tasks, stage: d === 12 ? 'Completed' : d >= 9 ? 'First week' : d >= 5 && j.stage !== 'Pre-joining' ? j.stage : j.stage }; });
  const kit = (n: string) => openPayment({ title: `Send welcome kit to ${n}`, subtitle: 'Branded hamper delivered before day 1', amount: 1499, purpose: `Welcome kit - ${n}`, lines: [{ label: 'Hamper', value: 'Budgetree welcome box' }, { label: 'Delivery', value: '2-3 days' }],
    onSuccess: () => { upd(n, (j) => ({ ...j, tasks: j.tasks.map((t) => (t.t.startsWith('Welcome kit') ? { ...t, done: true } : t)) })); toast.success('Welcome kit dispatched 🎁'); } });
  const save = () => {
    const e: Record<string, string> = {};
    const n = V.name(f.name); if (n) e.name = n;
    if (f.role.trim().length < 2) e.role = 'Job title is required';
    const d = V.notPast('Joining date')(f.date); if (d) e.date = d;
    setErr(e); if (Object.keys(e).length) return;
    setList([{ name: f.name.trim(), role: f.role.trim(), date: new Date(f.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }), stage: 'Pre-joining', tasks: TASKS(0) }, ...list]);
    toast.success(`Onboarding started for ${f.name.trim()}`, { description: 'Offer letter and document checklist sent' }); setF({ name: '', role: '', date: '' }); setAdd(false);
  };
  return (
    <div>
      <PageHeader title="Onboarding" sub={`${list.filter((j) => j.stage !== 'Completed').length} joiners in progress`} actions={<Button icon={Plus} onClick={() => setAdd(true)}>Start onboarding</Button>} />
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat i={0} label="Joining this month" num={list.filter((j) => j.stage === 'Pre-joining' || j.date === 'Today').length} sub="1 joined today" icon={UserPlus} />
        <Stat i={1} label="Documents pending" num={list.reduce((a, j) => a + j.tasks.filter((t) => !t.done && t.sec === 'Before joining').length, 0)} sub="Across joiners" icon={FileText} tone="warn" />
        <Stat i={2} label="Assets to issue" num={list.filter((j) => !j.tasks[5].done).length} sub="Laptops & ID cards" icon={Briefcase} tone="info" />
        <Stat i={3} label="Completed" num={list.filter((j) => j.stage === 'Completed').length} sub="Last 90 days" icon={CheckCircle2} tone="vio" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {STAGES.map((st, si) => {
          const js = list.filter((j) => j.stage === st);
          return (
            <motion.div key={st} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: si * 0.06 }} className="rounded-2xl border border-line2 bg-soft p-3">
              <div className="mb-3 flex items-center gap-2 px-1"><span className="text-[14px] font-bold">{st}</span><span className="rounded-full border border-line bg-white px-2 text-[11px] font-bold">{js.length}</span></div>
              <div className="space-y-3">
                <AnimatePresence>
                  {js.map((j) => {
                    const d = j.tasks.filter((t) => t.done).length;
                    return (
                      <motion.button layout key={j.name} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} whileHover={{ y: -3 }} onClick={() => setOpen(j.name)} className="w-full rounded-xl border border-line bg-white p-3.5 text-left shadow-card transition hover:shadow-pop">
                        <div className="flex items-center gap-2.5"><Avatar name={j.name} size={36} /><div className="min-w-0 flex-1"><div className="truncate text-[13px] font-bold">{j.name}</div><div className="truncate text-[11px] text-muted">{j.role}</div></div><ChevronRight className="h-4 w-4 text-muted" /></div>
                        <div className="mt-3 flex items-center gap-1.5 text-xs text-body"><Calendar className="h-3.5 w-3.5 text-muted" />{j.date === 'Today' ? 'Joined today' : `Joins ${j.date}`}</div>
                        <Progress className="mt-3" value={(d / 12) * 100} /><div className="mt-1.5 flex justify-between text-[11px]"><span className="text-muted">{d}/12 tasks</span><b className="text-brand-700">{Math.round((d / 12) * 100)}%</b></div>
                      </motion.button>
                    );
                  })}
                </AnimatePresence>
              </div>
            </motion.div>
          );
        })}
      </div>
      <Drawer open={!!cur} onClose={() => setOpen(null)} width={520} title={cur?.name} sub={cur && `${cur.role} · ${cur.date === 'Today' ? 'Joined today' : 'Joins ' + cur.date}`}>
        {cur && (
          <div>
            <Progress value={(cur.tasks.filter((t) => t.done).length / 12) * 100} /><div className="mt-1 text-xs text-muted">{cur.tasks.filter((t) => t.done).length} of 12 tasks done</div>
            {['Before joining', 'Day 1', 'First week'].map((sec) => (
              <div key={sec} className="mt-5"><div className="mb-2 text-[11px] font-bold uppercase text-muted">{sec}</div>
                {cur.tasks.map((t, i) => t.sec === sec && (
                  <motion.div layout key={t.t} className={cn('mb-2 flex items-center gap-3 rounded-xl border p-3 transition', t.done ? 'border-brand-200 bg-brand-50' : 'border-line')}>
                    <Check on={t.done} onChange={() => toggle(i)} /><span className={cn('flex-1 text-[13px]', t.done && 'text-muted line-through')}>{t.t}</span><span className="text-[11px] text-muted">{t.own}</span>
                    {t.t.startsWith('Welcome kit') && !t.done && <Button size="sm" kind="ghost" icon={Gift} onClick={() => kit(cur.name)}>Send ₹1,499</Button>}
                  </motion.div>
                ))}
              </div>
            ))}
            <div className="mt-5 flex gap-2.5">
              <Button kind="secondary" className="flex-1" icon={Send} onClick={() => toast.success(`Reminder sent to ${cur.name}`)}>Send reminder</Button>
              <Button className="flex-1" onClick={() => { upd(cur.name, (j) => ({ ...j, stage: STAGES[Math.min(3, STAGES.indexOf(j.stage) + 1)] })); toast.success('Moved to next stage'); }} disabled={cur.stage === 'Completed'}>Move to next stage</Button>
            </div>
          </div>
        )}
      </Drawer>
      <Modal open={add} onClose={() => setAdd(false)} width={480} title="Start onboarding" sub="Creates a checklist and sends the offer pack">
        <div className="space-y-4 p-6">
          <Field label="Candidate name" req error={err.name}><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Full name" /></Field>
          <Field label="Job title" req error={err.role}><Input value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })} placeholder="e.g. Sales Executive" /></Field>
          <Field label="Joining date" req error={err.date}><Input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
          <Field label="Checklist template"><Select value="Standard (12 tasks)" options={['Standard (12 tasks)', 'Intern (8 tasks)', 'Sales (14 tasks)']} /></Field>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setAdd(false)}>Cancel</Button><Button onClick={save}>Start</Button></div>
        </div>
      </Modal>
    </div>
  );
}
