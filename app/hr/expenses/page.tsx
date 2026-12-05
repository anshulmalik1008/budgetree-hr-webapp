'use client';
import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Receipt, CreditCard, Clock, CheckCircle2, Plus, Snowflake } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Stat, Badge, toneOf, Person as PersonCell, LineTabs, Modal, Field, Input, Select, Card } from '@/components/ui';
import { DataTable } from '@/components/table';
import { Donut } from '@/components/charts';
import { useApp, useUI } from '@/lib/store';
import { CLAIMS, inr, PRICES } from '@/lib/data';
import { AppRequests } from '@/components/engage/app-requests';

export default function Expenses() {
  const s = useApp(); const { openPayment } = useUI();
  const [tab, setTab] = useState('Claims');
  const [cards, setCards] = useState([{ who: 'Kabir Sethi', last4: '4417', limit: 20000, spent: 6420, frozen: false }, { who: 'Sara Khan', last4: '8830', limit: 15000, spent: 2210, frozen: false }]);
  const [issue, setIssue] = useState(false);
  const [f, setF] = useState({ who: s.people[2].name, limit: '10000' });
  const [err, setErr] = useState('');
  const st = (id: string) => s.claimStatus[id] || 'Pending';
  const cats = CLAIMS.reduce((a: Record<string, number>, c) => ((a[c.cat] = (a[c.cat] || 0) + c.amount), a), {});
  const colors = ['#047857', '#0F766E', '#C99A3E', '#64748B', '#DC2626', '#0891B2'];
  const doIssue = () => {
    const l = Number(f.limit);
    if (!l || l < 1000 || l > 200000) return setErr('Monthly limit must be ₹1,000 - ₹2,00,000');
    if (cards.some((c) => c.who === f.who)) return setErr(`${f.who} already has a card`);
    setErr(''); setIssue(false);
    openPayment({ title: 'Issue SiriPay expense card', subtitle: `${f.who} · virtual + physical RuPay card`, amount: PRICES.siripayCard, purpose: `SiriPay card - ${f.who}`, source: 'either',
      lines: [{ label: 'Card issuance fee', value: '₹169' }, { label: 'GST 18%', value: '₹30' }, { label: 'Monthly limit', value: inr(l) }, { label: 'Delivery', value: 'Physical card in 5-7 days' }],
      onSuccess: () => { setCards([...cards, { who: f.who, last4: String(1000 + Math.floor(Math.random() * 8999)), limit: l, spent: 0, frozen: false }]); toast.success(`Card issued to ${f.who}`, { description: 'Virtual card is active right now' }); } });
  };
  return (
    <div>
      <PageHeader title="Expenses" sub="Reimbursement claims and SiriPay expense cards" actions={<Button icon={Plus} onClick={() => setIssue(true)}>Issue expense card</Button>} />
      <AppRequests kinds={['claim', 'advance']} />
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat i={0} label="Claims this month" num={CLAIMS.length} sub={inr(CLAIMS.reduce((a, c) => a + c.amount, 0))} icon={Receipt} />
        <Stat i={1} label="Pending approval" num={CLAIMS.filter((c) => st(c.id) === 'Pending').length} sub="Review in requests" icon={Clock} tone="warn" />
        <Stat i={2} label="Approved" num={CLAIMS.filter((c) => st(c.id) === 'Approved').length} sub="Added to payroll" icon={CheckCircle2} tone="info" />
        <Stat i={3} label="Cards active" num={cards.filter((c) => !c.frozen).length} sub="SiriPay RuPay" icon={CreditCard} tone="vio" />
      </div>
      <LineTabs id="ex" tabs={['Claims', 'Expense cards', 'Policy']} value={tab} onChange={setTab} />
      <div className="mt-4">
        {tab === 'Claims' && <div className="grid gap-5 xl:grid-cols-[1.8fr_1fr]">
          <DataTable rows={CLAIMS} cols={[
            { key: 'who', header: 'Employee', render: (c: any) => <PersonCell name={c.who} sub={c.id} /> }, { key: 'cat', header: 'Category' }, { key: 'desc', header: 'Description' },
            { key: 'amount', header: 'Amount', render: (c: any) => <b>{inr(c.amount)}</b>, sort: (c: any) => c.amount },
            { key: 'st', header: 'Status', render: (c: any) => <Badge tone={toneOf(st(c.id))}>{st(c.id)}</Badge> },
            { key: 'x', header: '', render: (c: any) => <Link href={`/hr/requests/claim?id=${c.id}`} className="text-[13px] font-semibold text-brand-700 hover:underline">View</Link> },
          ]} />
          <Card title="By category"><Donut data={Object.entries(cats).map(([name, v], i) => ({ name, v, c: colors[i % 6] }))} center={inr(CLAIMS.reduce((a, c) => a + c.amount, 0))} sub="Total" />
            {Object.entries(cats).map(([n, v], i) => <div key={n} className="flex items-center gap-2 py-1 text-[13px]"><span className="h-2.5 w-2.5 rounded-full" style={{ background: colors[i % 6] }} /><span className="flex-1">{n}</span><b>{inr(v)}</b></div>)}</Card>
        </div>}
        {tab === 'Expense cards' && <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{cards.map((c, i) => (
          <motion.div key={c.last4} initial={{ opacity: 0, rotateY: -20 }} animate={{ opacity: 1, rotateY: 0 }} transition={{ delay: i * 0.08 }} className="space-y-3">
            <div className={`relative h-48 overflow-hidden rounded-2xl p-5 text-white shadow-pop transition ${c.frozen ? 'bg-gradient-to-br from-slate-500 to-slate-700 grayscale' : 'hero-dark'}`}>
              <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
              <div className="flex justify-between text-sm font-bold">SiriPay<span className="text-xs font-semibold opacity-80">RuPay</span></div>
              <div className="mt-10 font-mono text-lg tracking-[0.2em]">•••• •••• •••• {c.last4}</div>
              <div className="mt-3 flex justify-between text-xs"><span>{c.who}</span><span>12/29</span></div>
              {c.frozen && <div className="absolute inset-0 flex items-center justify-center bg-black/20 text-sm font-bold"><Snowflake className="mr-1 h-4 w-4" />Frozen</div>}
            </div>
            <div className="flex items-center justify-between text-xs text-muted"><span>Spent {inr(c.spent)} of {inr(c.limit)}</span><button className="font-semibold text-brand-700" onClick={() => { setCards(cards.map((x) => (x.last4 === c.last4 ? { ...x, frozen: !x.frozen } : x))); toast.success(c.frozen ? 'Card unfrozen' : 'Card frozen'); }}>{c.frozen ? 'Unfreeze' : 'Freeze'}</button></div>
          </motion.div>))}
          <button onClick={() => setIssue(true)} className="flex h-48 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-line text-muted transition hover:border-brand-500 hover:text-brand-700"><Plus className="h-6 w-6" /><span className="mt-2 text-sm font-semibold">Issue new card</span><span className="text-xs">₹{PRICES.siripayCard} per card</span></button>
        </div>}
        {tab === 'Policy' && <Card>{[['Food', '₹600 per day, receipt required'], ['Travel', 'Above ₹5,000 needs manager approval'], ['Internet & phone', 'Up to ₹1,000 per month'], ['Fuel', '₹8 per km, odometer photo'], ['Client meeting', 'Pre-approval above ₹3,000']].map(([a, b]) => <div key={a} className="flex justify-between border-b border-line2 py-3 text-[13px] last:border-0"><b>{a}</b><span className="text-body">{b}</span></div>)}</Card>}
      </div>
      <Modal open={issue} onClose={() => setIssue(false)} width={460} title="Issue SiriPay expense card" sub={`₹${PRICES.siripayCard} per card incl. GST`}>
        <div className="space-y-4 p-6">
          <Field label="Employee" req><Select value={f.who} onChange={(v) => setF({ ...f, who: v })} options={s.people.filter((p) => p.status !== 'Inactive').map((p) => p.name)} /></Field>
          <Field label="Monthly limit (₹)" req error={err}><Input value={f.limit} onChange={(e) => setF({ ...f, limit: e.target.value.replace(/\D/g, '').slice(0, 6) })} /></Field>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setIssue(false)}>Cancel</Button><Button onClick={doIssue}>Continue to pay</Button></div>
        </div>
      </Modal>
    </div>
  );
}
