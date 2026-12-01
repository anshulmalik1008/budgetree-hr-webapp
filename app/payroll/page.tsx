'use client';
import { useSearchParams, useRouter } from 'next/navigation';
import { Suspense, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Settings, Zap, AlertTriangle, Plus, ArrowRight, Wallet, CheckCircle2, Clock, FileSpreadsheet, Lock, Save, Send, Share2, MoreVertical, Upload, Download, RefreshCw, Gift, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Card, Stat, PillTabs, SearchBox, Select, Badge, toneOf, Person as PersonCell, Modal, Field, Input, Drawer, cn } from '@/components/ui';
import { DataTable } from '@/components/table';
import { Bars } from '@/components/charts';
import { useApp, useUI } from '@/lib/store';
import { inr, payrollRow, Person } from '@/lib/data';
import { V } from '@/lib/validate';
import { downloadCSV } from '@/lib/download';

const TABS = ['Payroll Summary', 'Run Payroll', 'Advance', 'Incentives', 'Reimbursements', 'TDS', 'Payment History'];

function PayrollInner() {
  const qs = useSearchParams();
  const router = useRouter();
  const s = useApp();
  const { openPayment, openAddFunds } = useUI();
  const [tab, setTab] = useState(qs.get('tab') || 'Payroll Summary');
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<string[]>([]);
  const [month, setMonth] = useState('Nov 2026');
  const [amtModal, setAmtModal] = useState<{ kind: 'advance' | 'incentive' | 'reimb'; p: Person } | null>(null);
  const [tdsFor, setTdsFor] = useState<Person | null>(null);
  const [more, setMore] = useState(false);

  const staff = useMemo(() => s.people.filter((p) => p.status !== 'Inactive' && (!q || p.name.toLowerCase().includes(q.toLowerCase()))), [s.people, q]);
  const rows = staff.map((p) => ({ p, r: payrollRow(p), st: s.payroll[p.id] || { finalized: false, paid: false, advance: 0, incentive: 0, reimb: 0 } }));
  const total = (fn: (x: typeof rows[0]) => number) => rows.reduce((a, x) => a + fn(x), 0);
  const gross = total((x) => x.r.earned + x.st.incentive + x.st.reimb);
  const net = total((x) => x.r.net + x.st.incentive + x.st.reimb - x.st.advance);
  const paid = total((x) => (x.st.paid ? x.r.net + x.st.incentive + x.st.reimb - x.st.advance : 0));
  const payable = (x: typeof rows[0]) => Math.max(0, x.r.net + x.st.incentive + x.st.reimb - x.st.advance);
  const name = (p: Person) => <button onClick={() => router.push('/team/profile?id=' + p.id + '&sec=Salary Details')} className="text-left"><PersonCell name={p.name} sub={p.role} link /></button>;
  const ctcCell = (p: Person) => (p.ctc ? <div><div className="font-semibold text-ink">{inr(p.ctc)}</div><div className="text-[11px] text-muted">/ month</div></div> : <span className="flex items-center gap-1 font-semibold text-red-600"><AlertTriangle className="h-3.5 w-3.5" />Not set</span>);

  const finalize = () => {
    const list = (sel.length ? rows.filter((x) => sel.includes(x.p.id)) : rows).filter((x) => !x.st.finalized && x.p.ctc);
    if (!list.length) return toast.info('Nothing to finalize - selected staff are already finalized or have no CTC');
    list.forEach((x) => s.setPay(x.p.id, { finalized: true }));
    toast.success(`Payroll finalized for ${list.length} staff`, { description: 'Salary is locked for ' + month });
  };
  const payOnline = () => {
    const base = (sel.length ? rows.filter((x) => sel.includes(x.p.id)) : rows).filter((x) => !x.st.paid && x.p.ctc);
    const unverified = base.filter((x) => x.p.bankStatus !== 'Verified');
    const list = base.filter((x) => x.p.bankStatus === 'Verified');
    if (!list.length) return toast.error(unverified.length ? 'Selected staff have unverified bank accounts' : 'No pending salaries to pay');
    const amt = list.reduce((a, x) => a + payable(x), 0);
    openPayment({
      title: 'Pay salaries via Budgetree Payouts', subtitle: `${list.length} staff · ${month}`, amount: amt, purpose: `Salary payout - ${month} (${list.length} staff)`, otp: true,
      lines: [{ label: 'Transfer mode', value: 'IMPS / UPI (instant)' }, { label: 'Transaction fee', value: '₹0 (included in plan)' }, { label: 'Expected credit', value: 'Within 30 minutes' },
        ...(unverified.length ? [{ label: `Skipped (bank not verified)`, value: unverified.map((x) => x.p.name.split(' ')[0]).join(', ') }] : [])],
      onSuccess: () => { list.forEach((x) => s.setPay(x.p.id, { paid: true, finalized: true, utr: String(4321000000 + Math.floor(Math.random() * 999999)) })); setSel([]); toast.success(`${list.length} salaries credited`, { description: 'Payslips shared on WhatsApp & email' }); },
    });
  };

  let content: React.ReactNode;
  if (tab === 'Payroll Summary') {
    const noCtc = s.people.filter((p) => p.status !== 'Inactive' && !p.ctc);
    content = (
      <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          {noCtc.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-wrap items-center gap-3 rounded-2xl bg-amber-50 p-4">
              <AlertTriangle className="h-5 w-5 text-amber-700" />
              <div className="flex-1 text-[13px] font-semibold text-amber-800">CTC not added for {noCtc.map((p) => p.name).join(', ')} - salary will be ₹0 until it is updated</div>
              <Button size="sm" icon={Plus} onClick={() => router.push('/team?tab=Salary Details')}>Add CTC</Button>
            </motion.div>
          )}
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat i={0} label="Total payroll" num={gross} prefix="₹" sub={`${rows.filter((x) => x.p.ctc).length} staff with salary`} icon={Wallet} />
            <Stat i={1} label="Paid" num={paid} prefix="₹" sub={`${rows.filter((x) => x.st.paid).length} staff`} icon={CheckCircle2} tone="info" />
            <Stat i={2} label="Pending" num={net - paid} prefix="₹" sub={`${rows.filter((x) => !x.st.paid && x.p.ctc).length} staff`} icon={Clock} tone="warn" />
          </div>
          {[['Earnings', [['Work basis payment', '0 staff', 0], ['Incentives', `${rows.filter((x) => x.st.incentive).length} staff`, total((x) => x.st.incentive)], ['Reimbursements', `${rows.filter((x) => x.st.reimb).length} staff`, total((x) => x.st.reimb)], ['Bonus', '0 staff', 0], ['Overtime pay', '3 staff', 7560]]],
            ['Statutory compliance', [['Provident Fund (employer + employee)', `${rows.filter((x) => x.p.ctc).length} staff`, total((x) => x.r.pf * 2 + (x.p.ctc ? 75 : 0))], ['Employees\' State Insurance', '1 staff', 1282], ['Labour Welfare Fund', `${rows.filter((x) => x.p.ctc).length} staff`, 275], ['Professional tax', `${rows.filter((x) => x.p.ctc).length} staff`, total((x) => x.r.pt)], ['Tax deducted at source', `${rows.filter((x) => x.r.tds).length} staff`, total((x) => x.r.tds)]]],
            ['Loans & advances', [['Given this month', `${rows.filter((x) => x.st.advance).length} staff`, total((x) => x.st.advance)], ['Recovered this month', '3 staff', 8500], ['Outstanding', '4 staff', 61500]]]].map(([t, list]: any, i) => (
            <Card key={t} title={t} delay={0.05 * i} pad={false} className="overflow-hidden">
              <div className="divide-y divide-line2">{list.map(([a, b, c]: any) => <div key={a} className="flex items-center px-5 py-3 text-[13px]"><span className="flex-1 font-semibold text-ink">{a}</span><span className="w-28 text-muted">{b}</span><span className="w-28 text-right font-semibold">{inr(c)}</span></div>)}</div>
            </Card>
          ))}
        </div>
        <div className="space-y-5">
          <Card title="Pending actions">
            <div className="space-y-2">
              {[['Finalize payroll', rows.filter((x) => !x.st.finalized && x.p.ctc).length, 'Run Payroll'], ['Add salary details', noCtc.length, ''], ['Verify bank accounts', s.people.filter((p) => p.bankStatus !== 'Verified').length, 'bank'], ['Reimbursement approvals', Object.values(s.claimStatus).filter((v) => v === 'Pending').length, 'req'], ['Approve leaves', Object.values(s.leaveStatus).filter((v) => v === 'Pending').length, 'req']].map(([a, n, t]: any) => (
                <button key={a} onClick={() => (t === 'Run Payroll' ? setTab('Run Payroll') : t === 'bank' ? router.push('/team?tab=Bank Details') : t === 'req' ? router.push('/requests') : router.push('/team?tab=Salary Details'))} className="group flex w-full items-center gap-2 rounded-xl bg-soft px-3.5 py-3 text-left text-[13px] font-semibold transition hover:bg-brand-50">
                  <span className="flex-1">{a}</span>{n > 0 ? <span className="rounded-full bg-red-50 px-2 text-[11px] font-bold text-red-600">{n}</span> : <CheckCircle2 className="h-4 w-4 text-brand-600" />}<ArrowRight className="h-4 w-4 text-brand-700 transition-transform group-hover:translate-x-1" />
                </button>
              ))}
            </div>
          </Card>
          <Card title="Payout wallet" sub="Budgetree Payouts">
            <div className="text-2xl font-bold">{inr(s.wallet, true)}</div>
            <div className={cn('mt-1 text-xs font-semibold', s.wallet >= net - paid ? 'text-brand-700' : 'text-red-600')}>Required for this run: {inr(net - paid)}</div>
            <div className="mt-4 flex gap-2"><Button size="sm" icon={Plus} onClick={() => openAddFunds(Math.max(0, net - paid - s.wallet))}>Add funds</Button><Button size="sm" kind="secondary" onClick={() => setTab('Payment History')}>History</Button></div>
          </Card>
          <Card title="Payroll trend" sub="Net pay, last 6 months (₹ lakh)"><Bars h={180} data={[{ name: 'Jun', v: 4.6 }, { name: 'Jul', v: 4.7 }, { name: 'Aug', v: 4.9 }, { name: 'Sep', v: 5.0 }, { name: 'Oct', v: 5.2 }, { name: 'Nov', v: Math.round(net / 1e4) / 10 }]} /></Card>
        </div>
      </div>
    );
  } else if (tab === 'Run Payroll') {
    content = (
      <>
        <div className="mb-4 flex flex-wrap gap-2">
          <Button kind="secondary" icon={FileSpreadsheet} onClick={() => downloadCSV(`salary-sheet-${month}`, [['Employee', 'ID', 'CTC', 'Payable days', 'Gross', 'PF', 'PT', 'TDS', 'Advance', 'Incentive', 'Reimbursement', 'Net pay', 'Status'], ...rows.map((x) => [x.p.name, x.p.id, x.p.ctc, x.p.days, x.r.earned, x.r.pf, x.r.pt, x.r.tds, x.st.advance, x.st.incentive, x.st.reimb, payable(x), x.st.paid ? 'Paid' : 'Pending'])])}>Salary sheet</Button>
          <Button kind="secondary" icon={Lock} onClick={finalize}>Finalize payroll</Button>
          <Button kind="secondary" icon={Save} onClick={() => toast.success('Payroll draft saved')}>Save payment</Button>
          <Button icon={Send} onClick={payOnline}>Pay via Budgetree</Button>
          <Button kind="secondary" icon={Share2} onClick={() => { const n = rows.filter((x) => x.st.paid).length; if (!n) return toast.error('Pay salaries first, then share payslips'); toast.success(`${n} payslips shared on WhatsApp & email`); }}>Share payslips</Button>
          <div className="relative">
            <Button kind="secondary" icon={MoreVertical} aria-label="More" onClick={() => setMore(!more)} />
            {more && (
              <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="absolute left-0 top-12 z-20 w-52 rounded-xl border border-line bg-white p-1.5 shadow-pop">
                {['Import earnings', 'Import deductions'].map((t) => (
                  <label key={t} className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-[13px] hover:bg-soft"><Upload className="h-4 w-4" />{t}<input type="file" accept=".csv,.xlsx" className="hidden" onChange={(e) => { if (e.target.files?.[0]) { toast.success(`${e.target.files[0].name} imported`); setMore(false); } }} /></label>
                ))}
              </motion.div>
            )}
          </div>
        </div>
        <DataTable selectable selected={sel} onSelect={setSel} minWidth={1250} rows={rows.map((x) => ({ ...x, id: x.p.id }))} cols={[
          { key: 'n', header: 'Name', width: 220, render: (x: any) => name(x.p), sort: (x: any) => x.p.name },
          { key: 'f', header: 'Finalized', render: (x: any) => <Badge tone={x.st.finalized ? 'ok' : 'neu'}>{x.st.finalized ? 'Yes' : 'No'}</Badge> },
          { key: 'c', header: 'CTC', render: (x: any) => ctcCell(x.p), sort: (x: any) => x.p.ctc }, { key: 'd', header: 'Payable days', render: (x: any) => `${x.p.days} days` },
          { key: 'g', header: 'Total salary', render: (x: any) => inr(x.r.earned), sort: (x: any) => x.r.earned }, { key: 'ded', header: 'Deductions', render: (x: any) => inr(x.r.ded) },
          { key: 'net', header: 'Net payable', render: (x: any) => <b className="text-ink">{inr(payable(x))}</b> },
          { key: 'pd', header: 'Paid', render: (x: any) => (x.st.paid ? <Badge>Paid</Badge> : <Badge tone="warn">Pending</Badge>) },
          { key: 'bk', header: 'Bank / UPI', render: (x: any) => <Badge tone={toneOf(x.p.bankStatus)}>{x.p.bankStatus}</Badge> },
        ]} total={['Grand total', '', '', '', inr(total((x) => x.r.earned)), inr(total((x) => x.r.ded)), inr(total(payable)), inr(paid), '']} />
      </>
    );
  } else if (tab === 'Advance' || tab === 'Incentives' || tab === 'Reimbursements') {
    const kind = tab === 'Advance' ? 'advance' : tab === 'Incentives' ? 'incentive' : 'reimb';
    const label = tab === 'Advance' ? 'Advance paid' : tab === 'Incentives' ? 'Total incentive' : 'Total reimbursement';
    content = (
      <>
        <div className="mb-4 flex flex-wrap justify-end gap-2">
          {tab === 'Incentives' && <Button kind="ghost" icon={Gift} onClick={() => router.push('/rewards')}>Pay as reward points</Button>}
          <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[10px] border border-line bg-white px-4 text-[13px] font-semibold"><Upload className="h-4 w-4" />Import {tab.toLowerCase()}<input type="file" accept=".csv,.xlsx" className="hidden" onChange={(e) => e.target.files?.[0] && toast.success(`${e.target.files[0].name} imported`)} /></label>
        </div>
        <DataTable minWidth={1000} rows={rows.map((x) => ({ ...x, id: x.p.id }))} cols={[
          { key: 'n', header: 'Name', width: 230, render: (x: any) => name(x.p) }, { key: 'c', header: 'CTC', render: (x: any) => ctcCell(x.p) },
          { key: 'f', header: 'Payroll finalized', render: (x: any) => <Badge tone={x.st.finalized ? 'ok' : 'neu'}>{x.st.finalized ? 'Yes' : 'No'}</Badge> },
          { key: 'a', header: label, render: (x: any) => <b className={x.st[kind] ? 'text-ink' : 'text-muted'}>{inr(x.st[kind])}</b>, sort: (x: any) => x.st[kind] },
          { key: 'b', header: 'Bank / UPI', render: (x: any) => <Badge tone={toneOf(x.p.bankStatus)}>{x.p.bankStatus}</Badge> },
          { key: 'act', header: 'Action', render: (x: any) => <Button size="sm" kind="link" disabled={!x.p.ctc} onClick={() => setAmtModal({ kind, p: x.p })}>{tab === 'Advance' ? 'Pay advance' : tab === 'Incentives' ? 'Add incentive' : 'Add reimbursement'}</Button> },
        ]} total={['Grand total', '', '', inr(total((x) => x.st[kind])), '', '']} />
      </>
    );
  } else if (tab === 'TDS') {
    content = (
      <>
        <div className="mb-4 flex justify-end"><Button kind="secondary" icon={Download} onClick={() => downloadCSV('form-24q-data', [['Employee', 'PAN', 'Earnings', 'Std deduction', 'Taxable', 'Tax'], ...rows.map((x) => [x.p.name, 'ABCP' + x.p.name[0] + '1234K', x.p.ctc * 12, 75000, Math.max(0, x.p.ctc * 12 - 75000), Math.max(0, (x.p.ctc * 12 - 775000) * 0.05)])])}>Download Form 24Q data</Button></div>
        <DataTable minWidth={1100} rows={rows.map((x) => ({ ...x, id: x.p.id }))} cols={[
          { key: 'n', header: 'Name', width: 220, render: (x: any) => name(x.p) }, { key: 'r', header: 'Regime', render: () => 'New' },
          { key: 'e', header: 'Earnings', render: (x: any) => inr(x.p.ctc * 12) }, { key: 'x', header: 'Exemptions', render: () => '₹0' }, { key: 's', header: 'Std. deduction', render: (x: any) => (x.p.ctc ? '₹75,000' : '-') },
          { key: 't', header: 'Taxable income', render: (x: any) => inr(Math.max(0, x.p.ctc * 12 - 75000)) },
          { key: 'l', header: 'Tax liability', render: (x: any) => <b>{inr(Math.max(0, (x.p.ctc * 12 - 775000) * 0.05))}</b>, sort: (x: any) => x.p.ctc },
          { key: 'v', header: 'Details', render: (x: any) => <Button size="sm" kind="link" icon={Eye} onClick={() => setTdsFor(x.p)}>View</Button> },
        ]} />
      </>
    );
  } else {
    const hist = [
      ...rows.filter((x) => x.st.paid).map((x) => ({ id: 'S' + x.p.id, who: x.p.name, role: x.p.role, date: 'Today', type: 'Salary', amt: payable(x), st: 'Success', utr: x.st.utr || '-', by: 'Aditi Verma' })),
      ...s.txns.filter((t) => t.amount < 0).map((t) => ({ id: t.id, who: t.title.split(' - ')[1] || 'Budgetree', role: t.title.split(' - ')[0], date: t.date, type: t.title.split(' - ')[0], amt: -t.amount, st: t.status, utr: t.utr || '-', by: 'Aditi Verma' })),
    ];
    content = (
      <>
        <div className="mb-4 flex justify-end gap-2"><Button kind="secondary" icon={RefreshCw} onClick={() => toast.success('Statuses refreshed from bank')}>Refresh</Button><Button icon={Download} onClick={() => downloadCSV('payment-history', [['Name', 'Date', 'Type', 'Amount', 'Status', 'UTR'], ...hist.map((h) => [h.who, h.date, h.type, h.amt, h.st, h.utr])])}>Download report</Button></div>
        <DataTable minWidth={1000} pageSize={10} rows={hist} empty="No payouts yet - run payroll to see transactions here" cols={[
          { key: 'who', header: 'Name', render: (h: any) => <PersonCell name={h.who} sub={h.role} /> }, { key: 'date', header: 'Payment date' }, { key: 'type', header: 'Type' },
          { key: 'amt', header: 'Amount', render: (h: any) => <b>{inr(h.amt)}</b> }, { key: 'st', header: 'Status', render: (h: any) => <Badge tone={toneOf(h.st)}>{h.st}</Badge> },
          { key: 'id', header: 'Transaction ID' }, { key: 'utr', header: 'UTR number' }, { key: 'by', header: 'Paid by' },
        ]} />
      </>
    );
  }

  return (
    <div>
      <PageHeader title="Payroll" sub={`${month} payroll · ${rows.length} staff`} actions={<>
        <Select value={month} onChange={setMonth} options={['Nov 2026', 'Oct 2026', 'Sep 2026']} className="w-36" label="Payroll month" />
        <Button kind="secondary" icon={Settings} onClick={() => router.push('/settings')}>Payroll settings</Button>
        <Button icon={Zap} onClick={() => setTab('Run Payroll')}>Run payroll</Button>
      </>} />
      <PillTabs id="pay-tabs" tabs={TABS} value={tab} onChange={(t) => { setTab(t); setSel([]); }} />
      {tab !== 'Payroll Summary' && <div className="my-4"><SearchBox value={q} onChange={setQ} className="w-full sm:w-72" /></div>}
      <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={tab === 'Payroll Summary' ? 'mt-5' : ''}>{content}</motion.div>
      <AmountModal data={amtModal} onClose={() => setAmtModal(null)} />
      <Drawer open={!!tdsFor} onClose={() => setTdsFor(null)} title={`TDS - ${tdsFor?.name}`} sub="FY 2026-27 · New regime">
        {tdsFor && (
          <div className="space-y-2 text-[13px]">
            {[['Annual earnings', tdsFor.ctc * 12], ['Standard deduction', -75000], ['Taxable income', Math.max(0, tdsFor.ctc * 12 - 75000)], ['Tax liability', Math.max(0, (tdsFor.ctc * 12 - 775000) * 0.05)], ['Monthly TDS', payrollRow(tdsFor).tds]].map(([a, b]: any) => (
              <div key={a} className="flex justify-between rounded-lg bg-soft px-4 py-3"><span className="text-muted">{a}</span><b>{inr(b)}</b></div>
            ))}
            <Button className="mt-3 w-full" onClick={() => router.push(`/team/profile?id=${tdsFor.id}&sec=Tax Declarations`)}>Open declarations</Button>
          </div>
        )}
      </Drawer>
    </div>
  );
}

