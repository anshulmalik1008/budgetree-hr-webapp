'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Inbox, CalendarDays, CheckCircle2, IndianRupee, Plus, FileText, Check as CheckI } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { AppRequests } from '@/components/engage/app-requests';
import { Avatar, Button, Card, Stat, Badge, toneOf, LineTabs, Modal, Field, Input, Select, Empty } from '@/components/ui';
import { useApp } from '@/lib/store';
import { LEAVE_REQUESTS } from '@/lib/data';

export default function Leave() {
  const s = useApp();
  const [tab, setTab] = useState('Pending');
  const [apply, setApply] = useState(false);
  const [extra, setExtra] = useState<typeof LEAVE_REQUESTS>([]);
  const [f, setF] = useState({ who: s.people[0].name, type: 'Casual leave', from: '', to: '', reason: '' });
  const [err, setErr] = useState<Record<string, string>>({});
  const all = [...extra, ...LEAVE_REQUESTS];
  const st = (id: string) => s.leaveStatus[id] || 'Pending';
  const list = all.filter((l) => (tab === 'Pending' ? st(l.id) === 'Pending' : st(l.id) === tab));
  const days = f.from && f.to ? Math.round((+new Date(f.to) - +new Date(f.from)) / 864e5) + 1 : 0;
  const submit = () => {
    const e: Record<string, string> = {};
    if (!f.from) e.from = 'Start date is required';
    if (!f.to) e.to = 'End date is required';
    else if (days < 1) e.to = 'End date must be on or after start date';
    else if (days > 30) e.to = 'Maximum 30 days in one request';
    if (f.reason.trim().length < 5) e.reason = 'Reason must be at least 5 characters';
    if (f.type === 'Casual leave' && days > 4.5) e.to = 'Only 4.5 casual leaves left';
    setErr(e); if (Object.keys(e).length) return;
    const id = 'LR-' + Date.now();
    const fmt = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    setExtra([{ id, who: f.who, type: f.type, dates: days === 1 ? fmt(f.from) : `${fmt(f.from)} - ${fmt(f.to)}`, days, reason: f.reason.trim(), level: 'Level 1 of 2' }, ...extra]);
    s.setStatus('leaveStatus', id, 'Pending');
    toast.success(`Leave applied for ${f.who} (${days} day${days > 1 ? 's' : ''})`); setApply(false); setF({ ...f, from: '', to: '', reason: '' });
  };
  return (
    <div>
      <PageHeader title="Leave Management" sub="Requests, balances and policies" actions={<><Button kind="secondary" icon={FileText} onClick={() => toast('Leave policy: Casual 8, Sick 8, Privileged 15 per year')}>Leave policies</Button><Button icon={Plus} onClick={() => setApply(true)}>Apply on behalf</Button></>} />
      <AppRequests kinds={['leave', 'regularize']} />
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat i={0} label="Pending requests" num={all.filter((l) => st(l.id) === 'Pending').length} sub="Oldest 2 days ago" icon={Inbox} tone="warn" />
        <Stat i={1} label="On leave today" num={1} sub="Dev Sharma (sick)" icon={CalendarDays} />
        <Stat i={2} label="Approved this month" num={11 + all.filter((l) => st(l.id) === 'Approved').length} sub="18.5 days" icon={CheckCircle2} tone="info" />
        <Stat i={3} label="Unpaid leaves" num={3} sub="Deducted in payroll" icon={IndianRupee} tone="bad" />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.7fr_1fr]">
        <Card title="Leave requests">
          <LineTabs id="lv" tabs={['Pending', 'Approved', 'Rejected']} value={tab} onChange={setTab} counts={{ Pending: all.filter((l) => st(l.id) === 'Pending').length }} />
          <div className="mt-4 space-y-3">
            <AnimatePresence mode="popLayout">
              {list.length === 0 && <Empty icon={CheckCircle2} title={`No ${tab.toLowerCase()} requests`} />}
              {list.map((l) => (
                <motion.div layout key={l.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40, transition: { duration: 0.2 } }} className="flex flex-wrap items-center gap-3 rounded-xl border border-line p-4">
                  <Avatar name={l.who} size={42} />
                  <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><b className="text-[14px]">{l.who}</b><Badge tone="info">{l.type}</Badge></div><div className="mt-0.5 text-xs font-semibold text-body">{l.dates} · {l.days} day{l.days > 1 ? 's' : ''}</div><div className="text-xs text-muted">{l.reason}</div></div>
                  {st(l.id) === 'Pending' ? <><Button size="sm" kind="secondary" onClick={() => { s.setStatus('leaveStatus', l.id, 'Rejected'); toast('Leave rejected'); }}>Reject</Button><Button size="sm" icon={CheckI} onClick={() => { s.setStatus('leaveStatus', l.id, 'Approved'); toast.success(`Leave approved for ${l.who}`); }}>Approve</Button></> : <Badge tone={toneOf(st(l.id))}>{st(l.id)}</Badge>}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </Card>
        <Card title="Who's out" sub="This week" delay={0.05}>
          {[['Sara Khan', 'Thu - Fri', 'Casual'], ['Dev Sharma', 'Today', 'Sick'], ['Meera Iyer', 'Wed', 'Half day'], ['Kabir Sethi', 'Fri', 'WFH']].map(([n, d, k]) => (
            <div key={n} className="flex items-center gap-3 border-b border-line2 py-2.5 last:border-0"><Avatar name={n} size={34} /><div className="flex-1"><div className="text-[13px] font-semibold">{n}</div><div className="text-xs text-muted">{d}</div></div><Badge tone={k === 'Sick' ? 'bad' : 'info'}>{k}</Badge></div>
          ))}
          <div className="mt-4 mb-2 text-sm font-bold">Leave types</div>
          {[['Casual leave', '8 / yr', 'bg-brand-700'], ['Sick leave', '8 / yr', 'bg-red-600'], ['Privileged leave', '15 / yr', 'bg-blue-600'], ['Comp off', 'On approval', 'bg-teal-600'], ['Unpaid leave', 'Unlimited', 'bg-muted']].map(([a, b, c]) => (
            <div key={a} className="flex items-center gap-2 py-1.5 text-[13px]"><span className={`h-2.5 w-2.5 rounded-full ${c}`} /><span className="flex-1">{a}</span><b>{b}</b></div>
          ))}
        </Card>
      </div>
      <Modal open={apply} onClose={() => setApply(false)} width={520} title="Apply leave on behalf" sub="The employee is notified on the app">
        <div className="grid gap-4 p-6 sm:grid-cols-2">
          <Field label="Employee" req><Select value={f.who} onChange={(v) => setF({ ...f, who: v })} options={s.people.map((p) => p.name)} /></Field>
          <Field label="Leave type" req><Select value={f.type} onChange={(v) => setF({ ...f, type: v })} options={['Casual leave', 'Sick leave', 'Privileged leave', 'Comp off', 'Unpaid leave']} /></Field>
          <Field label="From" req error={err.from}><Input type="date" value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} /></Field>
          <Field label="To" req error={err.to} hint={days > 0 ? `${days} day${days > 1 ? 's' : ''}` : undefined}><Input type="date" value={f.to} min={f.from} onChange={(e) => setF({ ...f, to: e.target.value })} /></Field>
          <div className="sm:col-span-2"><Field label="Reason" req error={err.reason}><Input value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value.slice(0, 120) })} placeholder="e.g. Family function" /></Field></div>
          <div className="flex justify-end gap-2.5 sm:col-span-2"><Button kind="secondary" onClick={() => setApply(false)}>Cancel</Button><Button onClick={submit}>Apply leave</Button></div>
        </div>
      </Modal>
    </div>
  );
}
