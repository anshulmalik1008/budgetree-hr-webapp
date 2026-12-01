'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Download, Trash2, Gift } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Card, Badge, Modal, Field, Input, Select, Toggle } from '@/components/ui';
import { DataTable } from '@/components/table';
import { HOLIDAYS } from '@/lib/data';
import { downloadCSV } from '@/lib/download';

export default function Holidays() {
  const [rows, setRows] = useState(HOLIDAYS.map((h, i) => ({ id: String(i), d: h[0], wd: h[1], n: h[2], k: h[3] })));
  const [add, setAdd] = useState(false);
  const [f, setF] = useState({ n: '', date: '', k: 'Festival' });
  const [err, setErr] = useState<Record<string, string>>({});
  const [sync, setSync] = useState(true);
  const save = () => {
    const e: Record<string, string> = {};
    if (f.n.trim().length < 3) e.n = 'Holiday name is required';
    if (!f.date) e.date = 'Date is required';
    else if (!f.date.startsWith('2026')) e.date = 'Pick a date in 2026';
    const d = f.date && new Date(f.date);
    const lbl = d ? d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : '';
    if (d && rows.some((r) => r.d === lbl)) e.date = 'A holiday already exists on this date';
    setErr(e); if (Object.keys(e).length) return;
    setRows([...rows, { id: String(Date.now()), d: lbl, wd: d!.toLocaleDateString('en-IN', { weekday: 'short' }), n: f.n.trim(), k: f.k }].sort((a, b) => +new Date(a.d + ' 2026') - +new Date(b.d + ' 2026')));
    toast.success(`${f.n} added`); setF({ n: '', date: '', k: 'Festival' }); setAdd(false);
  };
  return (
    <div>
      <PageHeader title="Holiday Calendar" sub={`2026 · ${rows.length} holidays · ${rows.filter((r) => r.k === 'Optional').length} optional`} actions={<><Button kind="secondary" icon={Download} onClick={() => downloadCSV('holidays-2026', [['Date', 'Day', 'Holiday', 'Type'], ...rows.map((r) => [r.d, r.wd, r.n, r.k])])}>Export</Button><Button icon={Plus} onClick={() => setAdd(true)}>Add holiday</Button></>} />
      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <DataTable rows={rows} cols={[
          { key: 'd', header: 'Date', render: (r: any) => <div><b className="text-ink">{r.d}</b><div className="text-[11px] text-muted">{r.wd}</div></div> }, { key: 'n', header: 'Holiday' },
          { key: 'k', header: 'Type', render: (r: any) => <Badge tone={r.k === 'National' ? 'ok' : r.k === 'Optional' ? 'warn' : 'info'}>{r.k}</Badge> },
          { key: 's', header: 'Status', render: (r: any) => (r.d === '25 Dec' ? <Badge tone="vio">Upcoming</Badge> : <Badge tone="neu">Done</Badge>) },
          { key: 'x', header: '', render: (r: any) => <button aria-label="Delete" onClick={() => { setRows(rows.filter((x) => x.id !== r.id)); toast.success('Holiday removed'); }} className="rounded-lg p-1.5 hover:bg-red-50"><Trash2 className="h-4 w-4 text-red-500" /></button> },
        ]} />
        <div className="space-y-5">
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="relative overflow-hidden rounded-2xl bg-brand p-6 text-white shadow-glow">
            <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ repeat: Infinity, duration: 4 }} className="absolute right-6 top-6"><Gift className="h-12 w-12 text-white/80" /></motion.div>
            <div className="text-xs font-semibold text-brand-100">Next holiday</div><div className="mt-2 text-2xl font-bold">Christmas</div><div className="text-[13px] text-brand-100">Friday, 25 December 2026</div><div className="mt-4 text-xs font-bold">in 24 days · long weekend</div>
          </motion.div>
          <Card>
            <div className="flex items-center justify-between py-1 text-[13px] font-semibold">Sync to staff calendars<Toggle on={sync} onChange={(v) => { setSync(v); toast.success(v ? 'Syncing to Google & Outlook calendars' : 'Calendar sync off'); }} /></div>
          </Card>
        </div>
      </div>
      <Modal open={add} onClose={() => setAdd(false)} width={460} title="Add holiday">
        <div className="space-y-4 p-6">
          <Field label="Holiday name" req error={err.n}><Input value={f.n} onChange={(e) => setF({ ...f, n: e.target.value.slice(0, 40) })} placeholder="e.g. Company foundation day" /></Field>
          <Field label="Date" req error={err.date}><Input type="date" min="2026-01-01" max="2026-12-31" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
          <Field label="Type"><Select value={f.k} onChange={(v) => setF({ ...f, k: v })} options={['Festival', 'National', 'Optional', 'Company']} /></Field>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setAdd(false)}>Cancel</Button><Button onClick={save}>Add</Button></div>
        </div>
      </Modal>
    </div>
  );
}
