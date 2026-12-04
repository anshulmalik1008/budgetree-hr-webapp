'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LifeBuoy, Clock, CheckCircle2, AlertCircle, Plus, Send } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { AppRequests } from '@/components/engage/app-requests';
import { Button, Stat, Badge, Person as PersonCell, Chips, Modal, Field, Input, Select, Drawer, Avatar } from '@/components/ui';
import { DataTable } from '@/components/table';
import { useApp } from '@/lib/store';

type T = { id: string; who: string; subject: string; cat: string; pri: string; status: string; date: string; msgs: { from: string; text: string }[] };
const SEED: T[] = [
  { id: 'HD-418', who: 'Riya Sen', subject: 'Payslip for October not visible in app', cat: 'Payroll', pri: 'High', status: 'Open', date: '30 Nov', msgs: [{ from: 'Riya Sen', text: 'I cannot see my October payslip in the app. Please help.' }] },
  { id: 'HD-417', who: 'Dev Sharma', subject: 'Laptop battery draining fast', cat: 'IT', pri: 'Medium', status: 'In progress', date: '29 Nov', msgs: [{ from: 'Dev Sharma', text: 'Battery lasts only 1 hour.' }, { from: 'Anshul Malik', text: 'Replacement ordered, will reach Wednesday.' }] },
  { id: 'HD-416', who: 'Meera Iyer', subject: 'Update bank account details', cat: 'HR', pri: 'Low', status: 'Open', date: '28 Nov', msgs: [{ from: 'Meera Iyer', text: 'I have moved to a new bank, need to update account.' }] },
  { id: 'HD-414', who: 'Kabir Sethi', subject: 'Access card not working at gate 2', cat: 'Admin', pri: 'Medium', status: 'Resolved', date: '25 Nov', msgs: [{ from: 'Kabir Sethi', text: 'Card does not open gate 2.' }, { from: 'Anshul Malik', text: 'Re-enrolled your card. Should work now.' }] },
];
export default function Helpdesk() {
  const s = useApp();
  const [list, setList] = useState(SEED);
  const [filter, setFilter] = useState('All');
  const [open, setOpen] = useState<T | null>(null);
  const [reply, setReply] = useState('');
  const [add, setAdd] = useState(false);
  const [f, setF] = useState({ who: s.people[0].name, subject: '', cat: 'HR', pri: 'Medium', text: '' });
  const [err, setErr] = useState<Record<string, string>>({});
  const upd = (id: string, patch: Partial<T>) => { const n = list.map((t) => (t.id === id ? { ...t, ...patch } : t)); setList(n); setOpen(n.find((t) => t.id === id) || null); };
  const create = () => {
    const e: Record<string, string> = {};
    if (f.subject.trim().length < 8) e.subject = 'Subject must be at least 8 characters';
    if (f.text.trim().length < 15) e.text = 'Describe the issue in at least 15 characters';
    setErr(e); if (Object.keys(e).length) return;
    const t = { id: 'HD-' + (419 + list.length - SEED.length), who: f.who, subject: f.subject.trim(), cat: f.cat, pri: f.pri, status: 'Open', date: '01 Dec', msgs: [{ from: f.who, text: f.text.trim() }] };
    setList([t, ...list]); toast.success(`Ticket ${t.id} created`); setAdd(false); setF({ ...f, subject: '', text: '' });
  };
  const cnt = (st: string) => list.filter((t) => t.status === st).length;
  return (
    <div>
      <PageHeader title="Helpdesk" sub="Employee tickets for HR, payroll, IT and admin" actions={<Button icon={Plus} onClick={() => { setErr({}); setAdd(true); }}>New ticket</Button>} />
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat i={0} label="Open" num={cnt('Open')} sub="Awaiting reply" icon={AlertCircle} tone="warn" />
        <Stat i={1} label="In progress" num={cnt('In progress')} sub="Being worked on" icon={Clock} tone="info" />
        <Stat i={2} label="Resolved" num={cnt('Resolved')} sub="This month" icon={CheckCircle2} />
        <Stat i={3} label="Avg first reply" value="2.4 hrs" sub="SLA 4 hrs" icon={LifeBuoy} tone="vio" />
      </div>
      <AppRequests tickets />
      <div className="mb-3"><Chips items={['All', 'Open', 'In progress', 'Resolved']} value={filter} onChange={setFilter} /></div>
      <DataTable rows={list.filter((t) => filter === 'All' || t.status === filter)} onRowClick={(t: T) => setOpen(t)} cols={[
        { key: 'id', header: 'Ticket', render: (t: T) => <b className="text-ink">{t.id}</b> }, { key: 'subject', header: 'Subject' }, { key: 'who', header: 'Raised by', render: (t: T) => <PersonCell name={t.who} /> },
        { key: 'cat', header: 'Category' }, { key: 'pri', header: 'Priority', render: (t: T) => <Badge tone={t.pri === 'High' ? 'bad' : t.pri === 'Medium' ? 'warn' : 'neu'}>{t.pri}</Badge> },
        { key: 'status', header: 'Status', render: (t: T) => <Badge tone={t.status === 'Resolved' ? 'ok' : t.status === 'Open' ? 'warn' : 'info'}>{t.status}</Badge> }, { key: 'date', header: 'Raised' },
      ]} />
      <Drawer open={!!open} onClose={() => setOpen(null)} title={open?.subject || ''} sub={open ? `${open.id} · ${open.cat} · ${open.pri} priority` : ''} width={500}>
        {open && <div className="flex h-full flex-col p-6">
          <div className="mb-4 flex items-center gap-2"><span className="text-[13px] font-semibold">Status</span><Select value={open.status} onChange={(v) => { upd(open.id, { status: v }); toast.success(`Marked ${v.toLowerCase()}`); }} options={['Open', 'In progress', 'Resolved']} className="w-40" /></div>
          <div className="flex-1 space-y-3"><AnimatePresence>{open.msgs.map((m, i) => <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-2 ${m.from === 'Anshul Malik' ? 'flex-row-reverse' : ''}`}><Avatar name={m.from} size={30} /><div className={`max-w-[75%] rounded-2xl px-3.5 py-2.5 text-[13px] ${m.from === 'Anshul Malik' ? 'bg-brand-700 text-white' : 'bg-soft'}`}>{m.text}</div></motion.div>)}</AnimatePresence></div>
          {open.status !== 'Resolved' && <div className="mt-4 flex gap-2"><Input value={reply} onChange={(e) => setReply(e.target.value.slice(0, 300))} placeholder="Type a reply" onKeyDown={(e) => e.key === 'Enter' && (document.getElementById('hd-send') as HTMLButtonElement)?.click()} /><Button id="hd-send" icon={Send} onClick={() => { if (reply.trim().length < 2) return toast.error('Reply cannot be empty'); upd(open.id, { msgs: [...open.msgs, { from: 'Anshul Malik', text: reply.trim() }], status: open.status === 'Open' ? 'In progress' : open.status }); setReply(''); }}>Send</Button></div>}
        </div>}
      </Drawer>
      <Modal open={add} onClose={() => setAdd(false)} width={520} title="New ticket">
        <div className="grid gap-4 p-6 sm:grid-cols-2">
          <Field label="Raised by" req><Select value={f.who} onChange={(v) => setF({ ...f, who: v })} options={s.people.map((p) => p.name)} /></Field>
          <Field label="Category" req><Select value={f.cat} onChange={(v) => setF({ ...f, cat: v })} options={['HR', 'Payroll', 'IT', 'Admin', 'Finance']} /></Field>
          <div className="sm:col-span-2"><Field label="Subject" req error={err.subject}><Input value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value.slice(0, 80) })} /></Field></div>
          <Field label="Priority"><Select value={f.pri} onChange={(v) => setF({ ...f, pri: v })} options={['Low', 'Medium', 'High']} /></Field><div />
          <div className="sm:col-span-2"><Field label="Description" req error={err.text}><textarea rows={4} value={f.text} onChange={(e) => setF({ ...f, text: e.target.value.slice(0, 500) })} className="w-full rounded-[10px] border border-line p-3 text-[13px] outline-none focus:border-brand-500" /></Field></div>
          <div className="flex justify-end gap-2.5 sm:col-span-2"><Button kind="secondary" onClick={() => setAdd(false)}>Cancel</Button><Button onClick={create}>Create ticket</Button></div>
        </div>
      </Modal>
    </div>
  );
}
