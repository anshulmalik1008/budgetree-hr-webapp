'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Activity, Inbox, Timer, AlertTriangle, Wallet, ShieldCheck, Download, Bell, ArrowRight, UserCheck } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Card, Stat, Badge, Chips, Avatar, SearchBox, Progress } from '@/components/ui';
import { DataTable } from '@/components/table';
import { Bars } from '@/components/charts';
import { useApp } from '@/lib/store';
import { useEngage } from '@/lib/engage';
import { LEAVE_REQUESTS, CLAIMS, REGULARIZATIONS, ADVANCE_REQUESTS, PUNCHES, inr, payrollRow } from '@/lib/data';
import { downloadCSV } from '@/lib/download';
import { audit } from '@/lib/audit';

export default function HRMonitor() {
  const s = useApp(); const e = useEngage();
  const [role, setRole] = useState('All'); const [q, setQ] = useState('');
  const pend = (o: Record<string, string>) => Object.values(o).filter((v) => v === 'Pending').length;
  const queue = [
    ...LEAVE_REQUESTS.filter((l) => s.leaveStatus[l.id] === 'Pending').map((l, i) => ({ id: l.id, type: 'Leave', who: l.who, detail: `${l.type} · ${l.dates}`, age: [3, 1, 2, 0][i % 4] })),
    ...CLAIMS.filter((c) => s.claimStatus[c.id] === 'Pending').map((c, i) => ({ id: c.id, type: 'Claim', who: c.who, detail: `${c.cat} · ${inr(c.amount)}`, age: [4, 2, 1, 3, 0, 5, 1, 2][i % 8] })),
    ...REGULARIZATIONS.filter((r) => s.regStatus[r.id] === 'Pending').map((r, i) => ({ id: r.id, type: 'Regularisation', who: r.who, detail: r.date, age: [1, 2, 0, 3, 1][i % 5] })),
    ...ADVANCE_REQUESTS.filter((a) => s.advStatus[a.id] === 'Pending').map((a, i) => ({ id: a.id, type: 'Advance', who: a.who, detail: inr(a.amount), age: [2, 1][i % 2] })),
    ...e.empReqs.filter((r) => r.status === 'Pending').map((r) => ({ id: r.id, type: r.kind === 'ticket' ? 'Ticket' : r.kind[0].toUpperCase() + r.kind.slice(1), who: r.who, detail: r.title, age: 0 })),
  ].sort((a, b) => b.age - a.age);
  const breaches = queue.filter((x) => x.age >= 2).length;
  const log = e.audit.filter((a) => (role === 'All' || a.role === role) && (a.action + a.detail + a.by).toLowerCase().includes(q.toLowerCase()));
  const active = s.people.filter((p) => p.status !== 'Inactive');
  const payroll = active.filter((p) => p.ctc > 0).reduce((a, p) => a + payrollRow(p).net, 0);
  const byDay = useMemo(() => ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Today'].map((d, i) => ({ name: d, v: [14, 9, 17, 12, 11, 3, e.audit.filter((a) => a.at.startsWith('04 Dec')).length][i] })), [e.audit]);
  return (
    <div>
      <PageHeader title="HR monitor" sub="How the HR team is doing - queues, turnaround, payroll and every action taken" actions={<Button kind="secondary" icon={Download} onClick={() => downloadCSV('hr-audit-log', [['When', 'By', 'Role', 'Action', 'Detail'], ...e.audit.map((a) => [a.at, a.by, a.role, a.action, a.detail])])}>Export audit log</Button>} />
      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat i={0} label="Waiting with HR" num={queue.length} sub={`${pend(s.leaveStatus)} leave · ${pend(s.claimStatus)} claims`} icon={Inbox} tone="warn" />
        <Stat i={1} label="Over 48 hours" num={breaches} sub="SLA breaches" icon={AlertTriangle} tone="bad" />
        <Stat i={2} label="Avg turnaround" value="9.4 hrs" sub="Target under 24 hrs" icon={Timer} />
        <Stat i={3} label="HR actions today" num={e.audit.filter((a) => a.at.startsWith('04 Dec') && a.role === 'HR').length} sub="Recorded in audit log" icon={Activity} tone="info" />
      </div>
      <div className="mb-6 grid gap-6 xl:grid-cols-3">
        <Card title="Today at a glance" className="xl:col-span-1">
          {[[UserCheck, 'Attendance', `${Object.keys(PUNCHES).length} of ${active.length} punched in`, '/hr/attendance', (Object.keys(PUNCHES).length / active.length) * 100], [Wallet, 'November payroll', `${inr(payroll)} · ${s.payroll[active[0].id]?.paid ? 'Paid' : 'Not paid yet'}`, '/hr/payroll', s.payroll[active[0].id]?.finalized ? 70 : 35], [ShieldCheck, 'Compliance', 'TDS due 7 Dec · PF due 15 Dec', '/hr/compliance', 60]].map(([I, t, d, h, p]: any) => (
            <Link key={t} href={h} className="group block rounded-2xl p-3 transition hover:bg-soft"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><I className="h-4 w-4" /></span><div className="min-w-0 flex-1"><div className="text-[13px] font-bold">{t}</div><div className="truncate text-xs text-muted">{d}</div></div><ArrowRight className="h-4 w-4 text-muted transition group-hover:translate-x-1" /></div><Progress value={p} className="mt-2" /></Link>))}
        </Card>
        <Card title="HR activity" sub="Actions per day" className="xl:col-span-2"><Bars h={200} data={byDay} /></Card>
      </div>
      <Card title="Waiting with HR" sub="Oldest first" right={<Button size="sm" kind="secondary" icon={Bell} onClick={() => { audit('Nudged HR', `${queue.length} pending items`); toast.success('Reminder sent to the HR team', { description: `${breaches} items are past 48 hours` }); }}>Nudge HR</Button>} pad={false} className="mb-6">
        <DataTable rows={queue.map((x) => ({ ...x, id: x.id + x.type }))} pageSize={8} empty="Nothing is waiting with HR" cols={[
          { key: 'type', header: 'Type', render: (x: any) => <Badge tone="neu">{x.type}</Badge> }, { key: 'who', header: 'Employee', render: (x: any) => <div className="flex items-center gap-2"><Avatar name={x.who} size={26} /><span className="text-[13px] font-semibold">{x.who}</span></div> },
          { key: 'detail', header: 'Detail' }, { key: 'age', header: 'Waiting', render: (x: any) => <Badge tone={x.age >= 2 ? 'bad' : x.age === 1 ? 'warn' : 'ok'}>{x.age === 0 ? 'Today' : `${x.age} day${x.age > 1 ? 's' : ''}`}</Badge>, sort: (x: any) => x.age },
        ]} />
      </Card>
      <Card title="Audit log" sub="Every action by HR, management and the employee app" pad={false}>
        <div className="flex flex-wrap items-center gap-3 p-5 pb-3"><Chips items={['All', 'HR', 'Management', 'Employee']} value={role} onChange={setRole} /><SearchBox value={q} onChange={setQ} placeholder="Search actions" className="w-64" /></div>
        <div className="divide-y divide-line2">{log.slice(0, 40).map((a, i) => (
          <motion.div key={i + a.at + a.action} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3 px-5 py-3">
            <Avatar name={a.by === 'Employee app' ? 'Employee' : a.by} size={32} /><div className="min-w-0 flex-1"><div className="text-[13px]"><b>{a.by}</b> <span className="text-body">{a.action.toLowerCase()}</span></div><div className="truncate text-xs text-muted">{a.detail}</div></div>
            <Badge tone={a.role === 'HR' ? 'ok' : a.role === 'Management' ? 'warn' : 'neu'}>{a.role}</Badge><span className="hidden w-28 text-right text-xs text-muted sm:block">{a.at}</span>
          </motion.div>))}{!log.length && <div className="p-8 text-center text-sm text-muted">No matching actions</div>}</div>
      </Card>
    </div>
  );
}