function AmountModal({ data, onClose }: { data: { kind: 'advance' | 'incentive' | 'reimb'; p: Person } | null; onClose: () => void }) {
  const s = useApp();
  const { openPayment } = useUI();
  const [amt, setAmt] = useState('');
  const [note, setNote] = useState('');
  const [mode, setMode] = useState('Add to payroll');
  if (!data) return null;
  const { kind, p } = data;
  const max = kind === 'advance' ? Math.round(p.ctc * 0.5) : kind === 'incentive' ? p.ctc * 3 : 50000;
  const err = amt ? V.amount(kind === 'advance' ? 500 : 1, max)(amt) : null;
  const title = kind === 'advance' ? 'Pay salary advance' : kind === 'incentive' ? 'Add incentive' : 'Add reimbursement';
  const submit = () => {
    if (!amt || err) return toast.error(err || 'Enter an amount');
    const n = Number(amt);
    const apply = () => { s.setPay(p.id, { [kind]: (s.payroll[p.id]?.[kind] || 0) + n } as any); setAmt(''); setNote(''); };
    if (kind === 'advance' || mode === 'Pay now') {
      onClose();
      openPayment({
        title: `${title} - ${p.name}`, subtitle: kind === 'advance' ? 'Recovered automatically from next payroll' : 'Paid instantly to bank / UPI', amount: n, purpose: `${kind === 'advance' ? 'Salary advance' : kind === 'incentive' ? 'Incentive' : 'Reimbursement'} - ${p.name}`,
        lines: [{ label: 'Paid to', value: `${p.bank} ${p.acct}` }, { label: 'Note', value: note || '-' }, ...(kind === 'advance' ? [{ label: 'Recovery', value: 'Next month salary' }] : [])],
        onSuccess: () => { apply(); toast.success(`${inr(n)} paid to ${p.name}`); },
      });
    } else { apply(); toast.success(`${inr(n)} ${kind === 'incentive' ? 'incentive' : 'reimbursement'} added to ${p.name}'s payroll`); onClose(); }
  };
  return (
    <Modal open onClose={onClose} width={480} title={title} sub={`${p.name} · CTC ${inr(p.ctc)}`}>
      <div className="space-y-4 p-6">
        <Field label="Amount (₹)" req error={err} hint={`Maximum ${inr(max)}`}><Input autoFocus value={amt} onChange={(e) => setAmt(e.target.value.replace(/\D/g, '').slice(0, 7))} placeholder="Enter amount" inputMode="numeric" /></Field>
        {kind !== 'advance' && <Field label="How to pay"><Select value={mode} onChange={setMode} options={['Add to payroll', 'Pay now']} /></Field>}
        <Field label={kind === 'incentive' ? 'Incentive type' : 'Note'}><Input value={note} onChange={(e) => setNote(e.target.value.slice(0, 80))} placeholder={kind === 'incentive' ? 'e.g. Sales target' : 'Optional note'} /></Field>
        <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={onClose}>Cancel</Button><Button disabled={!amt || !!err} onClick={submit}>{kind === 'advance' || mode === 'Pay now' ? 'Continue to pay' : 'Add to payroll'}</Button></div>
      </div>
    </Modal>
  );
}

export default function PayrollPage() {
  return <Suspense><PayrollInner /></Suspense>;
}
