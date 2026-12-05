'use client';
import { Glyph, Tile, MoodIcon, IconPick } from '@/components/glyph';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { celebrate } from '@/lib/celebrate';
import { Wallet, ShoppingBag, Search, Plus, Minus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/components/ui';
import { AppHeader, ABtn, Sheet, useMe, Empty2 } from '@/components/app-ui';
import { useEngage } from '@/lib/engage';
import { useUI } from '@/lib/store';
import { inr } from '@/lib/data';

export default function Shop() {
  const me = useMe(); const e = useEngage(); const { openPayment } = useUI(); const router = useRouter();
  const [cat, setCat] = useState('All'); const [q, setQ] = useState(''); const [open, setOpen] = useState(false);
  const items = e.catalog.filter((c) => c.enabled);
  const cats = ['All', ...Array.from(new Set(items.map((c) => c.cat)))];
  const list = items.filter((c) => (cat === 'All' || c.cat === cat) && c.name.toLowerCase().includes(q.toLowerCase()));
  const cart = e.cart.map((id) => e.catalog.find((c) => c.id === id)!).filter(Boolean);
  const total = cart.reduce((a, c) => a + c.pts, 0); const bal = e.points[me.name] || 0; const short = Math.max(0, total - bal);
  const add = (id: string) => { if (e.cart.filter((x) => x === id).length >= 5) return toast.error('Max 5 of the same item'); e.set({ cart: [...e.cart, id] }); toast.success('Added to cart'); };
  const remove = (id: string) => { const i = e.cart.indexOf(id); if (i >= 0) e.set({ cart: e.cart.filter((_, k) => k !== i) }); };
  const checkout = () => {
    if (!cart.length) return;
    const done = (cash: number) => { const o = useEngage.getState().redeem(me.name, cart.map((c) => c.id), cash); celebrate(); toast.success(`${o.length} item${o.length > 1 ? 's' : ''} redeemed`, { description: 'Codes are in My vouchers' }); setOpen(false); router.push('/app/orders'); };
    if (!short) return done(0);
    openPayment({ title: 'Pay the balance', subtitle: `${bal.toLocaleString('en-IN')} points used · ${short.toLocaleString('en-IN')} points short`, amount: short * e.pointValue, purpose: 'Shop top-up', source: 'gateway', lines: [{ label: 'Cart total', value: `${total.toLocaleString('en-IN')} pts` }, { label: 'Your points', value: bal.toLocaleString('en-IN') }, { label: 'Pay by UPI / card', value: inr(short * e.pointValue) }], onSuccess: () => done(short * e.pointValue) });
  };
  const grouped = Array.from(new Set(e.cart)).map((id) => ({ it: e.catalog.find((c) => c.id === id)!, n: e.cart.filter((x) => x === id).length })).filter((x) => x.it);
  return (
    <div>
      <AppHeader title="Rewards shop" sub={`Wallet ₹${(bal * e.pointValue).toLocaleString('en-IN')}`} back="/app/wallet" right={<button onClick={() => setOpen(true)} aria-label="Cart" className="relative flex h-10 w-10 items-center justify-center rounded-full bg-brand-700 text-white"><ShoppingBag className="h-5 w-5" /><AnimatePresence>{e.cart.length > 0 && <motion.span key={e.cart.length} initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-brand-700 text-[10px] font-bold text-white">{e.cart.length}</motion.span>}</AnimatePresence></button>} />
      <div className="px-4">
        <div className="hero-dark relative mb-3 overflow-hidden rounded-3xl p-4 text-white">
          <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/[.05]" />
          <div className="relative flex items-start justify-between gap-3">
            <div className="min-w-0"><div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/60"><Wallet className="h-3.5 w-3.5" />Available wallet balance</div>
              <div className="mt-1 text-[30px] font-bold leading-none tracking-tight text-gold">₹{(bal * e.pointValue).toLocaleString('en-IN')}</div>
              <div className="mt-1.5 text-xs text-white/65">{bal.toLocaleString('en-IN')} points · 1 point = ₹{e.pointValue}</div></div>
            <a href="/app/wallet?tab=Points%20%26%20shop" className="shrink-0 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold">History</a>
          </div>
          {cart.length > 0 && <div className="relative mt-3 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl bg-white/[.07] px-3 py-2"><div className="text-white/55">In cart</div><b>₹{(total * e.pointValue).toLocaleString('en-IN')}</b></div>
            <div className="rounded-xl bg-white/[.07] px-3 py-2"><div className="text-white/55">{short ? 'Pay by card/UPI' : 'Left after order'}</div><b className={short ? 'text-gold' : ''}>₹{((short || bal - total) * e.pointValue).toLocaleString('en-IN')}</b></div>
          </div>}
        </div>
        <div className="relative"><Search className="absolute left-4 top-3.5 h-5 w-5 text-muted" /><input value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="Search Amazon, Myntra, gold…" className="h-12 w-full rounded-full bg-white pl-11 pr-4 text-[14px] outline-none ring-1 ring-black/5 focus:ring-2 focus:ring-gold" /></div>
        <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4">{cats.map((c) => <button key={c} onClick={() => setCat(c)} className={cn('shrink-0 rounded-full px-4 py-2 text-xs font-bold', cat === c ? 'bg-brand-700 text-white' : 'bg-white text-body ring-1 ring-black/5')}>{c}</button>)}</div>
        <div className="mt-4 grid grid-cols-2 gap-3">{list.map((c, i) => (
          <motion.div key={c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="overflow-hidden rounded-2xl bg-white ring-1 ring-black/5">
            <Tile grad={c.grad} emoji={c.emoji} className="h-24" />
            <div className="p-3"><div className="line-clamp-2 h-9 text-[12px] font-bold leading-tight">{c.name}</div><div className="mt-2 flex items-center justify-between"><b className="text-[13px]">{c.pts.toLocaleString('en-IN')} <span className="text-[10px] text-muted">pts</span></b><motion.button whileTap={{ scale: 0.85 }} onClick={() => add(c.id)} aria-label={`Add ${c.name}`} className="flex h-8 w-8 items-center justify-center rounded-full bg-gold"><Plus className="h-4 w-4" /></motion.button></div></div>
          </motion.div>))}</div>
        {!list.length && <Empty2 emoji="🔍" title="Nothing found" />}
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} title={`Cart (${e.cart.length})`}>
        {!cart.length ? <Empty2 emoji="🛒" title="Your cart is empty" /> : <div className="space-y-3">
          {grouped.map(({ it, n }) => <div key={it.id} className="flex items-center gap-3 rounded-2xl bg-soft p-2.5"><Tile grad={it.grad} emoji={it.emoji} className="h-12 w-12 shrink-0 rounded-xl" iconClass="!h-5 !w-5" /><div className="min-w-0 flex-1"><div className="truncate text-[13px] font-bold">{it.name}</div><div className="text-[11px] text-muted">{(it.pts * n).toLocaleString('en-IN')} pts</div></div>
            <div className="flex items-center gap-1.5"><button aria-label="Remove one" onClick={() => remove(it.id)} className="flex h-7 w-7 items-center justify-center rounded-full bg-white">{n === 1 ? <Trash2 className="h-3.5 w-3.5 text-red-500" /> : <Minus className="h-3.5 w-3.5" />}</button><b className="w-4 text-center text-sm">{n}</b><button aria-label="Add one" onClick={() => add(it.id)} className="flex h-7 w-7 items-center justify-center rounded-full bg-white"><Plus className="h-3.5 w-3.5" /></button></div></div>)}
          <div className="space-y-1.5 rounded-2xl border border-black/10 p-4 text-[13px]"><div className="flex justify-between"><span>Total</span><b>{total.toLocaleString('en-IN')} pts</b></div><div className="flex justify-between"><span>Your points</span><b>{bal.toLocaleString('en-IN')}</b></div>{short > 0 && <div className="flex justify-between text-coral"><span>Pay by UPI / card</span><b>{inr(short * e.pointValue)}</b></div>}</div>
          <ABtn className="w-full" onClick={checkout}>{short ? `Use points + pay ${inr(short * e.pointValue)}` : 'Redeem now'}</ABtn>
        </div>}
      </Sheet>
    </div>
  );
}
