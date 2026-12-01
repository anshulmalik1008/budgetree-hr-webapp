'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, ShieldCheck, IndianRupee, UserMinus, Plus, FileText, Send, Check as CheckI } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Avatar, Button, Card, Stat, Badge, toneOf, Person as PersonCell, Progress, Drawer, Modal, Field, Input, Select, cn } from '@/components/ui';
import { DataTable } from '@/components/table';
import { useApp, useUI } from '@/lib/store';
import { inr } from '@/lib/data';
import { downloadText } from '@/lib/download';

type Exit = { id: string; name: string; role: string; resigned: string; lwd: string; reason: string; clear: Record<string, boolean>; ff: string; lines: [string, string, number][] };
const CLEAR = ['Reporting manager', 'IT & assets', 'Finance', 'HR', 'Admin'];

export default function Offboarding() {
  const s = useApp();
  const { openPayment } = useUI();
  const [exits, setExits] = useState<Exit[]>([
    { id: 'E1', name: 'Farah Qureshi', role: 'Content Writer', resigned: '05 Nov 2026', lwd: '04 Dec 2026', reason: 'Higher studies', clear: { 'Reporting manager': true, 'IT & assets': false, Finance: true, HR: true, Admin: true }, ff: 'Calculated',
      lines: [['Salary for 1 - 4 Dec', '4 of 31 days', 4516], ['Leave encashment', '9 days PL × ₹1,129', 10161], ['Gratuity', 'Not eligible (< 5 yrs)', 0], ['Pending reimbursements', '2 claims', 1240], ['Bonus (pro-rata)', 'Annual bonus policy', 6000], ['Asset recovery', 'Headphones not returned', -2500], ['Advance recovery', 'Balance of Oct advance', -3000]] },
    { id: 'E2', name: 'Manish Tiwari', role: 'Support Executive', resigned: '12 Nov 2026', lwd: '11 Dec 2026', reason: 'Better opportunity', clear: { 'Reporting manager': true, 'IT & assets': false, Finance: false, HR: true, Admin: false }, ff: 'Not started', lines: [['Salary for 1 - 11 Dec', '11 of 31 days', 9580], ['Leave encashment', '4 days PL', 3200]] },
    { id: 'E3', name: 'Gaurav Saini', role: 'Sales Executive', resigned: '20 Nov 2026', lwd: '19 Dec 2026', reason: 'Relocation', clear: { 'Reporting manager': false, 'IT & assets': false, Finance: false, HR: true, Admin: false }, ff: 'Not started', lines: [['Salary for 1 - 19 Dec', '19 of 31 days', 22100]] },
    { id: 'E4', name: 'Priya Das', role: 'Accountant', resigned: '01 Oct 2026', lwd: '30 Oct 2026', reason: 'Personal', clear: Object.fromEntries(CLEAR.map((c) => [c, true])), ff: 'Paid', lines: [['Final settlement', 'Paid on 05 Nov', 28450]] },
  ]);
  const [open, setOpen] = useState<string | null>(null);
  const [add, setAdd] = useState(false);
  const [f, setF] = useState({ who: s.people[12].name, lwd: '', reason: 'Better opportunity' });
  const [err, setErr] = useState('');
  const cur = exits.find((e) => e.id === open);
  const net = (e: Exit) => e.lines.reduce((a, l) => a + l[2], 0);
  const cleared = (e: Exit) => Object.values(e.clear).filter(Boolean).length;
  const upd = (id: string, p: Partial<Exit>) => setExits(exits.map((e) => (e.id === id ? { ...e, ...p } : e)));
  const pay = (e: Exit) => {
    if (cleared(e) < 5) return toast.error('All 5 clearances must be complete before paying F&F');
    openPayment({ title: `Pay full & final - ${e.name}`, subtitle: `Last working day ${e.lwd}`, amount: net(e), purpose: `F&F settlement - ${e.name}`, otp: true,
      lines: e.lines.map(([a, , v]) => ({ label: a, value: inr(v) })), onSuccess: () => { upd(e.id, { ff: 'Paid' }); toast.success('F&F paid - relieving letter generated'); } });
  };
  return (
    <div>
      <PageHeader title="Offboarding" sub="Exits, clearances and full & final settlements" actions={<Button icon={Plus} onClick={() => setAdd(true)}>Start offboarding</Button>} />
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat i={0} label="Serving notice" num={exits.filter((e) => e.ff !== 'Paid').length} sub="Last day within 30 days" icon={Clock} tone="warn" />
        <Stat i={1} label="Clearance pending" num={exits.filter((e) => cleared(e) < 5).length} sub="Assets & finance" icon={ShieldCheck} tone="bad" />
        <Stat i={2} label="F&F to process" num={exits.filter((e) => e.ff !== 'Paid').length} sub="Settlements due" icon={IndianRupee} tone="info" />
        <Stat i={3} label="Exits this year" num={6} sub="Attrition 9.4%" icon={UserMinus} tone="vio" />
      </div>
      <DataTable minWidth={1000} rows={exits} onRowClick={(e: any) => setOpen(e.id)} cols={[
        { key: 'name', header: 'Employee', render: (e: any) => <PersonCell name={e.name} sub={e.role} /> }, { key: 'resigned', header: 'Resigned on' }, { key: 'lwd', header: 'Last working day' }, { key: 'reason', header: 'Reason' },
        { key: 'c', header: 'Clearance', width: 170, render: (e: any) => <div className="flex items-center gap-2"><Progress value={(cleared(e) / 5) * 100} /><span className="text-xs font-semibold">{cleared(e)}/5</span></div> },
        { key: 'ff', header: 'F&F status', render: (e: any) => <Badge tone={toneOf(e.ff)}>{e.ff}</Badge> }, { key: 'v', header: '', render: () => <Button size="sm" kind="secondary">View</Button> },
      ]} />
      <Drawer open={!!cur} onClose={() => setOpen(null)} width={560} title={cur && `Full & final - ${cur.name}`} sub={cur && `${cur.role} · Last working day ${cur.lwd}`}>
        {cur && (
          <div className="space-y-5">
            <div><div className="mb-2 text-sm font-bold">Clearance</div>
              {CLEAR.map((c) => (
                <div key={c} className="mb-2 flex items-center gap-3 rounded-xl border border-line p-3">
                  <span className={cn('flex h-7 w-7 items-center justify-center rounded-full', cur.clear[c] ? 'bg-brand-100 text-brand-700' : 'bg-amber-50 text-amber-700')}>{cur.clear[c] ? <CheckI className="h-4 w-4" /> : <Clock className="h-4 w-4" />}</span>
                  <span className="flex-1 text-[13px] font-semibold">{c}</span>
                  {cur.clear[c] ? <Badge>Cleared</Badge> : <Button size="sm" kind="ghost" disabled={cur.ff === 'Paid'} onClick={() => { upd(cur.id, { clear: { ...cur.clear, [c]: true } }); toast.success(`${c} cleared`); }}>Mark cleared</Button>}
                </div>
              ))}
            </div>
            <div><div className="mb-2 text-sm font-bold">Settlement breakdown</div>
              <div className="divide-y divide-line2 rounded-xl border border-line text-[13px]">
                {cur.lines.map(([a, b, v]) => <div key={a} className="flex px-4 py-2.5"><div className="flex-1"><div className={cn('font-semibold', v < 0 && 'text-red-600')}>{a}</div><div className="text-[11px] text-muted">{b}</div></div><b className={v < 0 ? 'text-red-600' : ''}>{inr(v)}</b></div>)}
                <div className="flex bg-brand-50 px-4 py-3 font-bold text-brand-800"><span className="flex-1">Net payable</span>{inr(net(cur))}</div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">{['Relieving letter', 'Experience letter', 'Form 16'].map((d) => <Button key={d} size="sm" kind="secondary" icon={FileText} onClick={() => downloadText(`${d.replace(/ /g, '-')}-${cur.name.replace(/ /g, '-')}.txt`, `${d}\n\nThis is to certify that ${cur.name} worked with Budgetree Technology Pvt. Ltd. as ${cur.role} until ${cur.lwd}.`)}>{d}</Button>)}</div>
            {cur.ff === 'Paid' ? <div className="rounded-xl bg-brand-50 p-4 text-center text-[13px] font-bold text-brand-800">F&F paid · settlement closed</div> : <Button className="w-full" icon={Send} onClick={() => pay(cur)}>Approve & pay {inr(net(cur))}</Button>}
          </div>
        )}
      </Drawer>
      <Modal open={add} onClose={() => setAdd(false)} width={480} title="Start offboarding" sub="Begins clearance and F&F tracking">
        <div className="space-y-4 p-6">
          <Field label="Employee" req><Select value={f.who} onChange={(v) => setF({ ...f, who: v })} options={s.people.filter((p) => !exits.some((e) => e.name === p.name)).map((p) => p.name)} /></Field>
          <Field label="Last working day" req error={err}><Input type="date" value={f.lwd} onChange={(e) => setF({ ...f, lwd: e.target.value })} /></Field>
          <Field label="Reason"><Select value={f.reason} onChange={(v) => setF({ ...f, reason: v })} options={['Better opportunity', 'Higher studies', 'Relocation', 'Personal', 'Terminated', 'Retirement']} /></Field>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setAdd(false)}>Cancel</Button>
            <Button onClick={() => { if (!f.lwd) return setErr('Last working day is required'); if (new Date(f.lwd) < new Date('2026-12-01')) return setErr('Last working day cannot be in the past'); setErr('');
              const p = s.people.find((x) => x.name === f.who)!; const d = new Date(f.lwd).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
              setExits([{ id: 'E' + Date.now(), name: p.name, role: p.role, resigned: '01 Dec 2026', lwd: d, reason: f.reason, clear: Object.fromEntries(CLEAR.map((c) => [c, false])), ff: 'Not started', lines: [['Salary till last day', 'Pro-rata', Math.round(p.ctc * 0.6)]] }, ...exits]);
              toast.success(`Offboarding started for ${p.name}`); setAdd(false); }}>Start</Button></div>
        </div>
      </Modal>
    </div>
  );
}
