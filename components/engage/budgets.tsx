'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Coins, Wallet, Plus, Download, Check, X, PiggyBank, Globe2, Trophy, Crown, Pencil, RotateCcw, Layers } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Card, Stat, Badge, LineTabs, Avatar, Person as PersonCell, Modal, Field, Input, Select, Chips, Progress } from '@/components/ui';
import { DataTable } from '@/components/table';
import { useEngage, uid } from '@/lib/engage';
import { useApp, useUI } from '@/lib/store';
import { inr } from '@/lib/data';
import { downloadCSV } from '@/lib/download';

export function BudgetsPage({ mode }: { mode: 'hr' | 'mgmt' }) {
  const e = useEngage(); const people = useApp((s) => s.people); const { openPayment } = useUI();
  const tabs = mode === 'hr' ? ['Giving budgets', 'Department budgets', 'Wallets', 'Redemptions', 'Points ledger', 'Point value'] : ['Department budgets', 'Budget requests', 'Wallets', 'Budget rules'];
  const [tab, setTab] = useState(tabs[0]);
  const [edit, setEdit] = useState<{ name: string; v: string } | null>(null);
  const [alloc, setAlloc] = useState<{ dept: string; v: string } | null>(null);
  const [wal, setWal] = useState(false); const [wf, setWf] = useState({ name: '', owner: 'Anshul Malik', criteria: 'All employees' }); const [wErr, setWErr] = useState('');
  const [topAll, setTopAll] = useState(false); const [topV, setTopV] = useState('1000'); const [err, setErr] = useState('');
  const [rule, setRule] = useState('Final approver');
  const totalAlloc = e.deptBudgets.reduce((a, d) => a + d.allocated, 0); const totalUsed = e.deptBudgets.reduce((a, d) => a + d.used, 0);
  const pv = e.pointValue;
  const fund = (dept: string, amt: number, after?: () => void) => openPayment({
    title: `Fund ${dept} budget`, subtitle: `${amt.toLocaleString('en-IN')} points · 1 point = ₹${pv}`, amount: amt * pv, purpose: `Reward budget - ${dept}`, source: 'either', otp: amt * pv >= 10000,
    lines: [{ label: 'Points', value: amt.toLocaleString('en-IN') }, { label: 'Point value', value: `₹${pv}` }, { label: 'Goes to', value: `${dept} rewards wallet` }],
    onSuccess: () => { const st = useEngage.getState(); st.set({ deptBudgets: st.deptBudgets.map((d) => (d.dept === dept ? { ...d, allocated: d.allocated + amt } : d)) }); after?.(); toast.success(`${dept} budget increased by ${amt.toLocaleString('en-IN')} points`); },
  });
  return (
    <div>
      <PageHeader title={mode === 'hr' ? 'Rewards & budgets' : 'Budgets'} sub="Who can give, how much, and where the points go" actions={mode === 'hr' ? <Button icon={Coins} onClick={() => setTopAll(true)}>Top up all managers</Button> : <Button icon={PiggyBank} onClick={() => setAlloc({ dept: e.deptBudgets[0].dept, v: '10000' })}>Allocate budget</Button>} />
      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat i={0} label="Allocated" num={totalAlloc} suffix=" pts" sub="All departments" icon={Coins} />
        <Stat i={1} label="Used" num={totalUsed} suffix=" pts" sub={`${Math.round((totalUsed / totalAlloc) * 100)}% utilised`} icon={Trophy} tone="info" />
        <Stat i={2} label="Wallet balance" num={e.wallets.reduce((a, w) => a + w.balance, 0)} prefix="₹" sub={`${e.wallets.length} wallets`} icon={Wallet} tone="vio" />
        <Stat i={3} label="Points redeemed" num={e.orders.filter((o) => o.kind === 'redeem' && o.status !== 'Revoked').reduce((a, o) => a + o.pts, 0)} sub="Gift cards, merch & more" icon={Crown} tone="warn" />
      </div>
      <LineTabs id="bud" tabs={tabs} value={tab} onChange={setTab} counts={{ 'Budget requests': e.budgetReqs.filter((b) => b.status === 'Pending').length }} />
      <div className="mt-5">
        {tab === 'Giving budgets' && <DataTable rows={Object.entries(e.budgets).map(([name, v]) => ({ id: name, name, v }))} cols={[
          { key: 'name', header: 'Person', render: (r: any) => <PersonCell name={r.name} sub={people.find((p) => p.name === r.name)?.role || (r.name === 'CEO' ? 'Management' : r.name === 'Anshul Malik' ? 'HR Admin' : '')} /> },
          { key: 'v', header: 'Budget left', render: (r: any) => <b>{r.v.toLocaleString('en-IN')} pts</b>, sort: (r: any) => r.v },
          { key: 'x', header: '', render: (r: any) => <Button size="sm" kind="secondary" icon={Pencil} onClick={() => { setErr(''); setEdit({ name: r.name, v: String(r.v) }); }}>Edit</Button> },
        ]} />}
        {tab === 'Department budgets' && <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{e.deptBudgets.map((d, i) => { const pc = (d.used / d.allocated) * 100; return (
          <motion.div key={d.dept} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="rounded-3xl border border-line/80 bg-white p-5 shadow-card">
            <div className="flex items-center justify-between"><b>{d.dept}</b><Badge tone={pc > 85 ? 'bad' : pc > 60 ? 'warn' : 'ok'}>{Math.round(pc)}% used</Badge></div>
            <div className="mt-3 text-2xl font-extrabold">{(d.allocated - d.used).toLocaleString('en-IN')} <span className="text-sm font-semibold text-muted">pts left</span></div>
            <Progress value={pc} tone={pc > 85 ? 'red' : pc > 60 ? 'amber' : 'brand'} className="mt-3" />
            <div className="mt-2 text-xs text-muted">{d.used.toLocaleString('en-IN')} of {d.allocated.toLocaleString('en-IN')} used</div>
            <Button size="sm" kind="secondary" className="mt-4 w-full" icon={Plus} onClick={() => { setErr(''); setAlloc({ dept: d.dept, v: '5000' }); }}>Add budget</Button>
          </motion.div>); })}</div>}
        {tab === 'Budget requests' && <DataTable rows={e.budgetReqs} empty="No budget requests" cols={[
          { key: 'dept', header: 'Department', render: (b: any) => <b>{b.dept}</b> }, { key: 'by', header: 'Requested by', render: (b: any) => <PersonCell name={b.by} /> },
          { key: 'amount', header: 'Points', render: (b: any) => b.amount.toLocaleString('en-IN') }, { key: 'reason', header: 'Reason' },
          { key: 'status', header: 'Status', render: (b: any) => <Badge tone={b.status === 'Approved' ? 'ok' : b.status === 'Pending' ? 'warn' : 'bad'}>{b.status}</Badge> },
          { key: 'x', header: '', render: (b: any) => b.status === 'Pending' ? <div className="flex gap-1"><Button size="sm" icon={Check} onClick={() => fund(b.dept, b.amount, () => { const st = useEngage.getState(); st.set({ budgetReqs: st.budgetReqs.map((x) => (x.id === b.id ? { ...x, status: 'Approved' } : x)) }); })}>Approve & fund</Button><Button size="sm" kind="secondary" icon={X} onClick={() => { e.set({ budgetReqs: e.budgetReqs.map((x) => (x.id === b.id ? { ...x, status: 'Rejected' } : x)) }); toast('Request declined'); }}>Decline</Button></div> : null },
        ]} />}
        {tab === 'Wallets' && <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {e.wallets.map((w, i) => (
            <motion.div key={w.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="relative overflow-hidden rounded-3xl hero-dark p-5 text-white">
              <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/10" />
              <div className="text-xs text-emerald-100/80">{w.criteria}</div><div className="mt-1 text-[15px] font-bold">{w.name}</div>
              <div className="mt-4 text-2xl font-extrabold">{inr(w.balance)}</div><div className="mt-1 text-xs text-emerald-100/80">Owner: {w.owner}</div>
              <div className="mt-4 flex gap-2"><Button size="sm" className="!bg-gold !text-[#1B1507] !shadow-none" onClick={() => openPayment({ title: `Add funds - ${w.name}`, subtitle: 'Redemption wallet top-up', amount: 25000, purpose: `Wallet top-up - ${w.name}`, source: 'either', otp: true, lines: [{ label: 'Wallet', value: w.name }, { label: 'Owner', value: w.owner }], onSuccess: () => { const st = useEngage.getState(); st.set({ wallets: st.wallets.map((x) => (x.id === w.id ? { ...x, balance: x.balance + 25000 } : x)) }); toast.success(`${inr(25000)} added to ${w.name}`); } })}>Add ₹25,000</Button>
                <Button size="sm" kind="secondary" className="!border-white/20 !bg-white/10 !text-white" icon={Download} onClick={() => downloadCSV(`wallet-${w.id}-statement`, [['Date', 'Description', 'Amount'], ['01 Dec 2026', 'Opening balance', w.balance], ['28 Nov 2026', 'Redemptions', -4200], ['15 Nov 2026', 'Top-up', 50000]])}>Statement</Button></div>
            </motion.div>))}
          <button onClick={() => { setWErr(''); setWal(true); }} className="flex min-h-[180px] flex-col items-center justify-center rounded-3xl border-2 border-dashed border-line text-muted transition hover:border-brand-400 hover:text-brand-700"><Plus className="h-6 w-6" /><span className="mt-2 text-sm font-semibold">Create wallet</span></button>
        </div>}
        {tab === 'Redemptions' && <DataTable rows={e.orders} cols={[
          { key: 'date', header: 'Date' }, { key: 'by', header: 'Employee', render: (o: any) => <PersonCell name={o.by} /> }, { key: 'item', header: 'Item' },
          { key: 'pts', header: 'Points', render: (o: any) => o.pts.toLocaleString('en-IN') }, { key: 'status', header: 'Status', render: (o: any) => <Badge tone={o.status === 'Delivered' ? 'ok' : o.status === 'Processing' ? 'warn' : 'bad'}>{o.status}</Badge> },
          { key: 'x', header: '', render: (o: any) => o.status === 'Processing' ? <Button size="sm" kind="secondary" icon={RotateCcw} onClick={() => { e.set({ orders: e.orders.map((x) => (x.id === o.id ? { ...x, status: 'Revoked' } : x)), points: { ...e.points, [o.by]: (e.points[o.by] || 0) + o.pts } }); toast.success('Order cancelled and points refunded'); }}>Cancel & refund</Button> : null },
        ]} />}
        {tab === 'Points ledger' && <div><div className="mb-3 flex justify-end"><Button size="sm" kind="secondary" icon={Download} onClick={() => downloadCSV('transaction-audit', [['Employee', 'Type', 'Points', 'Reference'], ...e.feed.filter((f) => f.kind === 'recognition' && f.status === 'Live').flatMap((f) => (f.to || []).map((n) => [n, 'Credit - recognition', f.points || 0, f.id])), ...e.orders.map((o) => [o.by, o.status === 'Revoked' ? 'Refund' : 'Debit - redemption', o.status === 'Revoked' ? o.pts : -o.pts, o.id])])}>Download audit file</Button></div>
          <DataTable rows={Object.entries(e.points).map(([n, p]) => ({ id: n, n, p }))} cols={[{ key: 'n', header: 'Employee', render: (r: any) => <PersonCell name={r.n} /> }, { key: 'p', header: 'Point balance', render: (r: any) => <b>{r.p.toLocaleString('en-IN')}</b>, sort: (r: any) => r.p }, { key: 'v', header: 'Value', render: (r: any) => inr(r.p * pv) }, { key: 'exp', header: 'Expiring in 30 days', render: (r: any) => Math.round(r.p * 0.08) }]} /></div>}
        {tab === 'Point value' && <div className="grid gap-5 lg:grid-cols-2">
          <Card title="Point to currency" sub="Used for redemptions and budget funding"><div className="flex items-center gap-3"><span className="text-sm">1 point =</span><Input className="w-24" value={String(pv)} onChange={(ev) => { const v = Number(ev.target.value); if (!isNaN(v) && v > 0 && v <= 10) e.set({ pointValue: v }); }} /><span className="text-sm">INR</span></div><div className="mt-2 text-xs text-muted">Allowed 0.01 - 10</div></Card>
          <Card title="Cost of living factor" sub="Fair value for teams in other locations"><div className="space-y-2">{e.colFactors.map((c, i) => <div key={c.location} className="flex items-center gap-3"><Globe2 className="h-4 w-4 text-brand-700" /><span className="flex-1 text-[13px] font-semibold">{c.location}</span><span className="text-xs text-muted">{c.currency}</span><Input className="h-9 w-24" value={String(c.factor)} onChange={(ev) => { const v = ev.target.value; if (/^\d*\.?\d{0,3}$/.test(v)) e.set({ colFactors: e.colFactors.map((x, k) => (k === i ? { ...x, factor: Number(v) || 0 } : x)) }); }} /></div>)}</div></Card>
        </div>}
        {tab === 'Budget rules' && <Card title="Budget ownership in approval chains" sub="Which approval level deducts budget when an award is approved">
          <Chips items={['Nominator', 'First approver', 'Final approver']} value={rule} onChange={(v) => { setRule(v); toast.success(`Budget will be deducted from the ${v.toLowerCase()}`, { description: 'Declined awards revert automatically' }); }} />
          <div className="mt-4 grid gap-3 sm:grid-cols-3">{[['Monthly auto top-up', '1,500 pts per manager'], ['Unused budget', 'Expires at quarter end'], ['Approval above', '1,000 points']].map(([a, b]) => <div key={a} className="rounded-2xl bg-soft p-4"><div className="text-xs text-muted">{a}</div><div className="mt-1 font-bold">{b}</div></div>)}</div>
        </Card>}
      </div>
      <Modal open={!!edit} onClose={() => setEdit(null)} width={420} title={`Edit budget - ${edit?.name}`}>
        {edit && <div className="space-y-4 p-6"><Field label="Budget (points)" req error={err}><Input value={edit.v} onChange={(ev) => setEdit({ ...edit, v: ev.target.value.replace(/\D/g, '').slice(0, 6) })} /></Field>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button onClick={() => { const v = Number(edit.v); if (edit.v === '' || v > 100000) return setErr('Enter 0 - 1,00,000 points'); e.set({ budgets: { ...e.budgets, [edit.name]: v } }); toast.success('Budget updated'); setEdit(null); }}>Save</Button></div></div>}
      </Modal>
      <Modal open={!!alloc} onClose={() => setAlloc(null)} width={440} title="Allocate budget">
        {alloc && <div className="space-y-4 p-6">
          <Field label="Department"><Select value={alloc.dept} onChange={(v) => setAlloc({ ...alloc, dept: v })} options={e.deptBudgets.map((d) => d.dept)} /></Field>
          <Field label="Points" req error={err} hint={Number(alloc.v) ? `= ${inr(Number(alloc.v) * pv)}` : undefined}><Input value={alloc.v} onChange={(ev) => setAlloc({ ...alloc, v: ev.target.value.replace(/\D/g, '').slice(0, 7) })} /></Field>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setAlloc(null)}>Cancel</Button><Button onClick={() => { const v = Number(alloc.v); if (!v || v < 500) return setErr('Minimum 500 points'); if (v > 1000000) return setErr('Maximum 10,00,000 points'); setErr(''); const a = alloc; setAlloc(null); fund(a.dept, v); }}>Continue to pay</Button></div></div>}
      </Modal>
      <Modal open={topAll} onClose={() => setTopAll(false)} width={440} title="Top up all manager budgets" sub={`${Object.keys(e.budgets).length} people`}>
        <div className="space-y-4 p-6"><Field label="Points per person" req error={err}><Input value={topV} onChange={(ev) => setTopV(ev.target.value.replace(/\D/g, '').slice(0, 5))} /></Field>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setTopAll(false)}>Cancel</Button><Button onClick={() => { const v = Number(topV); if (!v || v > 20000) return setErr('Enter 1 - 20,000 points'); setErr(''); e.set({ budgets: Object.fromEntries(Object.entries(e.budgets).map(([k, x]) => [k, x + v])) }); toast.success(`${v} points added to every manager`); setTopAll(false); }}>Top up</Button></div></div>
      </Modal>
      <Modal open={wal} onClose={() => setWal(false)} width={460} title="Create wallet">
        <div className="space-y-4 p-6"><Field label="Wallet name" req error={wErr}><Input value={wf.name} onChange={(ev) => setWf({ ...wf, name: ev.target.value.slice(0, 40) })} placeholder="e.g. Engineering spot awards" /></Field>
          <Field label="Owner"><Select value={wf.owner} onChange={(v) => setWf({ ...wf, owner: v })} options={['Anshul Malik', 'CEO', ...people.filter((p) => p.status !== 'Inactive').map((p) => p.name)]} /></Field>
          <Field label="Who it funds"><Select value={wf.criteria} onChange={(v) => setWf({ ...wf, criteria: v })} options={['All employees', 'Department = Engineering', 'Department = Sales', 'Location = Bengaluru', 'Managers only']} /></Field>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setWal(false)}>Cancel</Button><Button onClick={() => { if (wf.name.trim().length < 3) return setWErr('Name must be at least 3 characters'); if (e.wallets.some((w) => w.name.toLowerCase() === wf.name.trim().toLowerCase())) return setWErr('A wallet with this name exists'); e.set({ wallets: [...e.wallets, { id: uid('W'), name: wf.name.trim(), owner: wf.owner, balance: 0, criteria: wf.criteria }] }); toast.success('Wallet created'); setWal(false); setWf({ ...wf, name: '' }); }}>Create</Button></div></div>
      </Modal>
    </div>
  );
}

