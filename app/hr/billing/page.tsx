'use client';
import Link from 'next/link';
import { PLANS, monthly } from '@/lib/plans';
import { useEngage } from '@/lib/engage';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, History, Crown, RefreshCw, Fingerprint, FileText, Pencil, CreditCard, Phone, Download, ArrowDownLeft, ArrowUpRight, Zap, Minus } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Card, Badge, toneOf, Modal, Field, Input, Progress, Select, Chips, cn } from '@/components/ui';
import { DataTable } from '@/components/table';
import { useApp, useUI } from '@/lib/store';
import { inr, PRICES } from '@/lib/data';
import { downloadCSV, downloadText } from '@/lib/download';

function BillingInner() {
  const qs = useSearchParams();
  const s = useApp(); const sub = useEngage((x) => x.sub);
  const { openAddFunds, openPayment, openUpgrade } = useUI();
  const [details, setDetails] = useState(false);
  const [device, setDevice] = useState(false);
  const [qty, setQty] = useState(1);
  const [seatsOpen, setSeatsOpen] = useState(false);
  const [seats, setSeats] = useState(5);
  const [bd, setBd] = useState({ name: 'Budgetree Technology Pvt. Ltd.', gstin: '09AABCB1234F1Z9', email: 'accounts@budgetree.in', addr: 'Greater Noida, Uttar Pradesh 201310' });
  const [err, setErr] = useState<Record<string, string>>({});
  const [filter, setFilter] = useState('All');
  useEffect(() => { if (qs.get('funds') === '1') openAddFunds(); }, []);
  const price = s.plan.name === 'Growth' ? 49 : 78;
  const renew = () => {
    const base = price * s.plan.seats * 12;
    openPayment({
      title: 'Renew Engage', subtitle: `${s.plan.name} plan · 12 months · ${s.plan.seats} seats`, amount: Math.round(base * 1.18), purpose: `Plan renewal - ${s.plan.name}`, source: 'either',
      lines: [{ label: 'Price', value: `₹${price} × ${s.plan.seats} seats × 12 months` }, { label: 'Subtotal', value: inr(base) }, { label: 'GST 18%', value: inr(Math.round(base * 0.18)) }, { label: 'New expiry', value: '25 Feb 2030' }],
      onSuccess: () => { s.set({ plan: { ...s.plan, renews: '25 Feb 2030' } }); toast.success('Plan renewed till 25 Feb 2030'); },
    });
  };
  const buySeats = () => {
    const base = price * seats * 12;
    setSeatsOpen(false);
    openPayment({
      title: `Add ${seats} employee seats`, subtitle: `Prorated to your renewal date`, amount: Math.round(base * 1.18), purpose: `Add seats - ${seats}`, source: 'either',
      lines: [{ label: 'Price', value: `₹${price} × ${seats} seats × 12 months` }, { label: 'GST 18%', value: inr(Math.round(base * 0.18)) }],
      onSuccess: () => { s.set({ plan: { ...s.plan, seats: s.plan.seats + seats } }); toast.success(`${seats} seats added`); },
    });
  };
  const buyDevice = () => {
    const base = PRICES.biometricDevice * qty;
    setDevice(false);
    openPayment({
      title: 'Buy biometric attendance device', subtitle: 'Fingerprint + face · Wi-Fi & 4G · syncs every 5 minutes', amount: Math.round(base * 1.18), purpose: `Biometric device × ${qty}`, source: 'either',
      lines: [{ label: 'Device', value: `₹${PRICES.biometricDevice.toLocaleString('en-IN')} × ${qty}` }, { label: 'GST 18%', value: inr(Math.round(base * 0.18)) }, { label: 'Delivery', value: '3-5 working days, free installation' }],
      onSuccess: () => { s.set({ devices: s.devices + qty }); toast.success(`Order placed for ${qty} device${qty > 1 ? 's' : ''}`); },
    });
  };
  const saveDetails = () => {
    const e: Record<string, string> = {};
    if (bd.name.trim().length < 3) e.name = 'Company name is required';
    if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(bd.gstin.toUpperCase())) e.gstin = 'GSTIN format: 09AABCB1234F1Z9 (15 characters)';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(bd.email)) e.email = 'Enter a valid email';
    if (bd.addr.trim().length < 10) e.addr = 'Enter the full billing address';
    setErr(e);
    if (Object.keys(e).length) return;
    toast.success('Billing details updated'); setDetails(false);
  };
  const txns = s.txns.filter((t) => filter === 'All' || (filter === 'Credits' ? t.amount > 0 : t.amount < 0));
  const invoices = [['INV-2026-0214', '25 Feb 2026', 'HRMS Growth - 25 seats, 12 months', 17346], ['INV-2026-0188', '12 Jan 2026', 'Biometric device × 1', 8850], ['INV-2025-0097', '25 Feb 2025', 'HRMS Growth - 20 seats, 12 months', 13877]];

  return (
    <div>
      <PageHeader title="Billing & Wallet" sub="Plan, payout wallet, invoices and devices" actions={<Button kind="secondary" icon={Phone} onClick={() => toast.success('Sales will call you on +91 98XXX XX210 within 2 hours')}>Contact sales</Button>} />
      <div className="grid gap-5 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-3xl bg-brand p-6 text-white shadow-glow">
          <motion.div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-white/10" animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 6 }} />
          <div className="relative text-[13px] font-semibold text-brand-100">Budgetree Payouts wallet</div>
          <motion.div key={s.wallet} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="relative mt-2 text-4xl font-bold tracking-tight">{inr(s.wallet, true)}</motion.div>
          <div className="relative mt-1 text-xs text-brand-100">Used for salaries, advances, EWA, verifications and reimbursements</div>
          <div className="relative mt-6 flex gap-2.5">
            <button onClick={() => openAddFunds()} className="flex h-10 items-center gap-2 rounded-[10px] bg-white px-4 text-[13px] font-bold text-brand-800 transition hover:-translate-y-0.5"><Plus className="h-4 w-4" />Add funds</button>
            <button onClick={() => document.getElementById('txns')?.scrollIntoView({ behavior: 'smooth' })} className="flex h-10 items-center gap-2 rounded-[10px] bg-white/15 px-4 text-[13px] font-bold transition hover:bg-white/25"><History className="h-4 w-4" />View history</button>
          </div>
        </motion.div>
        <Card title="Current plan" right={<Badge>{sub.status}</Badge>}>
          <div className="flex items-center gap-2 text-xl font-bold"><Crown className="h-5 w-5 text-gold" />Engage - {PLANS.find((x) => x.id === sub.plan)!.name}</div>
          <div className="mt-1 text-xs text-body">{sub.seats} employees · {sub.cycle === 'yearly' ? 'Billed yearly' : 'Billed monthly'} · Renews {sub.renews}</div>
          <Progress className="mt-4" value={(s.people.filter((p) => p.status !== 'Inactive').length / sub.seats) * 100} tone="brand" />
          <div className="mt-2 text-xs font-medium text-body">{s.people.filter((p) => p.status !== 'Inactive').length} of {sub.seats} employee seats used · {sub.addons.length} add-ons · ₹{monthly(sub).total.toLocaleString('en-IN')} / month</div>
          <div className="mt-4"><Link href={location.pathname.startsWith('/mgmt') ? '/mgmt/subscription' : '/hr/subscription'}><Button size="sm" icon={Crown}>{location.pathname.startsWith('/mgmt') ? 'Manage plan and add-ons' : 'See plan and add-ons'}</Button></Link></div>
        </Card>
      </div>

      <Card className="mt-5" title="Billing settings" pad>
        <div className="divide-y divide-line2">
          {[[RefreshCw, 'Renew plan', `Lock current pricing by renewing before ${s.plan.renews}`, 'Renew', renew], [Fingerprint, 'Biometric devices', `${s.devices} devices connected · buy more for new branches`, 'Buy device', () => setDevice(true)],
            [FileText, 'Invoices', 'Download GST invoices and payment receipts', 'View invoices', () => document.getElementById('inv')?.scrollIntoView({ behavior: 'smooth' })], [Pencil, 'Billing details', `${bd.name} · GSTIN ${bd.gstin}`, 'Edit', () => setDetails(true)],
            [CreditCard, 'Payment method', 'Auto-debit from HDFC Bank ••••7781', 'Change', () => openPayment({ title: 'Update payment method', subtitle: 'A ₹1 authorisation is charged and refunded', amount: 1, purpose: 'Payment method verification', source: 'gateway', onSuccess: () => toast.success('Payment method updated') })]].map(([I, t, d, b, fn]: any) => (
            <div key={t} className="flex items-center gap-4 py-3.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-700"><I className="h-5 w-5" /></span>
              <div className="flex-1"><div className="text-[14px] font-semibold">{t}</div><div className="text-xs text-muted">{d}</div></div>
              <Button size="sm" kind="secondary" onClick={fn}>{b}</Button>
            </div>
          ))}
        </div>
      </Card>

      <div id="txns" className="mt-5">
        <div className="mb-3 flex flex-wrap items-center gap-3"><h3 className="flex-1 text-base font-bold">Wallet transactions</h3><Chips items={['All', 'Credits', 'Debits']} value={filter} onChange={setFilter} />
          <Button size="sm" kind="secondary" icon={Download} onClick={() => downloadCSV('wallet-statement', [['Txn ID', 'Description', 'Amount', 'Date', 'Method', 'Status', 'UTR'], ...s.txns.map((t) => [t.id, t.title, t.amount, t.date, t.method, t.status, t.utr || ''])])}>Statement</Button></div>
        <DataTable pageSize={8} rows={txns} cols={[
          { key: 'title', header: 'Description', render: (t: any) => <div className="flex items-center gap-3"><span className={cn('flex h-8 w-8 items-center justify-center rounded-full', t.amount > 0 ? 'bg-brand-100 text-brand-700' : 'bg-red-50 text-red-600')}>{t.amount > 0 ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}</span><span className="font-semibold text-ink">{t.title}</span></div> },
          { key: 'id', header: 'Txn ID' }, { key: 'date', header: 'Date' }, { key: 'method', header: 'Method' },
          { key: 'amount', header: 'Amount', align: 'right', render: (t: any) => <b className={t.amount > 0 ? 'text-brand-700' : 'text-ink'}>{t.amount > 0 ? '+ ' : '- '}{inr(Math.abs(t.amount), true)}</b> },
          { key: 'status', header: 'Status', render: (t: any) => <Badge tone={toneOf(t.status)}>{t.status}</Badge> },
        ]} />
      </div>

      <div id="inv" className="mt-5">
        <h3 className="mb-3 text-base font-bold">Invoices</h3>
        <DataTable rows={invoices.map((x) => ({ id: x[0] as string, d: x[1], desc: x[2], a: x[3] }))} cols={[
          { key: 'id', header: 'Invoice', render: (x: any) => <b className="text-ink">{x.id}</b> }, { key: 'd', header: 'Date' }, { key: 'desc', header: 'Description' },
          { key: 'a', header: 'Amount (incl. GST)', render: (x: any) => inr(x.a) }, { key: 's', header: 'Status', render: () => <Badge>Paid</Badge> },
          { key: 'dl', header: '', render: (x: any) => <Button size="sm" kind="link" icon={Download} onClick={() => downloadText(`${x.id}.txt`, `TAX INVOICE ${x.id}\nBudgetree Technology Pvt. Ltd. · GSTIN ${bd.gstin}\n${x.desc}\nAmount (incl. GST): ${inr(x.a)}\nDate: ${x.d}\nStatus: Paid`)}>Download</Button> },
        ]} />
      </div>

      <Modal open={details} onClose={() => setDetails(false)} width={540} title="Edit billing details" sub="Shown on every GST invoice">
        <div className="space-y-4 p-6">
          <Field label="Company name" req error={err.name}><Input value={bd.name} onChange={(e) => setBd({ ...bd, name: e.target.value })} /></Field>
          <Field label="GSTIN" req error={err.gstin}><Input value={bd.gstin} onChange={(e) => setBd({ ...bd, gstin: e.target.value.toUpperCase().slice(0, 15) })} /></Field>
          <Field label="Billing email" req error={err.email}><Input value={bd.email} onChange={(e) => setBd({ ...bd, email: e.target.value })} /></Field>
          <Field label="Billing address" req error={err.addr}><Input value={bd.addr} onChange={(e) => setBd({ ...bd, addr: e.target.value })} /></Field>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setDetails(false)}>Cancel</Button><Button onClick={saveDetails}>Save</Button></div>
        </div>
      </Modal>
      <Modal open={device} onClose={() => setDevice(false)} width={480} title="Buy biometric device" sub="Fingerprint + face recognition terminal">
        <div className="p-6">
          <div className="flex items-center gap-4 rounded-2xl bg-soft p-4"><motion.div animate={{ rotate: [0, -6, 6, 0] }} transition={{ repeat: Infinity, duration: 3 }} className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand text-white"><Fingerprint className="h-8 w-8" /></motion.div><div><div className="font-bold">BT-Bio X2</div><div className="text-xs text-muted">₹{PRICES.biometricDevice.toLocaleString('en-IN')} + GST · 1 year warranty</div></div></div>
          <div className="mt-5 flex items-center justify-between"><span className="text-[13px] font-semibold">Quantity</span>
            <div className="flex items-center gap-3"><Button size="sm" kind="secondary" icon={Minus} aria-label="Decrease" disabled={qty <= 1} onClick={() => setQty(qty - 1)} /><b className="w-6 text-center">{qty}</b><Button size="sm" kind="secondary" icon={Plus} aria-label="Increase" disabled={qty >= 10} onClick={() => setQty(qty + 1)} /></div></div>
          <div className="mt-4 flex justify-between rounded-xl bg-brand-50 p-3 text-[13px] font-bold text-brand-800"><span>Total incl. GST</span><span>{inr(Math.round(PRICES.biometricDevice * qty * 1.18))}</span></div>
          <div className="mt-5 flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setDevice(false)}>Cancel</Button><Button icon={Zap} onClick={buyDevice}>Continue to pay</Button></div>
        </div>
      </Modal>
      <Modal open={seatsOpen} onClose={() => setSeatsOpen(false)} width={460} title="Add employee seats" sub={`Currently ${s.plan.seats} seats · ${s.people.length} used`}>
        <div className="space-y-4 p-6">
          <Field label="Seats to add"><Select value={String(seats)} onChange={(v) => setSeats(Number(v))} options={['5', '10', '25', '50']} /></Field>
          <div className="flex justify-between rounded-xl bg-brand-50 p-3 text-[13px] font-bold text-brand-800"><span>Total incl. GST</span><span>{inr(Math.round(price * seats * 12 * 1.18))}</span></div>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setSeatsOpen(false)}>Cancel</Button><Button onClick={buySeats}>Continue to pay</Button></div>
        </div>
      </Modal>
    </div>
  );
}
export default function Billing() { return <Suspense><BillingInner /></Suspense>; }
