'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, CheckSquare, Coins, Wallet, UserPlus, TrendingUp, Crown } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Badge, LineTabs, Modal, Field, Avatar, Empty, Stat } from '@/components/ui';
import { useEngage } from '@/lib/engage';
import { useApp, useUI } from '@/lib/store';
import { upgrade, Sub } from '@/lib/plans';
import { audit } from '@/lib/audit';
import { inr } from '@/lib/data';

const ICON: Record<string, any> = { 'Upgrade request': Crown, 'Payroll release': Wallet, 'Salary revision': TrendingUp, 'New hire': UserPlus, 'Large advance': Coins };
export default function Approvals() {
  const e = useEngage(); const { openPayment } = useUI();
  const [tab, setTab] = useState('Pending');
  const [rej, setRej] = useState<string | null>(null); const [reason, setReason] = useState(''); const [err, setErr] = useState('');
  const list = e.mgmtApprovals.filter((a) => (tab === 'Pending' ? a.status === 'Pending' : a.status !== 'Pending'));
  const budgetP = e.budgetReqs.filter((b) => b.status === 'Pending');
  const decide = (id: string, ok: boolean, note?: string) => {
    const a = e.mgmtApprovals.find((x) => x.id === id)! as any;
    if (ok && a.type === 'Upgrade request' && a.ref) {
      const u = upgrade(e.sub as Sub, a.ref);
      const finish = (txn?: string) => {
        const st = useEngage.getState();
        st.set({ sub: u.next, mgmtApprovals: st.mgmtApprovals.map((x) => (x.id === id ? { ...x, status: 'Approved' } : x)), invoices: u.charge ? [{ id: `INV-${(txn || Date.now().toString(36)).slice(-4).toUpperCase()}`, date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }), desc: `${u.name} add-on`, amount: Math.round(u.charge), status: 'Paid' }, ...st.invoices] : st.invoices });
        audit('Approved upgrade', `${u.name} · ${inr(u.charge)}`); toast.success(`${u.name} is now on`, { description: 'HR can use it right away' });
      };
      if (!u.charge) return finish();
      return openPayment({ title: `Pay for ${u.name}`, subtitle: `Requested by ${a.by}`, amount: Math.round(u.charge), purpose: `Engage add-on - ${u.name}`, source: 'gateway', otp: u.charge > 50000, lines: [{ label: 'Monthly cost', value: `${inr(u.diff)} / month` }, { label: 'Billed for', value: u.months === 12 ? '12 months (yearly plan)' : 'This month' }, { label: 'GST 18%', value: 'Included' }], onSuccess: finish });
    }
    e.set({ mgmtApprovals: e.mgmtApprovals.map((x) => (x.id === id ? { ...x, status: ok ? 'Approved' : 'Rejected', detail: note ? `${x.detail} · Reason: ${note}` : x.detail } : x)) });
    if (ok && a.type === 'Salary revision') { const p = useApp.getState().people.find((x) => a.title.startsWith(x.name)); if (p && a.amount) useApp.getState().updatePerson(p.id, { ctc: a.amount }); }
    toast.success(ok ? `${a.type} approved` : `${a.type} rejected`, { description: ok ? 'HR has been notified to proceed' : 'HR has been notified with your reason' });
  };
  return (
    <div>
      <PageHeader title="Approvals" sub="Decisions that need leadership sign-off" />
      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat i={0} label="Waiting" num={e.mgmtApprovals.filter((a) => a.status === 'Pending').length} sub="Need your decision" icon={CheckSquare} tone="warn" />
        <Stat i={1} label="Value pending" num={e.mgmtApprovals.filter((a) => a.status === 'Pending').reduce((x, a) => x + (a.amount || 0), 0)} prefix="₹" sub="Across requests" icon={Wallet} />
        <Stat i={2} label="Budget requests" num={budgetP.length} sub="See Budgets" icon={Coins} tone="vio" />
        <Stat i={3} label="Decided this month" num={e.mgmtApprovals.filter((a) => a.status !== 'Pending').length + 9} sub="Avg 6 hrs to decide" icon={Check} tone="info" />
      </div>
      <LineTabs id="ma" tabs={['Pending', 'Decided']} value={tab} onChange={setTab} counts={{ Pending: e.mgmtApprovals.filter((a) => a.status === 'Pending').length }} />
      <div className="mt-5 space-y-3">
        <AnimatePresence mode="popLayout">
          {list.map((a) => { const I = ICON[a.type] || CheckSquare; return (
            <motion.div layout key={a.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 60 }} className="flex flex-wrap items-center gap-4 rounded-3xl border border-line/80 bg-white p-5 shadow-card">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-700"><I className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><b className="text-[14px]">{a.title}</b><Badge tone="info">{a.type}</Badge></div><div className="mt-0.5 text-xs text-muted">{a.detail}</div><div className="mt-1 flex items-center gap-1.5 text-[11px] text-muted"><Avatar name={a.by} size={18} />Raised by {a.by} · {a.date}</div></div>
              {a.amount && <div className="text-right"><div className="text-lg font-extrabold">{inr(a.amount)}</div><div className="text-[11px] text-muted">{a.type === 'Salary revision' || a.type === 'New hire' ? 'per month' : 'total'}</div></div>}
              {a.status === 'Pending' ? <div className="flex gap-2"><Button kind="secondary" icon={X} onClick={() => { setReason(''); setErr(''); setRej(a.id); }}>Reject</Button><Button icon={Check} onClick={() => decide(a.id, true)}>{a.type === 'Upgrade request' ? 'Approve and pay' : 'Approve'}</Button></div> : <Badge tone={a.status === 'Approved' ? 'ok' : 'bad'}>{a.status}</Badge>}
            </motion.div>); })}
        </AnimatePresence>
        {!list.length && <Empty icon={CheckSquare} title={tab === 'Pending' ? 'Nothing waiting for you' : 'No decisions yet'} />}
      </div>
      <Modal open={!!rej} onClose={() => setRej(null)} width={460} title="Reject request" sub="HR will see your reason">
        <div className="space-y-4 p-6"><Field label="Reason" req error={err}><textarea rows={3} value={reason} onChange={(ev) => setReason(ev.target.value.slice(0, 300))} className="w-full rounded-xl border border-line p-3 text-[13px] outline-none focus:border-brand-500" /></Field>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setRej(null)}>Cancel</Button><Button kind="danger" onClick={() => { if (reason.trim().length < 10) return setErr('Give a reason of at least 10 characters'); decide(rej!, false, reason.trim()); setRej(null); }}>Reject</Button></div></div>
      </Modal>
    </div>
  );
}
