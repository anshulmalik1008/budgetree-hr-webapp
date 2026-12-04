'use client';
import { Glyph, Tile, MoodIcon, IconPick } from '@/components/glyph';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Gift, Send, ShoppingBag, Package, Plus, Pencil, RotateCcw, Sparkles, Minus } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Stat, Badge, Card, Chips, Modal, Field, Select, Check, Avatar, Input, LineTabs, Toggle, Person as PersonCell } from '@/components/ui';
import { DataTable } from '@/components/table';
import { useApp, useUI } from '@/lib/store';
import { useEngage, uid, Item } from '@/lib/engage';
import { inr } from '@/lib/data';

const GRADS = ['from-amber-400 to-amber-500', 'from-sky-500 to-slate-600', 'from-rose-500 to-rose-600', 'from-emerald-700 to-emerald-400', 'from-teal-500 to-teal-600', 'from-slate-600 to-slate-900'];
const IDEAS = [['🪔', 'Diwali', 'Dry-fruit hamper + SuperGift card', 1899], ['🎄', 'Christmas', 'Plum cake box + ₹1,000 voucher', 1500], ['👶', 'New parent', 'Baby care kit', 2500], ['💍', 'Wedding', 'Experience voucher for two', 5000], ['🎓', 'Graduation', 'Online course credit', 3000], ['🏠', 'Housewarming', 'Indoor plant + decor voucher', 2000], ['💐', 'Get well soon', 'Fruit basket + wellness pass', 1200], ['👋', 'Farewell', 'Engraved memento + gift card', 2500]] as const;

