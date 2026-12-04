'use client';
import { useState } from 'react';
import { Landmark, Wallet, CalendarClock, Zap, Plus, Check } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Stat, Badge, toneOf, Person as PersonCell, LineTabs, Modal, Field, Input, Select, Card, Progress, Toggle } from '@/components/ui';
import { DataTable } from '@/components/table';
import { useApp, useUI } from '@/lib/store';
import { inr } from '@/lib/data';

type Loan = { id: string; who: string; type: string; amount: number; emi: number; paid: number; tenure: number; start: string; status: string };
const SEED: Loan[] = [
  { id: 'LN-104', who: 'Kabir Sethi', type: 'Salary advance', amount: 15000, emi: 5000, paid: 1, tenure: 3, start: 'Nov 2026', status: 'Active' },
  { id: 'LN-103', who: 'Neha Gupta', type: 'Personal loan', amount: 60000, emi: 10000, paid: 4, tenure: 6, start: 'Aug 2026', status: 'Active' },
  { id: 'LN-102', who: 'Rahul Arora', type: 'Salary advance', amount: 10000, emi: 5000, paid: 1, tenure: 2, start: 'Nov 2026', status: 'Active' },
  { id: 'LN-101', who: 'Sara Khan', type: 'Medical loan', amount: 30000, emi: 5000, paid: 6, tenure: 6, start: 'Jun 2026', status: 'Closed' },
];
export default function Loans() {
  const s = useApp(); const { openPayment } = useUI();
  const [tab, setTab] = useState('Loans & advances');
  const [loans, setLoans] = useState(SEED);
  const [open, setOpen] = useState(false);
  const [ewa, setEwa] = useState(false);
  const [f, setF] = useState({ who: s.people[0].name, type: 'Salary advance', amount: '', tenure: '3' });
  const [err, setErr] = useState<Record<string, string>>({});
  const person = s.people.find((p) => p.name === f.who)!;
  const amt = Number(f.amount); const ten = Number(f.tenure);
  const create = () => {
    const e: Record<string, string> = {};
    const max = person.ctc * 3;
    if (person.ctc === 0) e.who = 'Set salary for this employee first';
    if (!amt || amt < 1000) e.amount = 'Minimum ₹1,000';
    else if (amt > max) e.amount = `Max 3 months salary (${inr(max)})`;
    if (!ten || ten < 1 || ten > 24) e.tenure = 'Tenure 1-24 months';
    else if (amt / ten > person.ctc * 0.5) e.tenure = 'EMI cannot exceed 50% of monthly salary';
    if (loans.some((l) => l.who === f.who && l.status === 'Active' && l.type === f.type)) e.who = `${f.who} already has an active ${f.type.toLowerCase()}`;
    setErr(e); if (Object.keys(e).length) return;
    setOpen(false);
    openPayment({ title: `Disburse ${f.type.toLowerCase()}`, subtitle: `${f.who} · ${ten} EMIs of ${inr(Math.ceil(amt / ten))}`, amount: amt, purpose: `${f.type} - ${f.who}`, source: 'wallet',
      lines: [{ label: 'Employee', value: `${f.who} (${person.id})` }, { label: 'Amount', value: inr(amt) }, { label: 'Monthly EMI', value: inr(Math.ceil(amt / ten)) }, { label: 'Recovery', value: 'Auto-deducted from payroll' }],
      onSuccess: () => { setLoans([{ id: 'LN-' + (105 + loans.length), who: f.who, type: f.type, amount: amt, emi: Math.ceil(amt / ten), paid: 0, tenure: ten, start: 'Dec 2026', status: 'Active' }, ...loans]); toast.success(`${inr(amt)} sent to ${f.who}`); setF({ ...f, amount: '' }); } });
  };
  const active = loans.filter((l) => l.status === 'Active');
  return (
    <div>
      <PageHeader title="Loans & Advances" sub="Employee loans, salary advances and earned wage access" actions={<Button icon={Plus} onClick={() => { setErr({}); setOpen(true); }}>New loan / advance</Button>} />
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat i={0} label="Outstanding" num={active.reduce((a, l) => a + l.amount - l.emi * l.paid, 0)} prefix="₹" sub={`${active.length} active`} icon={Landmark} />
        <Stat i={1} label="Disbursed this year" num={loans.reduce((a, l) => a + l.amount, 0)} prefix="₹" sub={`${loans.length} loans`} icon={Wallet} tone="info" />
        <Stat i={2} label="EMIs this month" num={active.reduce((a, l) => a + l.emi, 0)} prefix="₹" sub="Recovered in payroll" icon={CalendarClock} tone="warn" />
        <Stat i={3} label="EWA withdrawals" num={18400} prefix="₹" sub="Nov 2026" icon={Zap} tone="vio" />
      </div>
      <LineTabs id="ln" tabs={['Loans & advances', 'EMI schedule', 'Earned wage access']} value={tab} onChange={setTab} />
      <div className="mt-4">
        {tab === 'Loans & advances' && <DataTable minWidth={980} rows={loans} cols={[
          { key: 'who', header: 'Employee', render: (l: Loan) => <PersonCell name={l.who} sub={l.id} /> }, { key: 'type', header: 'Type' },
          { key: 'amount', header: 'Amount', render: (l: Loan) => inr(l.amount), sort: (l: Loan) => l.amount }, { key: 'emi', header: 'EMI', render: (l: Loan) => inr(l.emi) },
          { key: 'p', header: 'Repaid', render: (l: Loan) => <div className="w-32"><div className="mb-1 text-[11px] text-muted">{l.paid} / {l.tenure} EMIs</div><Progress value={(l.paid / l.tenure) * 100} /></div> },
          { key: 'status', header: 'Status', render: (l: Loan) => <Badge tone={toneOf(l.status)}>{l.status}</Badge> },
          { key: 'x', header: '', render: (l: Loan) => l.status === 'Active' ? <Button size="sm" kind="secondary" icon={Check} onClick={() => { setLoans(loans.map((x) => (x.id === l.id ? { ...x, paid: x.tenure, status: 'Closed' } : x))); toast.success(`${l.id} closed - balance recovered`); }}>Close</Button> : null },
        ]} />}
        {tab === 'EMI schedule' && <Card>{active.map((l) => <div key={l.id} className="flex items-center gap-4 border-b border-line2 py-3 last:border-0"><PersonCell name={l.who} sub={`${l.type} · ${l.id}`} /><div className="ml-auto flex gap-1.5">{Array.from({ length: l.tenure }).map((_, i) => <span key={i} title={`EMI ${i + 1}`} className={`h-7 w-7 rounded-lg text-center text-[11px] font-bold leading-7 ${i < l.paid ? 'bg-brand-700 text-white' : 'bg-soft text-muted'}`}>{i + 1}</span>)}</div><b className="w-24 text-right">{inr(l.emi)}/mo</b></div>)}</Card>}
        {tab === 'Earned wage access' && <div className="grid gap-5 lg:grid-cols-2">
          <Card title="Earned wage access (EWA)" sub="Staff withdraw salary already earned this month, before payday">
            <div className="flex items-center justify-between py-2 text-[13px] font-semibold">Enable EWA for all staff<Toggle on={ewa} onChange={(v) => v ? openPayment({ title: 'Activate earned wage access', subtitle: 'One-time setup · staff withdraw up to 50% of earned salary', amount: 4999, purpose: 'EWA activation', source: 'either', lines: [{ label: 'Setup fee', value: '₹4,236' }, { label: 'GST 18%', value: '₹763' }, { label: 'Per withdrawal fee', value: 'Paid by employee (₹20)' }], onSuccess: () => { setEwa(true); toast.success('EWA live for all staff'); } }) : (setEwa(false), toast('EWA turned off'))} /></div>
            <div className="mt-2 text-xs text-muted">Withdrawals are recovered automatically in the next payroll run.</div>
          </Card>
          <Card title="Recent withdrawals">{[['Riya Sen', 4000, '28 Nov'], ['Farhan Ali', 6400, '24 Nov'], ['Pooja Nair', 3000, '20 Nov'], ['Dev Sharma', 5000, '14 Nov']].map(([n, a, d]: any) => <div key={n} className="flex items-center justify-between border-b border-line2 py-2.5 last:border-0"><PersonCell name={n} sub={d} /><b>{inr(a)}</b></div>)}</Card>
        </div>}
      </div>
      <Modal open={open} onClose={() => setOpen(false)} width={500} title="New loan / advance" sub="Disbursed from your Budgetree wallet">
        <div className="grid gap-4 p-6 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label="Employee" req error={err.who}><Select value={f.who} onChange={(v) => setF({ ...f, who: v })} options={s.people.filter((p) => p.status !== 'Inactive').map((p) => p.name)} /></Field></div>
          <Field label="Type" req><Select value={f.type} onChange={(v) => setF({ ...f, type: v })} options={['Salary advance', 'Personal loan', 'Medical loan', 'Education loan']} /></Field>
          <Field label="Amount (₹)" req error={err.amount} hint={person.ctc ? `Max ${inr(person.ctc * 3)}` : undefined}><Input value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value.replace(/\D/g, '').slice(0, 7) })} placeholder="20000" /></Field>
          <Field label="Tenure (months)" req error={err.tenure}><Input value={f.tenure} onChange={(e) => setF({ ...f, tenure: e.target.value.replace(/\D/g, '').slice(0, 2) })} /></Field>
          <Field label="Monthly EMI"><div className="flex h-10 items-center rounded-[10px] bg-soft px-3 text-[13px] font-bold">{amt && ten ? inr(Math.ceil(amt / ten)) : '-'}</div></Field>
          <div className="flex justify-end gap-2.5 sm:col-span-2"><Button kind="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={create}>Continue to pay</Button></div>
        </div>
      </Modal>
    </div>
  );
}
