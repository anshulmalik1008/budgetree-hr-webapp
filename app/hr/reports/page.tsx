'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { FileSpreadsheet, Download, CalendarClock, BarChart3, Loader2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Card, LineTabs, Modal, Field, Input, Select, Badge, Chips } from '@/components/ui';
import { AreaTrend, Bars, Donut, Lines } from '@/components/charts';
import { useApp } from '@/lib/store';
import { REPORT_TYPES, payrollRow, inr } from '@/lib/data';
import { downloadCSV } from '@/lib/download';
import { V } from '@/lib/validate';

export default function Reports() {
  const s = useApp();
  const [tab, setTab] = useState('Attendance');
  const [month, setMonth] = useState('Nov 2026');
  const [busy, setBusy] = useState('');
  const [sched, setSched] = useState(false);
  const [f, setF] = useState({ report: REPORT_TYPES.Attendance[0], freq: 'Monthly', emails: '' });
  const [err, setErr] = useState('');
  const [scheduled, setScheduled] = useState([{ report: 'Salary Sheet', freq: 'Monthly', to: 'finance@budgetree.in' }]);
  const tabs = [...Object.keys(REPORT_TYPES), 'Analytics'];
  const gen = (name: string) => {
    setBusy(name);
    setTimeout(() => {
      const people = s.people.filter((p) => p.status !== 'Inactive');
      const rows = tab === 'Payroll' ? [['ID', 'Name', 'Department', 'CTC', 'Paid days', 'Gross', 'PF', 'PT', 'TDS', 'Net'], ...people.map((p) => { const r = payrollRow(p); return [p.id, p.name, p.dept, p.ctc, p.days, r.earned, r.pf, r.pt, r.tds, r.net]; })]
        : tab === 'Employee List' ? [['ID', 'Name', 'Role', 'Department', 'Mobile', 'Email', 'Joined', 'Status'], ...s.people.map((p) => [p.id, p.name, p.role, p.dept, p.phone, p.email, p.doj, p.status])]
          : [['ID', 'Name', 'Department', 'Present', 'Absent', 'Half day', 'Leave', 'Late', 'OT hrs'], ...people.map((p, i) => [p.id, p.name, p.dept, 22 - (i % 3), i % 2, i % 3 === 0 ? 1 : 0, i % 4, (i * 3) % 5, (i * 2) % 7])];
      downloadCSV(`${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${month.replace(' ', '-')}`, rows);
      setBusy('');
    }, 900);
  };
  const save = () => {
    const list = f.emails.split(',').map((e) => e.trim()).filter(Boolean);
    if (!list.length) return setErr('Add at least one email');
    const bad = list.find((e) => V.email(e)); if (bad) return setErr(`Invalid email: ${bad}`);
    if (list.length > 5) return setErr('Maximum 5 recipients');
    setErr(''); setScheduled([...scheduled, { report: f.report, freq: f.freq, to: list.join(', ') }]); toast.success(`${f.report} scheduled ${f.freq.toLowerCase()}`); setSched(false); setF({ ...f, emails: '' });
  };
  const trend = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'].map((m, i) => ({ name: m, v: [6.9, 7.1, 7.0, 7.4, 7.6, 7.84][i] * 100000 }));
  return (
    <div>
      <PageHeader title="Reports & Analytics" sub="Download reports or schedule them to your inbox" actions={<><Select value={month} onChange={setMonth} options={['Nov 2026', 'Oct 2026', 'Sep 2026', 'Q3 FY27', 'FY 2025-26']} className="w-36" /><Button kind="secondary" icon={CalendarClock} onClick={() => setSched(true)}>Schedule report</Button></>} />
      <LineTabs id="rp" tabs={tabs} value={tab} onChange={setTab} />
      <div className="mt-4">
        {tab !== 'Analytics' ? <div className="grid gap-4 sm:grid-cols-2 min-[1600px]:grid-cols-3">
          {REPORT_TYPES[tab].map((r, i) => (
            <motion.div key={r} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4 shadow-card">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100 text-brand-700"><FileSpreadsheet className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1"><div className="line-clamp-2 text-[13px] font-bold leading-snug">{r}</div><div className="text-[11px] text-muted">{month} · CSV / Excel</div></div>
              <Button size="sm" kind="secondary" icon={busy === r ? Loader2 : Download} loading={busy === r} onClick={() => gen(r)}>{busy === r ? '' : 'Get'}</Button>
            </motion.div>))}
        </div> : <div className="grid gap-5 lg:grid-cols-2">
          <Card title="Payroll cost trend" sub="Last 6 months"><AreaTrend data={trend} fmt={(v) => inr(v)} /></Card>
          <Card title="Headcount by department"><Bars data={Object.entries(s.people.reduce((a: any, p) => ((a[p.dept] = (a[p.dept] || 0) + 1), a), {})).map(([name, v]: any) => ({ name, v }))} /></Card>
          <Card title="Attendance vs late arrivals"><Lines data={['W1', 'W2', 'W3', 'W4'].map((w, i) => ({ name: w, present: [92, 94, 90, 95][i], late: [8, 6, 11, 5][i] }))} keys={[{ k: 'present', c: '#047857' }, { k: 'late', c: '#C99A3E' }]} /></Card>
          <Card title="Workforce mix"><Donut data={[{ name: 'Active', v: s.people.filter((p) => p.status === 'Active').length, c: '#047857' }, { name: 'Probation', v: s.people.filter((p) => p.status === 'Probation').length, c: '#C99A3E' }, { name: 'Inactive', v: s.people.filter((p) => p.status === 'Inactive').length, c: '#94A3B8' }]} center={String(s.people.length)} sub="Staff" /></Card>
        </div>}
      </div>
      {scheduled.length > 0 && <Card title="Scheduled reports" className="mt-5">{scheduled.map((r, i) => <div key={i} className="flex items-center gap-3 border-b border-line2 py-2.5 last:border-0"><BarChart3 className="h-4 w-4 text-brand-700" /><b className="text-[13px]">{r.report}</b><Badge tone="info">{r.freq}</Badge><span className="flex-1 truncate text-xs text-muted">{r.to}</span><button aria-label="Delete" onClick={() => { setScheduled(scheduled.filter((_, k) => k !== i)); toast('Schedule removed'); }} className="rounded-lg p-1.5 hover:bg-red-50"><Trash2 className="h-4 w-4 text-red-500" /></button></div>)}</Card>}
      <Modal open={sched} onClose={() => setSched(false)} width={500} title="Schedule report" sub="Delivered as Excel to the inbox">
        <div className="space-y-4 p-6">
          <Field label="Report" req><Select value={f.report} onChange={(v) => setF({ ...f, report: v })} options={Object.values(REPORT_TYPES).flat()} /></Field>
          <Field label="Frequency"><Chips items={['Daily', 'Weekly', 'Monthly']} value={f.freq} onChange={(v) => setF({ ...f, freq: v })} /></Field>
          <Field label="Send to" req error={err} hint="Separate multiple emails with commas"><Input value={f.emails} onChange={(e) => setF({ ...f, emails: e.target.value })} placeholder="finance@company.com, ceo@company.com" /></Field>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setSched(false)}>Cancel</Button><Button onClick={save}>Schedule</Button></div>
        </div>
      </Modal>
    </div>
  );
}