export default function Gifts() {
  const s = useApp(); const e = useEngage(); const { openPayment } = useUI();
  const [tab, setTab] = useState('Send gifts');
  const [cat, setCat] = useState('All');
  const [pick, setPick] = useState<Item | null>(null); const [to, setTo] = useState<string[]>([]); const [qty, setQty] = useState(1); const [note, setNote] = useState(''); const [when, setWhen] = useState('Now'); const [date, setDate] = useState(''); const [err, setErr] = useState('');
  const [prog, setProg] = useState<any>(null); const [pErr, setPErr] = useState<Record<string, string>>({});
  const [item, setItem] = useState<any>(null); const [iErr, setIErr] = useState<Record<string, string>>({});
  const active = s.people.filter((p) => p.status !== 'Inactive');
  const cats = Array.from(new Set(e.catalog.map((c) => c.cat)));
  const total = pick ? pick.pts * e.pointValue * qty * to.length : 0;
  const send = () => {
    if (!to.length) return setErr('Select at least one employee');
    if (when === 'Schedule' && (!date || new Date(date) <= new Date('2026-12-04'))) return setErr('Pick a future date to schedule');
    if (note.trim() && note.trim().length < 5) return setErr('Message must be at least 5 characters');
    setErr(''); const p = pick!; const n = to.length; const recips = [...to]; setPick(null);
    openPayment({ title: `${when === 'Schedule' ? 'Schedule' : 'Send'} ${p.name}`, subtitle: `${n} recipient${n > 1 ? 's' : ''}${when === 'Schedule' ? ` · delivers ${date}` : ' · instant on the app, WhatsApp and email'}`, amount: total, purpose: `Gifts - ${p.name}`, source: 'either', otp: total >= 10000,
      lines: [{ label: 'Item', value: `${inr(p.pts * e.pointValue)} × ${qty} × ${n}` }, { label: 'Delivery', value: p.cat === 'Merchandise' ? '3-5 days, doorstep' : 'Digital' }],
      onSuccess: () => { const st = useEngage.getState(); st.set({ orders: [...recips.map((r) => ({ id: uid('GO'), by: 'Anshul Malik', item: p.name, pts: 0, cash: p.pts * e.pointValue * qty, date: when === 'Schedule' ? date : '04 Dec 2026', status: (when === 'Schedule' || p.cat === 'Merchandise' ? 'Processing' : 'Delivered') as any, code: note || '-', kind: 'gift' as const, to: r })), ...st.orders] }); toast.success(`Gift ${when === 'Schedule' ? 'scheduled' : 'sent'} to ${n} employee${n > 1 ? 's' : ''}`); setTo([]); setQty(1); setNote(''); } });
  };
  const saveProg = () => {
    const x: Record<string, string> = {};
    if (prog.name.trim().length < 3) x.name = 'Name is required';
    if (!Number(prog.points) || Number(prog.points) < 50 || Number(prog.points) > 50000) x.points = 'Points must be 50 - 50,000';
    if (prog.trigger.trim().length < 3) x.trigger = 'Describe when it is sent';
    setPErr(x); if (Object.keys(x).length) return;
    const row = { ...prog, name: prog.name.trim(), points: Number(prog.points) };
    e.set({ giftPrograms: prog.id ? e.giftPrograms.map((g) => (g.id === prog.id ? row : g)) : [...e.giftPrograms, { ...row, id: uid('GP'), sent: 0, active: true }] });
    toast.success(prog.id ? 'Gift program updated' : 'Gift program created'); setProg(null);
  };
  const saveItem = () => {
    const x: Record<string, string> = {};
    if (item.name.trim().length < 3) x.name = 'Name is required';
    else if (e.catalog.some((c) => c.id !== item.id && c.name.toLowerCase() === item.name.trim().toLowerCase())) x.name = 'This item already exists';
    if (!Number(item.pts) || Number(item.pts) < 10 || Number(item.pts) > 200000) x.pts = 'Points must be 10 - 2,00,000';
    if (!item.cat.trim()) x.cat = 'Category is required';
    setIErr(x); if (Object.keys(x).length) return;
    const row = { ...item, name: item.name.trim(), pts: Number(item.pts), cat: item.cat.trim() };
    e.set({ catalog: item.id ? e.catalog.map((c) => (c.id === item.id ? row : c)) : [...e.catalog, { ...row, id: uid('C'), enabled: true, grad: GRADS[e.catalog.length % GRADS.length] }] });
    toast.success(item.id ? 'Item updated' : 'Item added to the shop'); setItem(null);
  };
  return (
    <div>
      <PageHeader title="Shop & gifts" sub="Send gifts, automate occasions and manage the rewards shop" actions={<><Button kind="secondary" icon={Sparkles} onClick={() => setProg({ name: '', type: 'Automated', trigger: '', points: '1000', emoji: '🎁' })}>New gift program</Button><Button icon={Plus} onClick={() => setItem({ name: '', cat: cats[0], pts: '', emoji: '🎁' })}>Add shop item</Button></>} />
      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat i={0} label="Gifts sent" num={e.orders.filter((o) => o.kind === 'gift').length + e.giftPrograms.reduce((a, g) => a + g.sent, 0)} sub="This year" icon={Gift} />
        <Stat i={1} label="Gift spend" num={e.orders.filter((o) => o.kind === 'gift').reduce((a, o) => a + o.cash, 0)} prefix="₹" sub="This year" icon={ShoppingBag} tone="info" />
        <Stat i={2} label="Shop items live" num={e.catalog.filter((c) => c.enabled).length} sub={`${cats.length} categories`} icon={Package} tone="vio" />
        <Stat i={3} label="Automations on" num={e.giftPrograms.filter((g) => g.active && g.type === 'Automated').length} sub="No manual work" icon={Sparkles} tone="warn" />
      </div>
      <LineTabs id="gf" tabs={['Send gifts', 'Gift programs', 'Manage shop', 'Occasion ideas', 'Gift history']} value={tab} onChange={setTab} />
      <div className="mt-5">
        {tab === 'Send gifts' && <>
          <div className="mb-4"><Chips items={['All', ...cats]} value={cat} onChange={setCat} /></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">{e.catalog.filter((c) => c.enabled && (cat === 'All' || c.cat === cat)).map((c, i) => (
            <motion.div key={c.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} whileHover={{ y: -4 }} className="overflow-hidden rounded-3xl border border-line/80 bg-white shadow-card">
              <Tile grad={c.grad} emoji={c.emoji} className="h-28" />
              <div className="p-4"><div className="truncate text-[13px] font-bold">{c.name}</div><div className="mt-1 flex items-center justify-between"><Badge tone="neu">{c.cat}</Badge><b className="text-brand-700">{inr(c.pts * e.pointValue)}</b></div>
                <Button size="sm" className="mt-3 w-full" icon={Send} onClick={() => { setPick(c); setErr(''); setWhen('Now'); }}>Send</Button></div>
            </motion.div>))}</div>
        </>}
        {tab === 'Gift programs' && <div className="space-y-6">{(['Automated', 'Scheduled', 'Manual'] as const).map((t) => (
          <div key={t}><div className="mb-3 flex items-center gap-2 text-sm font-bold">{t} gifts<Badge tone="neu">{e.giftPrograms.filter((g) => g.type === t).length}</Badge></div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{e.giftPrograms.filter((g) => g.type === t).map((g) => (
              <div key={g.id} className={`rounded-3xl border p-4 ${g.active ? 'border-line/80 bg-white' : 'border-dashed border-line bg-soft opacity-80'}`}>
                <div className="flex items-start justify-between"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-soft text-gold"><Glyph e={g.emoji} /></span><Toggle on={g.active} onChange={(v) => { e.set({ giftPrograms: e.giftPrograms.map((x) => (x.id === g.id ? { ...x, active: v } : x)) }); toast.success(v ? 'Program on' : 'Program paused'); }} /></div>
                <div className="mt-2 text-[13px] font-bold">{g.name}</div><div className="text-xs text-muted">{g.trigger}</div>
                <div className="mt-3 flex items-center justify-between text-xs"><span className="rounded-full bg-amber-50 px-2 py-0.5 font-bold text-amber-700">{g.points.toLocaleString('en-IN')} pts</span><span className="text-muted">{g.sent} sent</span></div>
                <Button size="sm" kind="secondary" className="mt-3 w-full" icon={Pencil} onClick={() => { setPErr({}); setProg({ ...g, points: String(g.points) }); }}>Edit</Button>
              </div>))}</div></div>))}</div>}
        {tab === 'Manage shop' && <DataTable rows={e.catalog} cols={[
          { key: 'name', header: 'Item', render: (c: any) => <div className="flex items-center gap-2.5"><Tile grad={c.grad} emoji={c.emoji} className="h-9 w-9 rounded-xl" iconClass="!h-4 !w-4" /><b>{c.name}</b></div> },
          { key: 'cat', header: 'Category' }, { key: 'pts', header: 'Points', render: (c: any) => c.pts.toLocaleString('en-IN'), sort: (c: any) => c.pts },
          { key: 'enabled', header: 'Visible in app', render: (c: any) => <Toggle on={c.enabled} onChange={(v) => { e.set({ catalog: e.catalog.map((x) => (x.id === c.id ? { ...x, enabled: v } : x)) }); toast.success(v ? 'Shown in the shop' : 'Hidden from the shop'); }} /> },
          { key: 'x', header: '', render: (c: any) => <Button size="sm" kind="secondary" icon={Pencil} onClick={() => { setIErr({}); setItem({ ...c, pts: String(c.pts) }); }}>Edit</Button> },
        ]} />}
        {tab === 'Occasion ideas' && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{IDEAS.map(([em, t, d, p]) => (
          <div key={t} className="rounded-3xl border border-line/80 bg-white p-5"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-soft text-gold"><Glyph e={em} /></span><div className="mt-2 font-bold">{t}</div><div className="text-xs text-muted">{d}</div><div className="mt-3 flex items-center justify-between"><b className="text-brand-700">{inr(p)}</b><Button size="sm" kind="ghost" onClick={() => { setPick({ id: 'idea-' + t, name: `${t} - ${d}`, cat: 'Hampers', pts: p / e.pointValue, emoji: em, grad: GRADS[0], enabled: true }); setErr(''); setWhen('Now'); }}>Send</Button></div></div>))}</div>}
        {tab === 'Gift history' && <DataTable rows={e.orders.filter((o) => o.kind === 'gift')} cols={[
          { key: 'date', header: 'Date' }, { key: 'to', header: 'To', render: (o: any) => <PersonCell name={o.to || 'All staff'} /> }, { key: 'item', header: 'Gift' }, { key: 'cash', header: 'Amount', render: (o: any) => inr(o.cash) },
          { key: 'status', header: 'Status', render: (o: any) => <Badge tone={o.status === 'Delivered' ? 'ok' : o.status === 'Processing' ? 'warn' : 'bad'}>{o.status}</Badge> },
          { key: 'x', header: '', render: (o: any) => o.status === 'Processing' ? <Button size="sm" kind="secondary" icon={RotateCcw} onClick={() => { e.set({ orders: e.orders.map((x) => (x.id === o.id ? { ...x, status: 'Revoked' } : x)) }); useApp.getState().credit(o.cash, `Gift revoked - ${o.item}`, 'Refund to wallet'); toast.success('Gift revoked', { description: `${inr(o.cash)} refunded to your wallet` }); }}>Revoke</Button> : null },
        ]} />}
      </div>
      <Modal open={!!pick} onClose={() => setPick(null)} width={560} title={pick?.name || ''} sub="Choose recipients">
        {pick && <div className="space-y-4 p-6">
          <div className="flex items-center justify-between"><span className="text-[13px] font-semibold">Recipients ({to.length})</span><button className="text-xs font-semibold text-brand-700" onClick={() => setTo(to.length === active.length ? [] : active.map((p) => p.name))}>{to.length === active.length ? 'Clear all' : 'Select all'}</button></div>
          <div className="grid max-h-52 gap-1 overflow-y-auto sm:grid-cols-2">{active.map((p) => <label key={p.id} className="flex cursor-pointer items-center gap-2 rounded-xl p-2 hover:bg-soft"><Check on={to.includes(p.name)} onChange={(v) => setTo(v ? [...to, p.name] : to.filter((x) => x !== p.name))} /><Avatar name={p.name} size={26} /><span className="text-[13px]">{p.name}</span></label>)}</div>
          <div className="flex flex-wrap items-center gap-4"><div className="flex items-center gap-2"><span className="text-[13px] font-semibold">Qty each</span><button aria-label="Less" onClick={() => setQty(Math.max(1, qty - 1))} className="rounded-lg border border-line p-1.5"><Minus className="h-4 w-4" /></button><b>{qty}</b><button aria-label="More" onClick={() => setQty(Math.min(10, qty + 1))} className="rounded-lg border border-line p-1.5"><Plus className="h-4 w-4" /></button></div>
            <Chips items={['Now', 'Schedule']} value={when} onChange={setWhen} />{when === 'Schedule' && <Input type="date" min="2026-12-05" value={date} onChange={(ev) => setDate(ev.target.value)} className="w-44" />}</div>
          <Field label="Message (optional)" error={err}><Input value={note} onChange={(ev) => setNote(ev.target.value.slice(0, 120))} placeholder="Happy holidays from the team!" /></Field>
          <div className="flex items-center justify-between rounded-2xl bg-soft p-3"><span className="text-[13px] text-muted">Total</span><b className="text-lg">{inr(total)}</b></div>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setPick(null)}>Cancel</Button><Button onClick={send}>Continue to pay</Button></div>
        </div>}
      </Modal>
      <Modal open={!!prog} onClose={() => setProg(null)} width={500} title={prog?.id ? 'Edit gift program' : 'New gift program'}>
        {prog && <div className="grid gap-4 p-6 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label="Name" req error={pErr.name}><Input value={prog.name} onChange={(ev) => setProg({ ...prog, name: ev.target.value.slice(0, 40) })} /></Field></div>
          <Field label="Type"><Select value={prog.type} onChange={(v) => setProg({ ...prog, type: v })} options={['Automated', 'Scheduled', 'Manual']} /></Field>
          <Field label="Points" req error={pErr.points}><Input value={prog.points} onChange={(ev) => setProg({ ...prog, points: ev.target.value.replace(/\D/g, '').slice(0, 5) })} /></Field>
          <div className="sm:col-span-2"><Field label={prog.type === 'Automated' ? 'Trigger' : prog.type === 'Scheduled' ? 'Send on' : 'Note'} req error={pErr.trigger}><Input value={prog.trigger} onChange={(ev) => setProg({ ...prog, trigger: ev.target.value.slice(0, 60) })} placeholder={prog.type === 'Automated' ? 'On 2nd work anniversary' : '31 Dec 2026, 10:00 AM'} /></Field></div>
          <Field label="Icon"><IconPick items={['🎁', '🎂', '🏅', '🎄', '🪔', '👋']} value={prog.emoji} onChange={(v) => setProg({ ...prog, emoji: v })} /></Field>
          <div className="flex items-end justify-end gap-2.5"><Button kind="secondary" onClick={() => setProg(null)}>Cancel</Button><Button onClick={saveProg}>Save</Button></div>
        </div>}
      </Modal>
      <Modal open={!!item} onClose={() => setItem(null)} width={480} title={item?.id ? 'Edit shop item' : 'Add shop item'} sub="In-house products, vouchers or experiences">
        {item && <div className="grid gap-4 p-6 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label="Item name" req error={iErr.name}><Input value={item.name} onChange={(ev) => setItem({ ...item, name: ev.target.value.slice(0, 50) })} placeholder="e.g. Budgetree coffee mug" /></Field></div>
          <Field label="Category" req error={iErr.cat}><Input list="cats" value={item.cat} onChange={(ev) => setItem({ ...item, cat: ev.target.value.slice(0, 24) })} /><datalist id="cats">{cats.map((c) => <option key={c} value={c} />)}</datalist></Field>
          <Field label="Points" req error={iErr.pts}><Input value={item.pts} onChange={(ev) => setItem({ ...item, pts: ev.target.value.replace(/\D/g, '').slice(0, 6) })} /></Field>
          <Field label="Icon"><IconPick items={['🎁', '☕', '🎧', '👕', '🎟️', '🪴']} value={item.emoji} onChange={(v) => setItem({ ...item, emoji: v })} /></Field>
          <div className="flex items-end justify-end gap-2.5"><Button kind="secondary" onClick={() => setItem(null)}>Cancel</Button><Button onClick={saveItem}>Save</Button></div>
        </div>}
      </Modal>
      <Card className="hidden">.</Card>
    </div>
  );
}
