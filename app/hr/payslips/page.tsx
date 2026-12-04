'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Send, Download, Eye, Printer, Mail, CheckCircle2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Stat, Badge, Person as PersonCell, Modal, Select, SearchBox, Avatar } from '@/components/ui';
import { DataTable } from '@/components/table';
import { useApp } from '@/lib/store';
import { inr, payrollRow } from '@/lib/data';
import { downloadText, downloadCSV } from '@/lib/download';
import { BrandLogo } from '@/components/brand';

const MONTHS = ['Nov 2026', 'Oct 2026', 'Sep 2026', 'Aug 2026'];
export default function Payslips() {
  const s = useApp();
  const [month, setMonth] = useState(MONTHS[0]);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<string[]>([]);
  const [view, setView] = useState<any>(null);
  const [gen, setGen] = useState(0);
  const [sent, setSent] = useState<Record<string, boolean>>({});
  const past = month !== MONTHS[0];
  const rows = s.people.filter((p) => p.ctc > 0 && p.status !== 'Inactive' && p.name.toLowerCase().includes(q.toLowerCase())).map((p) => {
    const r = payrollRow(p); const pr = s.payroll[p.id] || ({} as any);
    return { ...p, ...r, generated: past || pr.finalized || gen === 100, shared: past || !!sent[p.id] };
  });
  const slipText = (p: any) => `BUDGETREE TECHNOLOGY PVT. LTD.\nPayslip for ${month}\n\nEmployee: ${p.name} (${p.id})\nDesignation: ${p.role}\nDepartment: ${p.dept}\nPaid days: ${p.days}\n\nEARNINGS\nBasic: ${inr(p.earned * 0.5)}\nHRA: ${inr(p.earned * 0.2)}\nSpecial allowance: ${inr(p.earned * 0.3)}\nGross: ${inr(p.earned)}\n\nDEDUCTIONS\nPF: ${inr(p.pf)}\nProfessional tax: ${inr(p.pt)}\nTDS: ${inr(p.tds)}\n\nNET PAY: ${inr(p.net)}\n\nThis is a system generated payslip.`;
  const generate = () => {
    setGen(1);
    const t = setInterval(() => setGen((g) => { if (g >= 100) { clearInterval(t); return 100; } return Math.min(100, g + 9); }), 120);
    setTimeout(() => toast.success(`${rows.length} payslips generated for ${month}`), 1500);
  };
  const share = (ids: string[]) => { if (!ids.length) return toast.error('Select at least one employee'); if (!past && gen < 100 && !ids.every((i) => s.payroll[i]?.finalized)) return toast.error('Generate payslips first'); const n = { ...sent }; ids.forEach((i) => (n[i] = true)); setSent(n); toast.success(`Payslips shared with ${ids.length} employee${ids.length > 1 ? 's' : ''}`, { description: 'Via app notification, WhatsApp and email' }); setSel([]); };
  return (
    <div>
      <PageHeader title="Payslips" sub="Generate, preview and share monthly payslips" actions={<>
        <Select value={month} onChange={(v) => { setMonth(v); setSel([]); }} options={MONTHS} className="w-36" />
        <Button kind="secondary" icon={Download} onClick={() => downloadCSV(`payslips-${month}`, [['ID', 'Name', 'Gross', 'PF', 'PT', 'TDS', 'Net'], ...rows.map((r) => [r.id, r.name, r.earned, r.pf, r.pt, r.tds, r.net])])}>Download all</Button>
        {!past && <Button icon={gen > 0 && gen < 100 ? Loader2 : FileText} loading={gen > 0 && gen < 100} onClick={generate} disabled={gen === 100}>{gen === 100 ? 'Generated' : 'Generate payslips'}</Button>}</>} />
      {gen > 0 && gen < 100 && <div className="mb-4 overflow-hidden rounded-full bg-line"><motion.div className="h-2 bg-brand" animate={{ width: `${gen}%` }} /></div>}
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat i={0} label="Employees" num={rows.length} sub={month} icon={FileText} />
        <Stat i={1} label="Generated" num={rows.filter((r) => r.generated).length} sub="Ready to share" icon={CheckCircle2} tone="info" />
        <Stat i={2} label="Shared" num={rows.filter((r) => r.shared).length} sub="Delivered on app" icon={Send} tone="vio" />
        <Stat i={3} label="Total net pay" num={rows.reduce((a, r) => a + r.net, 0)} prefix="₹" sub="After deductions" icon={Mail} tone="warn" />
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-2"><SearchBox value={q} onChange={setQ} className="w-72" />
        {sel.length > 0 && <Button size="sm" icon={Send} onClick={() => share(sel)}>Share {sel.length} selected</Button>}</div>
      <DataTable minWidth={980} selectable selected={sel} onSelect={setSel} rows={rows} cols={[
        { key: 'name', header: 'Employee', render: (r: any) => <PersonCell name={r.name} sub={`${r.id} · ${r.role}`} /> },
        { key: 'days', header: 'Paid days' }, { key: 'earned', header: 'Gross', render: (r: any) => inr(r.earned), sort: (r: any) => r.earned },
        { key: 'ded', header: 'Deductions', render: (r: any) => <span className="text-red-600">-{inr(r.pf + r.pt + r.tds)}</span> },
        { key: 'net', header: 'Net pay', render: (r: any) => <b>{inr(r.net)}</b>, sort: (r: any) => r.net },
        { key: 'st', header: 'Status', render: (r: any) => <Badge tone={r.shared ? 'ok' : r.generated ? 'info' : 'neu'}>{r.shared ? 'Shared' : r.generated ? 'Generated' : 'Not generated'}</Badge> },
        { key: 'x', header: '', render: (r: any) => <div className="flex gap-1">
          <button aria-label="Preview" onClick={() => setView(r)} className="rounded-lg p-1.5 hover:bg-soft"><Eye className="h-4 w-4 text-muted" /></button>
          <button aria-label="Download" onClick={() => downloadText(`payslip-${r.id}-${month}.txt`, slipText(r))} className="rounded-lg p-1.5 hover:bg-soft"><Download className="h-4 w-4 text-muted" /></button>
          <button aria-label="Share" onClick={() => share([r.id])} className="rounded-lg p-1.5 hover:bg-soft"><Send className="h-4 w-4 text-brand-700" /></button></div> },
      ]} />
      <Modal open={!!view} onClose={() => setView(null)} width={620} title={`Payslip · ${month}`}>
        {view && <div className="p-6">
          <div className="rounded-2xl border border-line p-6">
            <div className="flex items-start justify-between border-b border-line pb-4"><div><BrandLogo color className="h-6" /><div className="mt-1 text-[13px] font-bold text-ink">Budgetree Technology Pvt. Ltd.</div><div className="text-xs text-muted">Greater Noida, Uttar Pradesh</div></div><Badge tone="info">{month}</Badge></div>
            <div className="mt-4 flex items-center gap-3"><Avatar name={view.name} size={44} /><div><b>{view.name}</b><div className="text-xs text-muted">{view.id} · {view.role} · {view.dept}</div></div><div className="ml-auto text-right text-xs text-muted">Paid days<div className="text-base font-bold text-ink">{view.days}</div></div></div>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 text-[13px]">
              <div><div className="mb-2 text-[11px] font-bold uppercase text-muted">Earnings</div>{[['Basic', view.earned * 0.5], ['HRA', view.earned * 0.2], ['Special allowance', view.earned * 0.3]].map(([a, b]: any) => <div key={a} className="flex justify-between py-1"><span>{a}</span><b>{inr(b)}</b></div>)}<div className="mt-1 flex justify-between border-t border-line pt-2 font-bold"><span>Gross</span><span>{inr(view.earned)}</span></div></div>
              <div><div className="mb-2 text-[11px] font-bold uppercase text-muted">Deductions</div>{[['Provident fund', view.pf], ['Professional tax', view.pt], ['TDS', view.tds]].map(([a, b]: any) => <div key={a} className="flex justify-between py-1"><span>{a}</span><b>{inr(b)}</b></div>)}<div className="mt-1 flex justify-between border-t border-line pt-2 font-bold"><span>Total</span><span>{inr(view.pf + view.pt + view.tds)}</span></div></div>
            </div>
            <div className="mt-5 flex items-center justify-between rounded-xl bg-brand p-4 text-white"><span className="font-semibold">Net pay</span><span className="text-xl font-extrabold">{inr(view.net)}</span></div>
          </div>
          <div className="mt-4 flex justify-end gap-2.5"><Button kind="secondary" icon={Printer} onClick={() => window.print()}>Print</Button><Button kind="secondary" icon={Download} onClick={() => downloadText(`payslip-${view.id}-${month}.txt`, slipText(view))}>Download</Button><Button icon={Send} onClick={() => { share([view.id]); setView(null); }}>Share</Button></div>
        </div>}
      </Modal>
    </div>
  );
}
