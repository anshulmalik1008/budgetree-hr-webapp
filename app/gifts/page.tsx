'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Gift, ShoppingBag, Send, Package, Minus, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Stat, Badge, Card, Chips, Modal, Field, Select, Check, Avatar, Input } from '@/components/ui';
import { DataTable } from '@/components/table';
import { useApp, useUI } from '@/lib/store';
import { inr } from '@/lib/data';

const CATALOG = [
  { id: 'g1', name: 'Amazon Pay gift card', cat: 'Gift cards', price: 1000, emoji: '🛍️', grad: 'from-amber-400 to-orange-500' },
  { id: 'g2', name: 'Flipkart gift card', cat: 'Gift cards', price: 1000, emoji: '📦', grad: 'from-blue-500 to-indigo-600' },
  { id: 'g3', name: 'Myntra gift card', cat: 'Gift cards', price: 2000, emoji: '👗', grad: 'from-pink-500 to-rose-600' },
  { id: 'g4', name: 'SuperGift multi-brand card', cat: 'Gift cards', price: 2500, emoji: '🎁', grad: 'from-brand-700 to-brand-500' },
  { id: 'g5', name: 'Festive dry-fruit hamper', cat: 'Hampers', price: 1899, emoji: '🧺', grad: 'from-yellow-500 to-amber-700' },
  { id: 'g6', name: 'Premium sweets box', cat: 'Hampers', price: 1299, emoji: '🍬', grad: 'from-red-400 to-rose-500' },
  { id: 'g7', name: 'Wireless earbuds', cat: 'Merchandise', price: 2999, emoji: '🎧', grad: 'from-slate-600 to-slate-800' },
  { id: 'g8', name: 'Branded hoodie', cat: 'Merchandise', price: 1499, emoji: '🧥', grad: 'from-emerald-600 to-teal-700' },
  { id: 'g9', name: 'Digital gold ₹1,000', cat: 'Digital gold', price: 1000, emoji: '🪙', grad: 'from-yellow-400 to-yellow-600' },
];
export default function Gifts() {
  const s = useApp(); const { openPayment } = useUI();
  const [cat, setCat] = useState('All');
  const [pick, setPick] = useState<typeof CATALOG[0] | null>(null);
  const [to, setTo] = useState<string[]>([]);
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  const [orders, setOrders] = useState([{ id: 'GO-5512', item: 'Premium sweets box', count: 14, amount: 18186, date: '28 Oct 2026', status: 'Delivered' }, { id: 'GO-5498', item: 'SuperGift multi-brand card', count: 3, amount: 7500, date: '02 Oct 2026', status: 'Delivered' }]);
  const active = s.people.filter((p) => p.status !== 'Inactive');
  const total = pick ? pick.price * qty * to.length : 0;
  const send = () => {
    if (!to.length) return setErr('Select at least one employee');
    if (note.trim().length > 0 && note.trim().length < 5) return setErr('Message must be at least 5 characters');
    setErr(''); const p = pick!; const n = to.length; const q = qty;
    setPick(null);
    openPayment({ title: `Send ${p.name}`, subtitle: `${n} recipient${n > 1 ? 's' : ''} · delivered on SiriPay app, WhatsApp and email`, amount: total, purpose: `Gifts - ${p.name}`, source: 'either', otp: total >= 10000,
      lines: [{ label: 'Item', value: `${inr(p.price)} × ${q} × ${n}` }, { label: 'Delivery', value: p.cat === 'Gift cards' || p.cat === 'Digital gold' ? 'Instant, digital' : '3-5 days, doorstep' }, { label: 'GST', value: 'Included' }],
      onSuccess: () => { setOrders([{ id: 'GO-' + (5513 + orders.length), item: p.name, count: n * q, amount: total, date: '01 Dec 2026', status: p.cat === 'Gift cards' || p.cat === 'Digital gold' ? 'Delivered' : 'Processing' }, ...orders]); toast.success(`Gift sent to ${n} employee${n > 1 ? 's' : ''}`); setTo([]); setQty(1); setNote(''); } });
  };
  return (
    <div>
      <PageHeader title="Gift Management" sub="Gift cards, hampers, merchandise and digital gold for your team - powered by Budgetree gifting" />
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat i={0} label="Gifts sent" num={orders.reduce((a, o) => a + o.count, 0)} sub="This year" icon={Gift} />
        <Stat i={1} label="Spend" num={orders.reduce((a, o) => a + o.amount, 0)} prefix="₹" sub="This year" icon={ShoppingBag} tone="info" />
        <Stat i={2} label="Brands" value="500+" sub="Gift card brands" icon={Package} tone="vio" />
        <Stat i={3} label="In transit" num={orders.filter((o) => o.status === 'Processing').length} sub="Hampers & merchandise" icon={Send} tone="warn" />
      </div>
      <div className="mb-4"><Chips items={['All', 'Gift cards', 'Hampers', 'Merchandise', 'Digital gold']} value={cat} onChange={setCat} /></div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {CATALOG.filter((c) => cat === 'All' || c.cat === cat).map((c, i) => (
          <motion.div key={c.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} whileHover={{ y: -4 }} className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
            <div className={`flex h-28 items-center justify-center bg-gradient-to-br text-5xl ${c.grad}`}><motion.span whileHover={{ scale: 1.2, rotate: 8 }}>{c.emoji}</motion.span></div>
            <div className="p-4"><div className="text-[13px] font-bold">{c.name}</div><div className="mt-1 flex items-center justify-between"><Badge tone="neu">{c.cat}</Badge><b className="text-brand-700">{inr(c.price)}</b></div>
              <Button size="sm" className="mt-3 w-full" icon={Send} onClick={() => { setPick(c); setErr(''); }}>Send</Button></div>
          </motion.div>))}
      </div>
      <Card title="Gift orders" className="mt-5">
        <DataTable rows={orders} cols={[{ key: 'id', header: 'Order' }, { key: 'item', header: 'Item' }, { key: 'count', header: 'Qty' }, { key: 'amount', header: 'Amount', render: (o: any) => inr(o.amount) }, { key: 'date', header: 'Date' }, { key: 'status', header: 'Status', render: (o: any) => <Badge tone={o.status === 'Delivered' ? 'ok' : 'warn'}>{o.status}</Badge> }]} />
      </Card>
      <Modal open={!!pick} onClose={() => setPick(null)} width={540} title={pick?.name || ''} sub="Pick recipients">
        {pick && <div className="space-y-4 p-6">
          <div className="flex items-center justify-between"><span className="text-[13px] font-semibold">Recipients ({to.length})</span><button className="text-xs font-semibold text-brand-700" onClick={() => setTo(to.length === active.length ? [] : active.map((p) => p.name))}>{to.length === active.length ? 'Clear all' : 'Select all'}</button></div>
          <div className="grid max-h-56 gap-1 overflow-y-auto sm:grid-cols-2">{active.map((p) => <label key={p.id} className="flex cursor-pointer items-center gap-2 rounded-lg p-2 hover:bg-soft"><Check on={to.includes(p.name)} onChange={(v) => setTo(v ? [...to, p.name] : to.filter((x) => x !== p.name))} /><Avatar name={p.name} size={26} /><span className="text-[13px]">{p.name}</span></label>)}</div>
          <div className="flex items-center gap-3"><span className="text-[13px] font-semibold">Quantity each</span><button aria-label="Less" onClick={() => setQty(Math.max(1, qty - 1))} className="rounded-lg border border-line p-1.5"><Minus className="h-4 w-4" /></button><b>{qty}</b><button aria-label="More" onClick={() => setQty(Math.min(10, qty + 1))} className="rounded-lg border border-line p-1.5"><Plus className="h-4 w-4" /></button></div>
          <Field label="Message (optional)" error={err}><Input value={note} onChange={(e) => setNote(e.target.value.slice(0, 120))} placeholder="Happy holidays from the team!" /></Field>
          <div className="flex items-center justify-between rounded-xl bg-soft p-3"><span className="text-[13px] text-muted">Total</span><b className="text-lg">{inr(total)}</b></div>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setPick(null)}>Cancel</Button><Button onClick={send}>Continue to pay</Button></div>
        </div>}
      </Modal>
    </div>
  );
}
