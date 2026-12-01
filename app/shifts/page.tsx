'use client';
import { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Badge, LineTabs, Modal, Field, Input, Select, Toggle, Card } from '@/components/ui';
import { DataTable } from '@/components/table';
import { SHIFTS } from '@/lib/data';

export default function Shifts() {
  const [tab, setTab] = useState('Shifts');
  const [rows, setRows] = useState(SHIFTS.map((s, i) => ({ id: String(i), name: s[0] as string, time: s[1] as string, brk: s[2] as string, grace: s[3] as string, staff: s[4] as number })));
  const [breaks, setBreaks] = useState([{ id: '1', name: 'Lunch', mins: 60, paid: false }, { id: '2', name: 'Tea break', mins: 15, paid: true }]);
  const [edit, setEdit] = useState<any>(null);
  const [err, setErr] = useState<Record<string, string>>({});
  const save = () => {
    const e: Record<string, string> = {};
    if (edit.name.trim().length < 2) e.name = 'Shift name is required';
    else if (rows.some((r) => r.id !== edit.id && r.name.toLowerCase() === edit.name.trim().toLowerCase())) e.name = 'A shift with this name exists';
    if (!edit.start || !edit.end) e.end = 'Start and end time are required';
    else if (edit.start === edit.end) e.end = 'End time must differ from start time';
    const g = Number(edit.grace); if (isNaN(g) || g < 0 || g > 60) e.grace = 'Grace must be 0-60 minutes';
    setErr(e); if (Object.keys(e).length) return;
    const f = (t: string) => { let [h, m] = t.split(':').map(Number); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ap}`; };
    const row = { id: edit.id || String(Date.now()), name: edit.name.trim(), time: `${f(edit.start)} - ${f(edit.end)}`, brk: edit.brk, grace: `${g} mins`, staff: edit.staff || 0 };
    setRows(edit.id ? rows.map((r) => (r.id === edit.id ? row : r)) : [...rows, row]);
    toast.success(edit.id ? 'Shift updated' : 'Shift added'); setEdit(null);
  };
  return (
    <div>
      <PageHeader title="Shifts & Breaks" sub="Company shifts used in rosters and attendance rules" actions={<Button icon={Plus} onClick={() => { setErr({}); setEdit(tab === 'Breaks' ? { kind: 'break', name: '', mins: '30' } : { name: '', start: '09:30', end: '18:30', brk: '1 hr lunch', grace: '15' }); }}>{tab === 'Breaks' ? 'Add break' : 'Add shift'}</Button>} />
      <LineTabs id="sh" tabs={['Shifts', 'Breaks', 'Automation Rules']} value={tab} onChange={setTab} />
      <div className="mt-4">
        {tab === 'Shifts' && <DataTable rows={rows} cols={[
          { key: 'name', header: 'Shift name', render: (r: any) => <b className="text-ink">{r.name}</b> }, { key: 'time', header: 'Timings' }, { key: 'brk', header: 'Break' }, { key: 'grace', header: 'Grace' }, { key: 'staff', header: 'Staff' },
          { key: 's', header: 'Status', render: () => <Badge>Active</Badge> },
          { key: 'a', header: '', render: (r: any) => <div className="flex gap-1"><button aria-label="Edit" onClick={() => { setErr({}); const [a, b] = r.time.split(' - '); const t = (x: string) => { if (!x || !x.includes(':')) return '09:00'; const [hm, ap] = x.split(' '); let [h, m] = hm.split(':').map(Number); if (ap === 'PM' && h < 12) h += 12; if (ap === 'AM' && h === 12) h = 0; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; }; setEdit({ ...r, start: t(a), end: t(b), grace: r.grace.replace(/\D/g, '') || '0' }); }} className="rounded-lg p-1.5 hover:bg-soft"><Pencil className="h-4 w-4 text-muted" /></button>
            <button aria-label="Delete" onClick={() => { if (r.staff > 0) return toast.error(`${r.staff} staff are on this shift - move them first`); setRows(rows.filter((x) => x.id !== r.id)); toast.success('Shift deleted'); }} className="rounded-lg p-1.5 hover:bg-red-50"><Trash2 className="h-4 w-4 text-red-500" /></button></div> },
        ]} />}
        {tab === 'Breaks' && <DataTable rows={breaks} cols={[{ key: 'name', header: 'Break', render: (b: any) => <b className="text-ink">{b.name}</b> }, { key: 'mins', header: 'Duration', render: (b: any) => `${b.mins} mins` }, { key: 'paid', header: 'Paid break', render: (b: any) => <Toggle on={b.paid} onChange={(v) => setBreaks(breaks.map((x) => (x.id === b.id ? { ...x, paid: v } : x)))} /> }]} />}
        {tab === 'Automation Rules' && <Card>{[['Auto half-day if worked hours < 4.5', true], ['Auto absent if no punch by 11:00 AM', true], ['Auto punch-out at shift end + 2 hrs', false], ['Overtime after 9 hours', true]].map(([t, v]: any) => <RuleRow key={t} t={t} v={v} />)}</Card>}
      </div>
      <Modal open={!!edit} onClose={() => setEdit(null)} width={480} title={edit?.kind === 'break' ? 'Add break' : edit?.id ? 'Edit shift' : 'Add shift'}>
        {edit && (edit.kind === 'break' ? (
          <div className="space-y-4 p-6">
            <Field label="Break name" req error={err.name}><Input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
            <Field label="Duration (minutes)" req error={err.mins}><Input value={edit.mins} onChange={(e) => setEdit({ ...edit, mins: e.target.value.replace(/\D/g, '').slice(0, 3) })} /></Field>
            <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button onClick={() => { const e: any = {}; if (edit.name.trim().length < 2) e.name = 'Name is required'; if (!Number(edit.mins) || Number(edit.mins) > 120) e.mins = 'Enter 1-120 minutes'; setErr(e); if (Object.keys(e).length) return; setBreaks([...breaks, { id: String(Date.now()), name: edit.name.trim(), mins: Number(edit.mins), paid: false }]); toast.success('Break added'); setEdit(null); }}>Save</Button></div>
          </div>
        ) : (
          <div className="grid gap-4 p-6 sm:grid-cols-2">
            <div className="sm:col-span-2"><Field label="Shift name" req error={err.name}><Input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value.slice(0, 30) })} placeholder="e.g. Evening" /></Field></div>
            <Field label="Start time" req><Input type="time" value={edit.start} onChange={(e) => setEdit({ ...edit, start: e.target.value })} /></Field>
            <Field label="End time" req error={err.end}><Input type="time" value={edit.end} onChange={(e) => setEdit({ ...edit, end: e.target.value })} /></Field>
            <Field label="Break"><Select value={edit.brk} onChange={(v) => setEdit({ ...edit, brk: v })} options={['1 hr lunch', '45 mins', '30 mins', 'None']} /></Field>
            <Field label="Grace (minutes)" error={err.grace}><Input value={edit.grace} onChange={(e) => setEdit({ ...edit, grace: e.target.value.replace(/\D/g, '').slice(0, 2) })} /></Field>
            <div className="flex justify-end gap-2.5 sm:col-span-2"><Button kind="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button onClick={save}>Save shift</Button></div>
          </div>
        ))}
      </Modal>
    </div>
  );
}
function RuleRow({ t, v }: { t: string; v: boolean }) {
  const [on, setOn] = useState(v);
  return <div className="flex items-center justify-between border-b border-line2 py-3 text-[13px] font-semibold last:border-0">{t}<Toggle on={on} onChange={(x) => { setOn(x); toast.success(`Rule ${x ? 'enabled' : 'disabled'}`); }} /></div>;
}
