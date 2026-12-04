'use client';
import { Glyph, Tile, MoodIcon, IconPick } from '@/components/glyph';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { HeartHandshake, Plus, Pencil, Users, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Stat, Badge, Chips, Modal, Field, Input, Select, Avatar, Drawer } from '@/components/ui';
import { useEngage, uid, Benefit } from '@/lib/engage';

const CATS = ['Health & wellness', 'Tax & flexi', 'Perks & discounts', 'Lifestyle', 'Financial'];
export default function Benefits() {
  const e = useEngage();
  const [cat, setCat] = useState('All');
  const [edit, setEdit] = useState<any>(null); const [err, setErr] = useState<Record<string, string>>({});
  const [view, setView] = useState<Benefit | null>(null);
  const save = () => {
    const x: Record<string, string> = {};
    if (edit.name.trim().length < 3) x.name = 'Name is required';
    if (edit.desc.trim().length < 10) x.desc = 'Describe the benefit in at least 10 characters';
    if (!edit.value.trim()) x.value = 'Value is required (e.g. ₹2,000 / month)';
    setErr(x); if (Object.keys(x).length) return;
    const row = { ...edit, name: edit.name.trim(), desc: edit.desc.trim(), value: edit.value.trim() };
    e.set({ benefits: edit.id ? e.benefits.map((b) => (b.id === edit.id ? row : b)) : [...e.benefits, { ...row, id: uid('B'), enrolled: [] }] });
    toast.success(edit.id ? 'Benefit updated' : 'Benefit launched', { description: edit.id ? undefined : 'Employees can enrol from the app' }); setEdit(null);
  };
  const list = e.benefits.filter((b) => cat === 'All' || b.cat === cat);
  return (
    <div>
      <PageHeader title="Benefits" sub="Health, wellness, flexi, perks and financial wellbeing" actions={<Button icon={Plus} onClick={() => { setErr({}); setEdit({ name: '', cat: CATS[0], desc: '', value: '', emoji: '🎁' }); }}>Add benefit</Button>} />
      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat i={0} label="Benefit programs" num={e.benefits.length} sub={`${CATS.length} categories`} icon={HeartHandshake} />
        <Stat i={1} label="Enrolments" num={e.benefits.reduce((a, b) => a + b.enrolled.length, 0)} sub="Across programs" icon={Users} tone="info" />
        <Stat i={2} label="Insurance cover" value="₹5 lakh" sub="Family floater" icon={HeartHandshake} tone="vio" />
        <Stat i={3} label="Tax saved" num={184000} prefix="₹" sub="Flexi benefits this year" icon={HeartHandshake} tone="warn" />
      </div>
      <div className="mb-4"><Chips items={['All', ...CATS]} value={cat} onChange={setCat} /></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{list.map((b, i) => (
        <motion.div key={b.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="rounded-3xl border border-line/80 bg-white p-5 shadow-card">
          <div className="flex items-start justify-between"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-soft text-gold"><Glyph e={b.emoji} className="h-6 w-6" /></span><Badge tone="neu">{b.cat}</Badge></div>
          <div className="mt-3 font-bold">{b.name}</div><div className="mt-0.5 text-xs text-muted">{b.desc}</div>
          <div className="mt-3 text-sm font-extrabold text-brand-700">{b.value}</div>
          <div className="mt-4 flex items-center gap-2"><button onClick={() => setView(b)} className="flex flex-1 items-center gap-2 text-left text-xs text-muted hover:text-ink"><div className="flex -space-x-2">{b.enrolled.slice(0, 3).map((n) => <Avatar key={n} name={n} size={24} className="ring-2 ring-white" />)}</div>{b.enrolled.length} enrolled</button>
            <button aria-label="Edit" onClick={() => { setErr({}); setEdit({ ...b }); }} className="rounded-lg p-1.5 hover:bg-soft"><Pencil className="h-4 w-4 text-muted" /></button><button aria-label="Remove" onClick={() => { e.set({ benefits: e.benefits.filter((x) => x.id !== b.id) }); toast.success('Benefit removed'); }} className="rounded-lg p-1.5 hover:bg-red-50"><Trash2 className="h-4 w-4 text-red-400" /></button></div>
        </motion.div>))}</div>
      <Modal open={!!edit} onClose={() => setEdit(null)} width={500} title={edit?.id ? 'Edit benefit' : 'Add benefit'}>
        {edit && <div className="grid gap-4 p-6 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label="Name" req error={err.name}><Input value={edit.name} onChange={(ev) => setEdit({ ...edit, name: ev.target.value.slice(0, 40) })} /></Field></div>
          <Field label="Category"><Select value={edit.cat} onChange={(v) => setEdit({ ...edit, cat: v })} options={CATS} /></Field>
          <Field label="Value" req error={err.value}><Input value={edit.value} onChange={(ev) => setEdit({ ...edit, value: ev.target.value.slice(0, 30) })} placeholder="₹2,000 / month" /></Field>
          <div className="sm:col-span-2"><Field label="Description" req error={err.desc}><Input value={edit.desc} onChange={(ev) => setEdit({ ...edit, desc: ev.target.value.slice(0, 120) })} /></Field></div>
          <Field label="Icon"><IconPick items={['🎁', '🩺', '🧘', '🍱', '📚', '🏷️']} value={edit.emoji} onChange={(v) => setEdit({ ...edit, emoji: v })} /></Field>
          <div className="flex items-end justify-end gap-2.5"><Button kind="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button onClick={save}>Save</Button></div>
        </div>}
      </Modal>
      <Drawer open={!!view} onClose={() => setView(null)} title={view?.name || ''} sub={`${view?.enrolled.length || 0} enrolled`}>
        {view && <div className="space-y-2 p-6">{view.enrolled.map((n) => <div key={n} className="flex items-center gap-2.5"><Avatar name={n} size={30} /><span className="text-[13px]">{n}</span></div>)}{!view.enrolled.length && <div className="text-sm text-muted">No one has enrolled yet</div>}</div>}
      </Drawer>
    </div>
  );
}
