'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Sliders, CheckCheck, Smartphone, UserPlus, Inbox } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { AppRequests } from '@/components/engage/app-requests';
import { Button, Badge, toneOf, Person as PersonCell, LineTabs, Chips, SearchBox, Select, Empty, Modal, Field, Input } from '@/components/ui';
import { DataTable } from '@/components/table';
import { useApp, useUI } from '@/lib/store';
import { LEAVE_REQUESTS, CLAIMS, REGULARIZATIONS, ADVANCE_REQUESTS, inr } from '@/lib/data';
import { downloadCSV } from '@/lib/download';

const TABS = ['Leave Requests', 'Reimbursement Requests', 'Advance Requests', 'Regularization', 'Device Verification', 'New Joinee Requests'];

export default function Requests() {
  const s = useApp();
  const router = useRouter();
  const { openPayment } = useUI();
  const [tab, setTab] = useState('Leave Requests');
  const [view, setView] = useState('Pending (my approvals)');
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<string[]>([]);
  const [rejectFor, setRejectFor] = useState<{ kind: any; id: string; who: string } | null>(null);
  const [reason, setReason] = useState('');
  const pend = (o: Record<string, string>) => Object.values(o).filter((v) => v === 'Pending').length;
  const counts = { 'Leave Requests': pend(s.leaveStatus), 'Reimbursement Requests': pend(s.claimStatus), 'Advance Requests': pend(s.advStatus), Regularization: pend(s.regStatus) };
  const isPend = view.startsWith('Pending');
  const flt = (who: string, st: string) => (!q || who.toLowerCase().includes(q.toLowerCase())) && (isPend ? st === 'Pending' : st !== 'Pending');

  const actions = (kind: 'leaveStatus' | 'claimStatus' | 'regStatus' | 'advStatus', id: string, who: string, onApprove?: () => void) =>
    s[kind][id] === 'Pending' ? (
      <div className="flex gap-2">
        <Button size="sm" kind="secondary" onClick={() => { setRejectFor({ kind, id, who }); setReason(''); }}>Reject</Button>
        <Button size="sm" onClick={() => (onApprove ? onApprove() : (s.setStatus(kind, id, 'Approved'), toast.success(`Approved for ${who}`)))}>Approve</Button>
      </div>
    ) : <Badge tone={toneOf(s[kind][id])}>{s[kind][id]}</Badge>;

  const bulkApprove = () => {
    const map: Record<string, any> = { 'Leave Requests': 'leaveStatus', 'Reimbursement Requests': 'claimStatus', Regularization: 'regStatus' };
    const k = map[tab];
    if (!k) return toast.info('Approve advances one by one - each needs a payout');
    if (!sel.length) return toast.error('Select requests to approve');
    sel.forEach((id) => s.setStatus(k, id, 'Approved'));
    toast.success(`${sel.length} requests approved`); setSel([]);
  };

  let content: React.ReactNode;
  if (tab === 'Leave Requests') {
    content = <DataTable selectable={isPend} selected={sel} onSelect={setSel} minWidth={1000} empty="No pending leave requests" rows={LEAVE_REQUESTS.filter((l) => flt(l.who, s.leaveStatus[l.id]))} cols={[
      { key: 'who', header: 'Staff', render: (l: any) => <PersonCell name={l.who} /> }, { key: 'type', header: 'Leave type' }, { key: 'dates', header: 'Dates' }, { key: 'days', header: 'Days' }, { key: 'reason', header: 'Reason' }, { key: 'level', header: 'Approval' },
      { key: 'a', header: '', render: (l: any) => actions('leaveStatus', l.id, l.who) },
    ]} />;
  } else if (tab === 'Reimbursement Requests') {
    const rows = CLAIMS.filter((c) => flt(c.who, s.claimStatus[c.id]));
    content = <DataTable selectable={isPend} selected={sel} onSelect={setSel} minWidth={1000} empty="No pending claims" rows={rows} cols={[
      { key: 'who', header: 'Staff', render: (c: any) => <PersonCell name={c.who} /> }, { key: 'date', header: 'Claim date' }, { key: 'cat', header: 'Category' }, { key: 'desc', header: 'Description' },
      { key: 'amount', header: 'Amount', render: (c: any) => <b>{inr(c.amount)}</b> }, { key: 'r', header: 'Receipt', render: () => <Badge tone="info">Receipt</Badge> },
      { key: 'a', header: '', render: (c: any) => <div className="flex items-center gap-2"><Button size="sm" kind="link" onClick={() => router.push('/hr/requests/claim?id=' + c.id)}>View</Button>{actions('claimStatus', c.id, c.who)}</div> },
    ]} total={['Total', '', '', '', inr(rows.reduce((a, c) => a + c.amount, 0)), '', '']} />;
  } else if (tab === 'Advance Requests') {
    content = <DataTable minWidth={900} empty="No pending advance requests" rows={ADVANCE_REQUESTS.filter((a) => flt(a.who, s.advStatus[a.id]))} cols={[
      { key: 'who', header: 'Staff', render: (a: any) => <PersonCell name={a.who} /> }, { key: 'type', header: 'Type' }, { key: 'amount', header: 'Amount', render: (a: any) => <b>{inr(a.amount)}</b> },
      { key: 'emi', header: 'EMI', render: (a: any) => `${inr(a.emi)} × ${a.months}` },
      { key: 'x', header: '', render: (a: any) => actions('advStatus', a.id, a.who, () => openPayment({
        title: `Approve & disburse - ${a.who}`, subtitle: a.type, amount: a.amount, purpose: `Advance disbursal - ${a.who}`,
        lines: [{ label: 'Recovery', value: `${inr(a.emi)} per month × ${a.months}` }, { label: 'Starts', value: 'January 2027 payroll' }],
        onSuccess: () => { s.setStatus('advStatus', a.id, 'Approved'); toast.success(`${inr(a.amount)} disbursed to ${a.who}`); },
      })) },
    ]} />;
  } else if (tab === 'Regularization') {
    content = <DataTable selectable={isPend} selected={sel} onSelect={setSel} minWidth={1000} empty="No pending regularizations" rows={REGULARIZATIONS.filter((r) => flt(r.who, s.regStatus[r.id]))} cols={[
      { key: 'who', header: 'Staff', render: (r: any) => <PersonCell name={r.who} /> }, { key: 'date', header: 'Date' }, { key: 'req', header: 'Request' }, { key: 'change', header: 'Requested change' }, { key: 'reason', header: 'Reason' },
      { key: 'a', header: '', render: (r: any) => actions('regStatus', r.id, r.who) },
    ]} />;
  } else {
    content = <Empty icon={tab === 'Device Verification' ? Smartphone : UserPlus} title={`No pending ${tab.toLowerCase()}`} sub={tab === 'Device Verification' ? 'When staff log in from a new phone, approve the device here.' : 'Staff who join using your invite link appear here for approval.'} action={<Button kind="secondary" onClick={() => router.push('/hr/team')}>Go to My Team</Button>} />;
  }

  return (
    <div>
      <PageHeader title="Requests" sub="Everything waiting for approval in one inbox" actions={<>
        <Button kind="secondary" icon={Sliders} onClick={() => router.push('/hr/team?tab=Approval Flows')}>Approval flows</Button>
        <Button icon={Download} onClick={() => downloadCSV('requests', [['Type', 'Staff', 'Detail', 'Status'], ...LEAVE_REQUESTS.map((l) => ['Leave', l.who, l.dates, s.leaveStatus[l.id]]), ...CLAIMS.map((c) => ['Claim', c.who, c.amount, s.claimStatus[c.id]]), ...REGULARIZATIONS.map((r) => ['Regularization', r.who, r.date, s.regStatus[r.id]])])}>Download report</Button>
      </>} />
      <AppRequests />
      <LineTabs id="req" tabs={TABS} value={tab} onChange={(t) => { setTab(t); setSel([]); }} counts={counts} />
      <div className="my-4 flex flex-wrap items-center gap-3">
        <Chips items={['Pending (my approvals)', 'History']} value={view} onChange={(v) => { setView(v); setSel([]); }} />
        <SearchBox value={q} onChange={setQ} placeholder="Search staff by name" className="w-full sm:w-60" />
        <Select value="All departments" options={['All departments', 'Engineering', 'Sales', 'People']} className="w-44" label="Department" />
        <div className="flex-1" />
        {isPend && sel.length > 0 && <Button icon={CheckCheck} onClick={bulkApprove}>Approve {sel.length} selected</Button>}
      </div>
      <AnimatePresence mode="wait"><motion.div key={tab + view} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{content}</motion.div></AnimatePresence>

      <Modal open={!!rejectFor} onClose={() => setRejectFor(null)} width={460} title="Reject request" sub={rejectFor?.who}>
        <div className="space-y-4 p-6">
          <Field label="Reason for rejection" req error={reason && reason.trim().length < 5 ? 'Write at least 5 characters' : null} hint="The employee will see this reason in the app">
            <Input autoFocus value={reason} onChange={(e) => setReason(e.target.value.slice(0, 150))} placeholder="e.g. Overlaps with the release week" />
          </Field>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setRejectFor(null)}>Cancel</Button>
            <Button kind="danger" disabled={reason.trim().length < 5} onClick={() => { s.setStatus(rejectFor!.kind, rejectFor!.id, 'Rejected'); toast('Request rejected', { description: reason }); setRejectFor(null); }}>Reject</Button></div>
        </div>
      </Modal>
    </div>
  );
}
