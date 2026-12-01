'use client';
import { useState } from 'react';
import { Briefcase, Box, Wrench, RotateCcw, Plus, Upload, Pencil, UserCheck } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Stat, Badge, toneOf, Person as PersonCell, LineTabs, Modal, Field, Input, Select } from '@/components/ui';
import { DataTable } from '@/components/table';
import { useApp } from '@/lib/store';
import { inr } from '@/lib/data';

export default function Assets() {
  const s = useApp();
  const [tab, setTab] = useState('All assets');
  const [assign, setAssign] = useState<number | null>(null);
  const [to, setTo] = useState(s.people[0].name);
  const [add, setAdd] = useState(false);
  const [f, setF] = useState({ name: '', cat: 'Laptop', serial: '', value: '' });
  const [err, setErr] = useState<Record<string, string>>({});
  const cats: Record<string, string> = { Laptops: 'Laptop', Monitors: 'Monitor', Phones: 'Phone', 'ID cards': 'ID card' };
  const rows = s.assets.map((a, i) => ({ ...a, id: String(i), i })).filter((a) => tab === 'All assets' || a.cat === cats[tab]);
  const cnt = (st: string) => s.assets.filter((a) => a.status === st).length;
  const save = () => {
    const e: Record<string, string> = {};
    if (f.name.trim().length < 2) e.name = 'Asset name is required';
    if (!/^[A-Z0-9-]{4,20}$/i.test(f.serial)) e.serial = '4-20 letters, digits or dashes';
    else if (s.assets.some((a) => a.serial.toLowerCase() === f.serial.toLowerCase())) e.serial = 'Serial number already exists';
    if (!Number(f.value) || Number(f.value) < 100) e.value = 'Enter value (min ₹100)';
    setErr(e); if (Object.keys(e).length) return;
    s.set({ assets: [...s.assets, { name: f.name.trim(), cat: f.cat, serial: f.serial.toUpperCase(), to: '', value: Number(f.value), bought: '01 Dec 2026', status: 'In stock' }] });
    toast.success(`${f.name} added to stock`); setF({ name: '', cat: 'Laptop', serial: '', value: '' }); setAdd(false);
  };
  return (
    <div>
      <PageHeader title="Assets" sub={`${s.assets.length} assets · ${inr(s.assets.reduce((a, x) => a + x.value, 0))} total value`} actions={<>
        <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[10px] border border-line bg-white px-4 text-[13px] font-semibold"><Upload className="h-4 w-4" />Import<input type="file" className="hidden" accept=".csv,.xlsx" onChange={(e) => e.target.files?.[0] && toast.success('Assets imported')} /></label>
        <Button icon={Plus} onClick={() => setAdd(true)}>Add asset</Button></>} />
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat i={0} label="Assigned" num={cnt('Assigned')} sub="to staff" icon={Briefcase} /><Stat i={1} label="In stock" num={cnt('In stock')} sub="Ready to issue" icon={Box} tone="info" />
        <Stat i={2} label="Under repair" num={cnt('Under repair')} sub="Avg 6 days" icon={Wrench} tone="warn" /><Stat i={3} label="Due for return" num={cnt('Return due')} sub="Offboarding" icon={RotateCcw} tone="bad" />
      </div>
      <LineTabs id="ast" tabs={['All assets', 'Laptops', 'Monitors', 'Phones', 'ID cards']} value={tab} onChange={setTab} />
      <div className="mt-4"><DataTable minWidth={1000} rows={rows} cols={[
        { key: 'name', header: 'Asset', render: (a: any) => <div><div className="font-semibold text-ink">{a.name}</div><div className="text-[11px] text-muted">{a.serial}</div></div> }, { key: 'cat', header: 'Category' },
        { key: 'to', header: 'Assigned to', render: (a: any) => (a.to ? <PersonCell name={a.to} /> : '-') }, { key: 'value', header: 'Value', render: (a: any) => inr(a.value), sort: (a: any) => a.value }, { key: 'bought', header: 'Purchased' },
        { key: 'status', header: 'Status', render: (a: any) => <Badge tone={toneOf(a.status)}>{a.status}</Badge> },
        { key: 'x', header: '', render: (a: any) => a.status === 'In stock' ? <Button size="sm" kind="ghost" icon={UserCheck} onClick={() => setAssign(a.i)}>Assign</Button>
          : a.status === 'Assigned' || a.status === 'Return due' ? <Button size="sm" kind="secondary" icon={RotateCcw} onClick={() => { s.set({ assets: s.assets.map((x, k) => (k === a.i ? { ...x, to: '', status: 'In stock' } : x)) }); toast.success(`${a.name} returned to stock`); }}>Return</Button>
            : <Button size="sm" kind="secondary" icon={Pencil} onClick={() => { s.set({ assets: s.assets.map((x, k) => (k === a.i ? { ...x, status: 'In stock' } : x)) }); toast.success('Marked as repaired'); }}>Repaired</Button> },
      ]} /></div>
      <Modal open={assign !== null} onClose={() => setAssign(null)} width={460} title="Assign asset" sub={assign !== null ? `${s.assets[assign].name} · ${s.assets[assign].serial}` : ''}>
        <div className="space-y-4 p-6">
          <Field label="Assign to" req><Select value={to} onChange={setTo} options={s.people.filter((p) => p.status !== 'Inactive').map((p) => p.name)} /></Field>
          <Field label="Condition"><Select value="New" options={['New', 'Good', 'Fair']} /></Field>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setAssign(null)}>Cancel</Button><Button onClick={() => { s.set({ assets: s.assets.map((x, k) => (k === assign ? { ...x, to, status: 'Assigned' } : x)) }); toast.success(`Assigned to ${to}`, { description: 'Acknowledgement request sent to the app' }); setAssign(null); }}>Assign</Button></div>
        </div>
      </Modal>
      <Modal open={add} onClose={() => setAdd(false)} width={480} title="Add asset">
        <div className="grid gap-4 p-6 sm:grid-cols-2">
          <Field label="Asset name" req error={err.name}><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="ThinkPad E14" /></Field>
          <Field label="Category" req><Select value={f.cat} onChange={(v) => setF({ ...f, cat: v })} options={['Laptop', 'Monitor', 'Phone', 'ID card', 'Accessory', 'Furniture']} /></Field>
          <Field label="Serial number" req error={err.serial}><Input value={f.serial} onChange={(e) => setF({ ...f, serial: e.target.value.toUpperCase().slice(0, 20) })} placeholder="PF-3KX99" /></Field>
          <Field label="Value (₹)" req error={err.value}><Input value={f.value} onChange={(e) => setF({ ...f, value: e.target.value.replace(/\D/g, '').slice(0, 7) })} placeholder="62000" /></Field>
          <div className="flex justify-end gap-2.5 sm:col-span-2"><Button kind="secondary" onClick={() => setAdd(false)}>Cancel</Button><Button onClick={save}>Add asset</Button></div>
        </div>
      </Modal>
    </div>
  );
}