export function LeaderboardPage() {
  const e = useEngage();
  const [boards, setBoards] = useState([{ id: 'L1', name: 'Points leaderboard', metric: 'Points balance', period: 'This year' }, { id: 'L2', name: 'Stepathon', metric: 'Steps', period: 'December' }, { id: 'L3', name: 'Top recognisers', metric: 'Recognitions given', period: 'This quarter' }]);
  const [cur, setCur] = useState('L1');
  const [add, setAdd] = useState(false); const [f, setF] = useState({ name: '', metric: 'Points balance', period: 'This month' }); const [err, setErr] = useState('');
  const b = boards.find((x) => x.id === cur)!;
  const data: [string, number][] = b.metric === 'Steps' ? Object.entries(e.challenge.steps) : b.metric === 'Recognitions given' ? Object.entries(e.feed.filter((x) => x.kind === 'recognition').reduce((a: Record<string, number>, x) => ((a[x.by] = (a[x.by] || 0) + 1), a), {})) : Object.entries(e.points);
  const rows = data.sort((a, c) => c[1] - a[1]);
  return (
    <div>
      <PageHeader title="Leaderboards" sub="Gamify recognition, wellness and sales" actions={<Button icon={Plus} onClick={() => setAdd(true)}>New leaderboard</Button>} />
      <div className="mb-5"><Chips items={boards.map((x) => x.name)} value={b.name} onChange={(v) => setCur(boards.find((x) => x.name === v)!.id)} /></div>
      <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
        <div className="flex items-end justify-center gap-4 rounded-[28px] hero-dark p-8 pt-12 text-white">
          {[1, 0, 2].map((i) => rows[i] && (
            <motion.div key={rows[i][0]} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 * i }} className="flex flex-col items-center">
              <Avatar name={rows[i][0]} size={i === 0 ? 72 : 56} className={i === 0 ? 'ring-4 ring-amber-300' : 'ring-4 ring-white/20'} />
              <div className="mt-2 max-w-[90px] truncate text-xs font-bold">{rows[i][0]}</div>
              <div className={`mt-2 flex w-20 flex-col items-center justify-start rounded-t-2xl pt-2 ${i === 0 ? 'h-28 bg-gold' : i === 1 ? 'h-20 bg-white/20' : 'h-14 bg-white/10'}`}><b className="text-lg">{i + 1}</b><span className="text-[10px]">{rows[i][1].toLocaleString('en-IN')}</span></div>
            </motion.div>))}
        </div>
        <Card title={b.name} sub={`${b.metric} · ${b.period}`}>{rows.map(([n, v], i) => <motion.div layout key={n} className="flex items-center gap-3 border-b border-line2 py-2.5 last:border-0"><span className="w-6 text-center text-xs font-bold text-muted">{i + 1}</span><Avatar name={n} size={32} /><span className="flex-1 text-[13px] font-semibold">{n}</span><b className="text-brand-700">{v.toLocaleString('en-IN')}</b></motion.div>)}</Card>
      </div>
      <Modal open={add} onClose={() => setAdd(false)} width={460} title="New leaderboard">
        <div className="space-y-4 p-6"><Field label="Name" req error={err}><Input value={f.name} onChange={(ev) => setF({ ...f, name: ev.target.value.slice(0, 40) })} /></Field>
          <Field label="Metric"><Select value={f.metric} onChange={(v) => setF({ ...f, metric: v })} options={['Points balance', 'Recognitions given', 'Steps']} /></Field>
          <Field label="Period"><Chips items={['This month', 'This quarter', 'This year']} value={f.period} onChange={(v) => setF({ ...f, period: v })} /></Field>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setAdd(false)}>Cancel</Button><Button icon={Layers} onClick={() => { if (f.name.trim().length < 3) return setErr('Name must be at least 3 characters'); const id = uid('L'); setBoards([...boards, { id, ...f, name: f.name.trim() }]); setCur(id); setAdd(false); setF({ ...f, name: '' }); toast.success('Leaderboard created'); }}>Create</Button></div></div>
      </Modal>
    </div>
  );
}
