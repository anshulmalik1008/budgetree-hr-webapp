'use client';
import { useState } from 'react';
import { TrendingUp, Plus, IndianRupee, Target, CheckCircle2, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Stat, Badge, Chips, Modal, Field, Input, Select, Person as PersonCell, Progress } from '@/components/ui';
import { DataTable } from '@/components/table';
import { useEngage, uid, Incentive } from '@/lib/engage';
import { useApp, useUI } from '@/lib/store';
import { inr } from '@/lib/data';

const TYPES = ['Sales', 'Milestone', 'Referral', 'Project milestone', 'L&D', 'Fitness'] as const;
export default function Incentives() {
  const e = useEngage(); const people = useApp((s) => s.people).filter((p) => p.status !== 'Inactive'); const { openPayment } = useUI();
  const [type, setType] = useState('All');
  const [edit, setEdit] = useState<any>(null); const [err, setErr] = useState<Record<string, string>>({});
  const [upd, setUpd] = useState<{ i: Incentive; v: string } | null>(null); const [uErr, setUErr] = useState('');
  const list = e.incentives.filter((i) => type === 'All' || i.type === type);
  const status = (a: number, t: number, cur: Incentive['status']) => (cur === 'Paid' ? 'Paid' : a >= t ? 'Earned' : 'In progress');
  const save = () => {
    const x: Record<string, string> = {};
    if (edit.name.trim().length < 4) x.name = 'Plan name is required';
    if (!Number(edit.target) || Number(edit.target) <= 0) x.target = 'Target must be greater than 0';
    if (!Number(edit.payout) || Number(edit.payout) < 100 || Number(edit.payout) > 500000) x.payout = 'Payout must be ₹100 - ₹5,00,000';
    setErr(x); if (Object.keys(x).length) return;
    const row = { ...edit, name: edit.name.trim(), target: Number(edit.target), payout: Number(edit.payout), achieved: Number(edit.achieved || 0) };
    row.status = status(row.achieved, row.target, edit.status || 'In progress');
    e.set({ incentives: edit.id ? e.incentives.map((x2) => (x2.id === edit.id ? row : x2)) : [{ ...row, id: uid('IN') }, ...e.incentives] });
    toast.success(edit.id ? 'Plan updated' : 'Incentive plan created'); setEdit(null);
  };
  const pay = (ids: string[]) => {
    const rows = e.incentives.filter((i) => ids.includes(i.id)); const amt = rows.reduce((a, r) => a + r.payout, 0);
    openPayment({ title: rows.length > 1 ? `Pay ${rows.length} incentives` : `Pay incentive - ${rows[0].who}`, subtitle: 'Sent to verified bank accounts', amount: amt, purpose: 'Incentive payout', source: 'wallet', otp: amt >= 10000,
      lines: rows.map((r) => ({ label: `${r.who} · ${r.name}`, value: inr(r.payout) })),
      onSuccess: () => { const st = useEngage.getState(); st.set({ incentives: st.incentives.map((x) => (ids.includes(x.id) ? { ...x, status: 'Paid' } : x)) }); toast.success('Incentives paid'); } });
  };
  const earned = e.incentives.filter((i) => i.status === 'Earned');
  return (
    <div>
      <PageHeader title="Incentives" sub="Sales, milestone, referral, project, learning and fitness incentives" actions={<>{earned.length > 0 && <Button kind="secondary" icon={IndianRupee} onClick={() => pay(earned.map((x) => x.id))}>Pay all earned ({inr(earned.reduce((a, x) => a + x.payout, 0))})</Button>}<Button icon={Plus} onClick={() => { setErr({}); setEdit({ name: '', type: 'Sales', who: people[0].name, target: '', achieved: '0', payout: '' }); }}>New plan</Button></>} />
      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat i={0} label="Active plans" num={e.incentives.filter((i) => i.status === 'In progress').length} sub="In progress" icon={Target} />
        <Stat i={1} label="Earned, unpaid" num={earned.reduce((a, x) => a + x.payout, 0)} prefix="₹" sub={`${earned.length} people`} icon={TrendingUp} tone="warn" />
        <Stat i={2} label="Paid this quarter" num={e.incentives.filter((i) => i.status === 'Paid').reduce((a, x) => a + x.payout, 0) + 42000} prefix="₹" sub="Incentive payouts" icon={CheckCircle2} tone="info" />
        <Stat i={3} label="Plan types" num={TYPES.length} sub="Sales to fitness" icon={IndianRupee} tone="vio" />
      </div>
      <div className="mb-4"><Chips items={['All', ...TYPES]} value={type} onChange={setType} /></div>
      <DataTable minWidth={960} rows={list} cols={[
        { key: 'who', header: 'Employee', render: (i: Incentive) => <PersonCell name={i.who} sub={i.type} /> }, { key: 'name', header: 'Plan' },
        { key: 'p', header: 'Progress', render: (i: Incentive) => <div className="w-40"><div className="mb-1 text-[11px] text-muted">{i.target > 1000 ? inr(i.achieved) : i.achieved} / {i.target > 1000 ? inr(i.target) : i.target}</div><Progress value={(i.achieved / i.target) * 100} /></div> },
        { key: 'payout', header: 'Payout', render: (i: Incentive) => <b>{inr(i.payout)}</b> },
        { key: 'status', header: 'Status', render: (i: Incentive) => <Badge tone={i.status === 'Paid' ? 'ok' : i.status === 'Earned' ? 'warn' : 'info'}>{i.status}</Badge> },
        { key: 'x', header: '', render: (i: Incentive) => <div className="flex gap-1">{i.status === 'In progress' && <Button size="sm" kind="secondary" onClick={() => { setUErr(''); setUpd({ i, v: String(i.achieved) }); }}>Update</Button>}{i.status === 'Earned' && <Button size="sm" onClick={() => pay([i.id])}>Pay</Button>}<button aria-label="Edit plan" onClick={() => { setErr({}); setEdit({ ...i, target: String(i.target), achieved: String(i.achieved), payout: String(i.payout) }); }} className="rounded-lg p-1.5 hover:bg-soft"><Pencil className="h-4 w-4 text-muted" /></button></div> },
      ]} />
      <Modal open={!!edit} onClose={() => setEdit(null)} width={520} title={edit?.id ? 'Edit incentive plan' : 'New incentive plan'}>
        {edit && <div className="grid gap-4 p-6 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label="Plan name" req error={err.name}><Input value={edit.name} onChange={(ev) => setEdit({ ...edit, name: ev.target.value.slice(0, 50) })} placeholder="e.g. Q1 sales target" /></Field></div>
          <Field label="Type"><Select value={edit.type} onChange={(v) => setEdit({ ...edit, type: v })} options={[...TYPES]} /></Field>
          <Field label="Employee"><Select value={edit.who} onChange={(v) => setEdit({ ...edit, who: v })} options={people.map((p) => p.name)} /></Field>
          <Field label="Target" req error={err.target} hint="Amount in ₹ or a count"><Input value={edit.target} onChange={(ev) => setEdit({ ...edit, target: ev.target.value.replace(/\D/g, '').slice(0, 9) })} /></Field>
          <Field label="Payout (₹)" req error={err.payout}><Input value={edit.payout} onChange={(ev) => setEdit({ ...edit, payout: ev.target.value.replace(/\D/g, '').slice(0, 6) })} /></Field>
          <div className="flex justify-end gap-2.5 sm:col-span-2"><Button kind="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button onClick={save}>Save plan</Button></div>
        </div>}
      </Modal>
      <Modal open={!!upd} onClose={() => setUpd(null)} width={420} title="Update achievement" sub={upd ? `${upd.i.who} · ${upd.i.name}` : ''}>
        {upd && <div className="space-y-4 p-6"><Field label="Achieved so far" req error={uErr} hint={`Target ${upd.i.target.toLocaleString('en-IN')}`}><Input value={upd.v} onChange={(ev) => setUpd({ ...upd, v: ev.target.value.replace(/\D/g, '').slice(0, 9) })} /></Field>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setUpd(null)}>Cancel</Button><Button onClick={() => { if (upd.v === '') return setUErr('Enter a number'); const a = Number(upd.v); e.set({ incentives: e.incentives.map((x) => (x.id === upd.i.id ? { ...x, achieved: a, status: status(a, x.target, x.status) } : x)) }); toast.success(a >= upd.i.target ? 'Target hit - incentive earned' : 'Progress updated'); setUpd(null); }}>Save</Button></div></div>}
      </Modal>
    </div>
  );
}
