'use client';
import { useState } from 'react';
import { ShieldCheck, AlertTriangle, CalendarClock, FileCheck2, Download } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Stat, Badge, Card, LineTabs, Progress } from '@/components/ui';
import { DataTable } from '@/components/table';
import { useUI } from '@/lib/store';
import { inr } from '@/lib/data';
import { downloadCSV } from '@/lib/download';

const SEED = [
  { id: 'PF', name: 'Provident Fund (EPF) - Nov 2026', due: '15 Dec 2026', amount: 61560, status: 'Due', auth: 'EPFO' },
  { id: 'ESI', name: 'ESI contribution - Nov 2026', due: '15 Dec 2026', amount: 4210, status: 'Due', auth: 'ESIC' },
  { id: 'PT', name: 'Professional tax - Nov 2026', due: '30 Dec 2026', amount: 2400, status: 'Due', auth: 'State' },
  { id: 'TDS', name: 'TDS on salary (24Q) - Nov 2026', due: '07 Dec 2026', amount: 18930, status: 'Due', auth: 'Income Tax' },
  { id: 'LWF', name: 'Labour welfare fund - H2', due: '15 Jan 2027', amount: 840, status: 'Upcoming', auth: 'State' },
  { id: 'PF-O', name: 'Provident Fund (EPF) - Oct 2026', due: '15 Nov 2026', amount: 60120, status: 'Paid', auth: 'EPFO' },
  { id: 'TDS-O', name: 'TDS on salary (24Q) - Oct 2026', due: '07 Nov 2026', amount: 18100, status: 'Paid', auth: 'Income Tax' },
];
export default function Compliance() {
  const { openPayment } = useUI();
  const [tab, setTab] = useState('Challans');
  const [rows, setRows] = useState(SEED);
  const due = rows.filter((r) => r.status === 'Due');
  const pay = (ids: string[]) => {
    const list = rows.filter((r) => ids.includes(r.id)); const amt = list.reduce((a, r) => a + r.amount, 0);
    openPayment({ title: list.length > 1 ? `Pay ${list.length} challans` : `Pay ${list[0].name}`, subtitle: 'Paid directly to government portals via Budgetree', amount: amt, purpose: `Statutory - ${list.map((l) => l.id).join(', ')}`, source: 'wallet', otp: true,
      lines: [...list.map((l) => ({ label: l.name, value: inr(l.amount) })), { label: 'Convenience fee', value: '₹0 on Growth plan' }],
      onSuccess: () => { setRows(rows.map((r) => (ids.includes(r.id) ? { ...r, status: 'Paid' } : r))); toast.success('Challans paid', { description: 'Receipts saved under Compliance > Filings' }); } });
  };
  return (
    <div>
      <PageHeader title="Compliance" sub="PF, ESI, PT, TDS and LWF - challans, filings and due dates" actions={due.length > 0 && <Button icon={ShieldCheck} onClick={() => pay(due.map((d) => d.id))}>Pay all due ({inr(due.reduce((a, r) => a + r.amount, 0))})</Button>} />
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat i={0} label="Compliance score" num={due.length ? 86 : 100} suffix="%" sub="Last 12 months" icon={ShieldCheck} />
        <Stat i={1} label="Due this month" num={due.reduce((a, r) => a + r.amount, 0)} prefix="₹" sub={`${due.length} challans`} icon={AlertTriangle} tone="warn" />
        <Stat i={2} label="Next due" value={due.length ? '07 Dec' : '-'} sub={due.length ? 'TDS on salary' : 'All clear'} icon={CalendarClock} tone="bad" />
        <Stat i={3} label="Filings done" num={22 + rows.filter((r) => r.status === 'Paid').length - 2} sub="FY 2026-27" icon={FileCheck2} tone="info" />
      </div>
      <LineTabs id="cp" tabs={['Challans', 'Registrations', 'Calendar']} value={tab} onChange={setTab} />
      <div className="mt-4">
        {tab === 'Challans' && <DataTable minWidth={900} rows={rows} cols={[
          { key: 'name', header: 'Challan', render: (r: any) => <b className="text-ink">{r.name}</b> }, { key: 'auth', header: 'Authority' }, { key: 'due', header: 'Due date' },
          { key: 'amount', header: 'Amount', render: (r: any) => inr(r.amount), sort: (r: any) => r.amount },
          { key: 'status', header: 'Status', render: (r: any) => <Badge tone={r.status === 'Paid' ? 'ok' : r.status === 'Due' ? 'warn' : 'neu'}>{r.status}</Badge> },
          { key: 'x', header: '', render: (r: any) => r.status === 'Due' ? <Button size="sm" onClick={() => pay([r.id])}>Pay</Button> : r.status === 'Paid' ? <Button size="sm" kind="ghost" icon={Download} onClick={() => downloadCSV(`receipt-${r.id}`, [['Challan', 'Amount', 'Status'], [r.name, r.amount, 'Paid']])}>Receipt</Button> : <Button size="sm" kind="secondary" onClick={() => toast('Reminder set for 3 days before due date')}>Remind</Button> },
        ]} />}
        {tab === 'Registrations' && <div className="grid gap-4 md:grid-cols-2">{[['EPFO establishment code', 'UPNOI2345678000', 'Active'], ['ESIC code', '6900123456000999', 'Active'], ['TAN', 'DELB12345C', 'Active'], ['PT registration', 'Not applicable in UP', 'NA'], ['Shops & Establishment', 'UP-GN-2019-0042', 'Renew by Mar 2027']].map(([a, b, c]) => <Card key={a}><div className="flex items-center justify-between"><div><div className="text-xs text-muted">{a}</div><div className="mt-1 font-mono text-[14px] font-bold">{b}</div></div><Badge tone={c === 'Active' ? 'ok' : c === 'NA' ? 'neu' : 'warn'}>{c}</Badge></div></Card>)}</div>}
        {tab === 'Calendar' && <Card>{[['07', 'TDS deposit', 70], ['15', 'PF & ESI deposit', 40], ['30', 'Professional tax', 10], ['31', 'Form 24Q (Q3) in Jan', 0]].map(([d, t, p]: any) => <div key={t} className="flex items-center gap-4 border-b border-line2 py-3 last:border-0"><span className="flex h-11 w-11 flex-col items-center justify-center rounded-xl bg-brand-100 text-brand-800"><b className="text-[15px] leading-none">{d}</b><span className="text-[9px] font-bold">DEC</span></span><div className="flex-1"><div className="text-[13px] font-semibold">{t}</div><Progress value={p} className="mt-1.5" /></div></div>)}</Card>}
      </div>
    </div>
  );
}
