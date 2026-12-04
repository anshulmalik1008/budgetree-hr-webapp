'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, Users, CheckCircle2, AlertTriangle, Plus, Download, BookOpen } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Stat, Badge, Modal, Field, Input, Select, Check, Avatar, Progress, Chips, Person as PersonCell, LineTabs } from '@/components/ui';
import { DataTable } from '@/components/table';
import { useApp } from '@/lib/store';
import { downloadText } from '@/lib/download';

type Course = { id: string; title: string; cat: string; hrs: number; mandatory: boolean };
type Asg = { id: string; course: string; who: string; due: string; progress: number };
const C0: Course[] = [{ id: 'T-1', title: 'POSH awareness', cat: 'Compliance', hrs: 1, mandatory: true }, { id: 'T-2', title: 'Information security basics (ISO 27001)', cat: 'Compliance', hrs: 2, mandatory: true }, { id: 'T-3', title: 'Consultative selling', cat: 'Sales', hrs: 6, mandatory: false }, { id: 'T-4', title: 'People manager essentials', cat: 'Leadership', hrs: 8, mandatory: false }, { id: 'T-5', title: 'Payout APIs deep dive', cat: 'Product', hrs: 4, mandatory: false }];
const A0: Asg[] = [{ id: 'A1', course: 'T-1', who: 'Rohan Gupta', due: '15 Dec 2026', progress: 40 }, { id: 'A2', course: 'T-2', who: 'Karan Malhotra', due: '10 Dec 2026', progress: 0 }, { id: 'A3', course: 'T-2', who: 'Meera Iyer', due: '10 Dec 2026', progress: 100 }, { id: 'A4', course: 'T-3', who: 'Ishita Rao', due: '20 Dec 2026', progress: 70 }, { id: 'A5', course: 'T-4', who: 'Kabir Sethi', due: '31 Dec 2026', progress: 55 }, { id: 'A6', course: 'T-1', who: 'Riya Sen', due: '15 Dec 2026', progress: 100 }];
export default function Training() {
  const people = useApp((s) => s.people).filter((p) => p.status !== 'Inactive');
  const [tab, setTab] = useState('Assignments'); const [courses, setCourses] = useState(C0); const [asg, setAsg] = useState(A0);
  const [add, setAdd] = useState<any>(null); const [aErr, setAErr] = useState<Record<string, string>>({});
  const [assign, setAssign] = useState<any>(null); const [sErr, setSErr] = useState<Record<string, string>>({});
  const title = (id: string) => courses.find((c) => c.id === id)?.title || '';
  const overdue = (a: Asg) => a.progress < 100 && new Date(a.due) < new Date('2026-12-04');
  return (
    <div>
      <PageHeader title="Training & learning" sub="Courses, mandatory training and completion tracking" actions={<><Button kind="secondary" icon={BookOpen} onClick={() => { setAErr({}); setAdd({ title: '', cat: 'Compliance', hrs: '1', mandatory: false }); }}>New course</Button><Button icon={Plus} onClick={() => { setSErr({}); setAssign({ course: courses[0].id, who: [], due: '' }); }}>Assign training</Button></>} />
      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat i={0} label="Courses" num={courses.length} sub={`${courses.filter((c) => c.mandatory).length} mandatory`} icon={GraduationCap} />
        <Stat i={1} label="Assigned" num={asg.length} sub="Across staff" icon={Users} tone="info" />
        <Stat i={2} label="Completed" num={asg.filter((a) => a.progress === 100).length} sub={`${Math.round((asg.filter((a) => a.progress === 100).length / asg.length) * 100)}% completion`} icon={CheckCircle2} tone="vio" />
        <Stat i={3} label="Mandatory pending" num={asg.filter((a) => a.progress < 100 && courses.find((c) => c.id === a.course)?.mandatory).length} sub="Compliance risk" icon={AlertTriangle} tone="warn" />
      </div>
      <LineTabs id="tr" tabs={['Assignments', 'Course library']} value={tab} onChange={setTab} />
      <div className="mt-5">
        {tab === 'Assignments' && <DataTable rows={asg} cols={[{ key: 'who', header: 'Employee', render: (a: Asg) => <PersonCell name={a.who} /> }, { key: 'course', header: 'Course', render: (a: Asg) => title(a.course) }, { key: 'due', header: 'Due' },
          { key: 'progress', header: 'Progress', render: (a: Asg) => <div className="w-36"><div className="mb-1 text-[11px] text-muted">{a.progress}%</div><Progress value={a.progress} /></div>, sort: (a: Asg) => a.progress },
          { key: 's', header: 'Status', render: (a: Asg) => <Badge tone={a.progress === 100 ? 'ok' : overdue(a) ? 'bad' : 'warn'}>{a.progress === 100 ? 'Completed' : overdue(a) ? 'Overdue' : 'In progress'}</Badge> },
          { key: 'x', header: '', render: (a: Asg) => a.progress === 100 ? <Button size="sm" kind="secondary" icon={Download} onClick={() => downloadText(`certificate-${a.who.replace(/\s+/g, '-')}.txt`, `CERTIFICATE OF COMPLETION\n\nThis certifies that ${a.who} has completed\n"${title(a.course)}"\non 04 December 2026.\n\nBudgetree Technology Pvt. Ltd.`)}>Certificate</Button> : <div className="flex gap-1"><Button size="sm" kind="secondary" onClick={() => toast.success(`Reminder sent to ${a.who}`)}>Remind</Button><Button size="sm" onClick={() => { setAsg(asg.map((x) => (x.id === a.id ? { ...x, progress: 100 } : x))); toast.success('Marked complete'); }}>Mark done</Button></div> }]} />}
        {tab === 'Course library' && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{courses.map((c, i) => (
          <motion.div key={c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="rounded-3xl border border-line/80 bg-white p-5 shadow-card">
            <div className="flex items-start justify-between"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-soft text-gold"><GraduationCap className="h-5 w-5" /></span>{c.mandatory && <Badge tone="bad">Mandatory</Badge>}</div>
            <div className="mt-3 font-bold text-ink">{c.title}</div><div className="text-xs text-muted">{c.cat} · {c.hrs} hr{c.hrs > 1 ? 's' : ''}</div>
            <div className="mt-3 flex -space-x-2">{asg.filter((a) => a.course === c.id).map((a) => <Avatar key={a.id} name={a.who} size={26} className="ring-2 ring-white" />)}</div>
          </motion.div>))}</div>}
      </div>
      <Modal open={!!add} onClose={() => setAdd(null)} width={480} title="New course">
        {add && <div className="grid gap-4 p-6 sm:grid-cols-2"><div className="sm:col-span-2"><Field label="Course title" req error={aErr.title}><Input value={add.title} onChange={(ev) => setAdd({ ...add, title: ev.target.value.slice(0, 60) })} /></Field></div>
          <Field label="Category"><Select value={add.cat} onChange={(v) => setAdd({ ...add, cat: v })} options={['Compliance', 'Sales', 'Leadership', 'Product', 'Technical', 'Soft skills']} /></Field>
          <Field label="Duration (hours)" req error={aErr.hrs}><Input value={add.hrs} onChange={(ev) => setAdd({ ...add, hrs: ev.target.value.replace(/\D/g, '').slice(0, 3) })} /></Field>
          <label className="flex items-center gap-2 text-[13px] sm:col-span-2"><Check on={add.mandatory} onChange={(v) => setAdd({ ...add, mandatory: v })} />Mandatory for everyone</label>
          <div className="flex justify-end gap-2.5 sm:col-span-2"><Button kind="secondary" onClick={() => setAdd(null)}>Cancel</Button><Button onClick={() => { const x: Record<string, string> = {}; if (add.title.trim().length < 4) x.title = 'Title is required'; else if (courses.some((c) => c.title.toLowerCase() === add.title.trim().toLowerCase())) x.title = 'Course already exists'; const h = Number(add.hrs); if (!h || h > 200) x.hrs = '1 - 200 hours'; setAErr(x); if (Object.keys(x).length) return; const id = 'T-' + Date.now(); setCourses([...courses, { id, title: add.title.trim(), cat: add.cat, hrs: h, mandatory: add.mandatory }]); if (add.mandatory) setAsg([...people.map((p, k) => ({ id: id + k, course: id, who: p.name, due: '31 Dec 2026', progress: 0 })), ...asg]); toast.success(add.mandatory ? `Course added and assigned to ${people.length} people` : 'Course added'); setAdd(null); }}>Save</Button></div></div>}
      </Modal>
      <Modal open={!!assign} onClose={() => setAssign(null)} width={520} title="Assign training">
        {assign && <div className="space-y-4 p-6"><Field label="Course"><Select value={title(assign.course)} onChange={(v) => setAssign({ ...assign, course: courses.find((c) => c.title === v)!.id })} options={courses.map((c) => c.title)} /></Field>
          <Field label={`People (${assign.who.length})`} req error={sErr.who}><div className="mb-2"><Chips items={['Select all', 'Clear']} value="" onChange={(v) => setAssign({ ...assign, who: v === 'Clear' ? [] : people.map((p) => p.name) })} /></div><div className="grid max-h-48 gap-1 overflow-y-auto sm:grid-cols-2">{people.map((p) => <label key={p.id} className="flex cursor-pointer items-center gap-2 rounded-xl p-1.5 hover:bg-soft"><Check on={assign.who.includes(p.name)} onChange={(v) => setAssign({ ...assign, who: v ? [...assign.who, p.name] : assign.who.filter((w: string) => w !== p.name) })} /><Avatar name={p.name} size={24} /><span className="text-[13px]">{p.name}</span></label>)}</div></Field>
          <Field label="Due date" req error={sErr.due}><Input type="date" min="2026-12-05" value={assign.due} onChange={(ev) => setAssign({ ...assign, due: ev.target.value })} /></Field>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setAssign(null)}>Cancel</Button><Button onClick={() => { const x: Record<string, string> = {}; if (!assign.who.length) x.who = 'Pick at least one person'; const dup = assign.who.filter((w: string) => asg.some((a) => a.who === w && a.course === assign.course)); if (dup.length) x.who = `${dup.join(', ')} already ${dup.length > 1 ? 'have' : 'has'} this course`; if (!assign.due || new Date(assign.due) <= new Date('2026-12-04')) x.due = 'Pick a future due date'; setSErr(x); if (Object.keys(x).length) return; const due = new Date(assign.due).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); setAsg([...assign.who.map((w: string, k: number) => ({ id: 'A' + Date.now() + k, course: assign.course, who: w, due, progress: 0 })), ...asg]); toast.success(`Assigned to ${assign.who.length} people`, { description: 'They will see it in the app' }); setAssign(null); }}>Assign</Button></div></div>}
      </Modal>
    </div>
  );
}
