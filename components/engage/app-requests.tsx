'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { Smartphone, Check, X } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, Badge, Button } from '@/components/ui';
import { useEngage } from '@/lib/engage';
import { useApp, useUI } from '@/lib/store';
import { inr } from '@/lib/data';
import { isHRStaff } from '@/lib/hrteam';

export function AppRequests({ tickets, kinds }: { tickets?: boolean; kinds?: string[] }) {
  const e = useEngage(); const { openPayment } = useUI();
  const people = useApp((s) => s.people);
  const all = e.empReqs.filter((r) => r.status === 'Pending' && (tickets ? r.kind === 'ticket' : r.kind !== 'ticket') && (!kinds || kinds.includes(r.kind)));
  const list = all.filter((r) => !isHRStaff(r.who, people)); const toMgmt = all.length - list.length;
  if (!list.length) return null;
  const approve = (id: string) => {
    const r = e.empReqs.find((x) => x.id === id)!; const app = useApp.getState(); const p = app.people.find((x) => x.name === r.who);
    if (r.kind === 'advance' && r.amount) {
      return openPayment({ title: `Disburse advance - ${r.who}`, subtitle: r.detail, amount: r.amount, purpose: `Salary advance - ${r.who}`, source: 'wallet', otp: r.amount >= 10000, lines: [{ label: 'Recovery', value: 'Next payroll' }], onSuccess: () => { useEngage.getState().setReq(id, 'Approved'); if (p) app.setPay(p.id, { advance: (app.payroll[p.id]?.advance || 0) + r.amount! }); toast.success('Advance approved and paid'); } });
    }
    if (r.kind === 'ticket') { e.setReq(id, 'Resolved'); return toast.success('Ticket resolved - employee notified'); }
    if (r.kind === 'claim' && p && r.amount) app.setPay(p.id, { reimb: (app.payroll[p.id]?.reimb || 0) + r.amount });
    e.setReq(id, 'Approved'); toast.success(`${r.title} approved`, { description: r.kind === 'claim' ? 'Added to this month’s payroll' : `${r.who} is notified on the app` });
  };
  return (
    <div className="mb-6 rounded-3xl border border-brand-200 bg-brand-50/50 p-4">
      <div className="mb-3 flex items-center gap-2 text-[13px] font-bold text-brand-800"><Smartphone className="h-4 w-4" />New from the employee app<Badge tone="ok">{list.length}</Badge>{toMgmt > 0 && <span className="ml-auto text-[11px] font-semibold text-muted">{toMgmt} from the HR team go to management</span>}</div>
      <div className="space-y-2"><AnimatePresence mode="popLayout">{list.map((r) => (
        <motion.div layout key={r.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40 }} className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-3 shadow-card">
          <Avatar name={r.who} size={36} /><div className="min-w-0 flex-1"><div className="text-[13px]"><b>{r.who}</b> · {r.title}</div><div className="truncate text-xs text-muted">{r.detail}{r.amount ? ` · ${inr(r.amount)}` : ''} · {r.date}</div></div>
          <Badge tone="info">{r.kind}</Badge>
          <Button size="sm" kind="secondary" icon={X} onClick={() => { e.setReq(r.id, 'Rejected'); toast('Rejected - employee notified'); }}>Reject</Button><Button size="sm" icon={Check} onClick={() => approve(r.id)}>{r.kind === 'ticket' ? 'Resolve' : 'Approve'}</Button>
        </motion.div>))}</AnimatePresence></div>
    </div>
  );
}
