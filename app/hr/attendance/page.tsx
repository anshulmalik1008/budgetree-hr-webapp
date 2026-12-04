'use client';
import { Suspense, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Download, CheckCheck, Upload, Pencil, MapPin, Clock, Zap, CalendarDays, TrendingUp, ChevronLeft, ChevronRight, Send, Check as CheckI, X, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { usePageTab } from '@/lib/navigation';
import { PageHeader } from '@/components/shell';
import { AppPunches } from '@/components/engage/app-punches';
import { Button, Card, Stat, PillTabs, SearchBox, Select, Badge, toneOf, Person as PersonCell, Drawer, Field, Input, Toggle, Chips, cn, Check } from '@/components/ui';
import { DataTable } from '@/components/table';
import { useApp } from '@/lib/store';
import { PUNCHES, REGULARIZATIONS, inr } from '@/lib/data';
import { downloadCSV } from '@/lib/download';

const TABS = ['Live Attendance', 'Daily Attendance', 'Attendance Dashboard', 'Company Roster', 'Regularization'];
const STATUSES = ['Present', 'Absent', 'Half day', 'Week off', 'Holiday', 'Paid leave', 'Unpaid leave'];

function AttInner() {
  const s = useApp();
  const [tab, setTab] = usePageTab('tab', TABS);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('All');
  const staff = s.people.slice(0, 12).filter((p) => p.status !== 'Inactive' && p.name !== 'Meera Iyer');
  const [dayEdits, setDayEdits] = useState<Record<string, { status: string; inT: string; outT: string; ot: string; note: string }>>({});
  const day = Object.fromEntries(staff.map((p) => {
    const punch = PUNCHES[p.name];
    return [p.id, dayEdits[p.id] ?? { status: punch ? (p.name === 'Rohan Gupta' ? 'Half day' : 'Present') : 'Absent', inT: punch ? to24(punch.time) : '', outT: '', ot: '', note: '' }];
  }));
  const [edit, setEdit] = useState<string | null>(null);
  const [form, setForm] = useState({ status: 'Present', inT: '', outT: '', ot: '', note: '' });
  const [ferr, setFerr] = useState<Record<string, string>>({});

  const list = staff.filter((p) => !q || p.name.toLowerCase().includes(q.toLowerCase()));
  const openEdit = (id: string) => { setEdit(id); setForm(day[id]); setFerr({}); };
  const editName = staff.find((p) => p.id === edit)?.name;
  const save = () => {
    const e: Record<string, string> = {};
    if (['Present', 'Half day'].includes(form.status) && !form.inT) e.inT = 'Punch-in time is required for this status';
    if (form.inT && form.outT && form.outT <= form.inT) e.outT = 'Punch-out must be after punch-in';
    if (form.ot && (Number(form.ot) < 0 || Number(form.ot) > 8)) e.ot = 'Overtime must be between 0 and 8 hours';
    setFerr(e);
    if (Object.keys(e).length || !edit) return;
    setDayEdits((previous) => ({ ...previous, [edit]: form })); toast.success(`Attendance updated for ${editName}`); setEdit(null);
  };

  const live = list.map((p) => ({ p, pu: PUNCHES[p.name] }));
  const counts = { In: live.filter((x) => x.pu).length, Late: live.filter((x) => x.pu?.late).length, 'No punch in': live.filter((x) => !x.pu).length };

  let content: React.ReactNode;
  if (tab === 'Live Attendance') {
    const rows = live.filter((x) => filter === 'All' || (filter === 'In' && x.pu) || (filter === 'Late' && x.pu?.late) || (filter === 'No punch in' && !x.pu));
    content = (
      <>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <Chips items={['All', `In`, 'Late', 'No punch in']} value={filter} onChange={setFilter} />
          <span className="flex items-center gap-2 text-xs text-muted"><span className="h-2 w-2 animate-pulsering rounded-full bg-brand-500" />Live · updated just now</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map(({ p, pu }, i) => (
            <motion.div key={p.id} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.03 }} whileHover={{ y: -3 }}
              className="rounded-2xl border border-line bg-white p-4 shadow-card transition hover:shadow-pop">
              <div className="flex items-center gap-3">
                <div className="relative"><PersonCell name={p.name} sub={p.role} /><span className={cn('absolute bottom-0 left-6 h-3 w-3 rounded-full ring-2 ring-white', pu ? 'bg-brand-500' : 'bg-red-500')} /></div>
                <div className="flex-1" />
                <Badge tone={pu ? (pu.late ? 'warn' : 'ok') : 'bad'}>{pu ? (pu.late ? 'Late' : 'In') : 'No punch in'}</Badge>
              </div>
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-soft px-3 py-2 text-xs text-body">
                {pu ? <><Clock className="h-3.5 w-3.5 text-brand-700" /><b className="text-ink">{pu.time}</b><span>·</span><MapPin className="h-3.5 w-3.5 text-brand-700" /><span className="truncate">{pu.loc}</span></> : <span className="text-muted">Shift {p.shift.split(' ').slice(-3).join(' ')} · not punched yet</span>}
              </div>
              {!pu && <Button size="sm" kind="ghost" className="mt-3 w-full" onClick={() => toast.success(`Reminder sent to ${p.name} on WhatsApp`)}>Send reminder</Button>}
            </motion.div>
          ))}
        </div>
      </>
    );
  } else if (tab === 'Daily Attendance') {
    const c = (st: string) => Object.entries(day).filter(([n, v]) => list.some((p) => p.id === n) && v.status === st).length;
    content = (
      <>
        <div className="mb-4 flex flex-wrap gap-2">{['Present', 'Absent', 'Half day', 'Paid leave'].map((st) => <Badge key={st} tone={toneOf(st)} className="!px-3 !py-1.5 !text-xs">{st} {c(st)}</Badge>)}</div>
        <DataTable minWidth={900} rows={list.map((p) => ({ id: p.id, p, d: day[p.id] }))} cols={[
          { key: 'n', header: 'Staff', width: 240, render: (x: any) => <PersonCell name={x.p.name} sub={x.p.role} /> },
          { key: 'i', header: 'First in', render: (x: any) => fmt12(x.d.inT) }, { key: 'o', header: 'Last out', render: (x: any) => fmt12(x.d.outT) },
          { key: 'h', header: 'Hours worked', render: (x: any) => hours(x.d.inT, x.d.outT) }, { key: 's', header: 'Status', render: (x: any) => <Badge tone={toneOf(x.d.status)}>{x.d.status}</Badge> },
          { key: 'e', header: '', render: (x: any) => <Button size="sm" kind="secondary" icon={Pencil} onClick={() => openEdit(x.p.id)}>Edit</Button> },
        ]} />
      </>
    );
  } else if (tab === 'Attendance Dashboard') {
    content = (
      <>
        <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Stat i={0} label="Avg attendance" num={92.4} decimals={1} suffix="%" sub="+1.8% vs Oct" subTone="text-brand-700 font-medium" icon={TrendingUp} />
          <Stat i={1} label="Late marks" num={18} sub="Across 6 staff" icon={Clock} tone="warn" />
          <Stat i={2} label="Overtime" value="42 hrs" sub={`${inr(7560)} payable`} icon={Zap} tone="info" />
          <Stat i={3} label="Leaves taken" num={11} sub="3 unpaid" icon={CalendarDays} tone="vio" />
        </div>
        <DataTable minWidth={1200} rows={list.map((p, i) => ({ id: p.id, p, i }))} cols={[
          { key: 'n', header: 'Name', width: 220, render: (x: any) => <PersonCell name={x.p.name} sub={x.p.id} /> }, { key: 'ph', header: 'Phone', render: (x: any) => x.p.phone },
          ...['Present', 'Absent', 'Half day', 'Week off', 'Paid leave', 'Holiday', 'Late', 'OT hrs'].map((h, k) => ({ key: h, header: h, render: (x: any) => [20 - (x.i % 4), x.i % 3, x.i % 2, 8, x.i % 2, 1, (x.i * 3) % 5, ((x.i * 1.5) % 6).toFixed(1)][k] })),
          { key: 'pd', header: 'Payable days', render: (x: any) => <b>{x.p.days}</b> },
        ]} />
      </>
    );
  } else if (tab === 'Company Roster') {
    content = <Roster />;
  } else {
    content = <Regs />;
  }

  return (
    <div>
      <PageHeader title="Attendance" sub="Real-time punches, daily status, rosters and corrections" actions={<>
        <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[10px] border border-line bg-white px-4 text-[13px] font-semibold transition hover:border-brand-300"><Upload className="h-4 w-4" />Import<input type="file" accept=".csv,.xlsx" className="hidden" onChange={(e) => e.target.files?.[0] && toast.success(`${e.target.files[0].name} imported - 0 errors`)} /></label>
        <Button kind="secondary" icon={Download} onClick={() => downloadCSV('attendance-01-dec-2026', [['Staff', 'Status', 'In', 'Out', 'Hours'], ...staff.map((p) => [p.name, day[p.id].status, fmt12(day[p.id].inT), fmt12(day[p.id].outT), hours(day[p.id].inT, day[p.id].outT)])])}>Download report</Button>
        <Button icon={CheckCheck} disabled={!staff.length} onClick={() => { setTab('Daily Attendance'); openEdit(staff.find((p) => day[p.id].status === 'Absent')?.id || staff[0].id); }}>Mark attendance</Button>
      </>} />
      <AppPunches />
      <div className="mb-5 grid grid-cols-3 gap-4">
        {Object.entries(counts).map(([k, v], i) => <Stat key={k} i={i} label={k === 'In' ? 'Punched in' : k} num={v} icon={k === 'In' ? CheckI : k === 'Late' ? Clock : X} tone={k === 'In' ? 'ok' : k === 'Late' ? 'warn' : 'bad'} sub={k === 'In' ? `of ${list.length} staff` : undefined} />)}
      </div>
      <PillTabs id="att-tabs" tabs={TABS} value={tab} onChange={setTab} />
      {['Daily Attendance', 'Attendance Dashboard', 'Live Attendance'].includes(tab) && <div className="mt-4 flex flex-wrap gap-3"><SearchBox value={q} onChange={setQ} className="w-full sm:w-64" /><Select value="All branches" options={['All branches', 'Noida HQ', 'Bengaluru']} className="w-40" label="Branch" /><Select value={tab === 'Attendance Dashboard' ? 'Nov 2026' : '01 Dec 2026'} options={tab === 'Attendance Dashboard' ? ['Nov 2026', 'Oct 2026'] : ['01 Dec 2026', '30 Nov 2026']} className="w-40" label="Date" /></div>}
      <div className="mt-4">{content}</div>

      <Drawer open={!!edit} onClose={() => setEdit(null)} title="Edit attendance" sub={`${editName} · Tue, 1 Dec 2026`}>
        <div className="space-y-5">
          <div><div className="mb-2 text-xs font-bold uppercase text-muted">Status</div>
            <div className="flex flex-wrap gap-2">{STATUSES.map((st) => <button key={st} onClick={() => setForm({ ...form, status: st })} className={cn('rounded-full border px-3.5 py-1.5 text-xs font-bold transition', form.status === st ? 'border-brand-700 bg-brand-700 text-white' : 'border-line text-body hover:border-brand-300')}>{st}</button>)}</div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Punch in" error={ferr.inT}><Input type="time" value={form.inT} onChange={(e) => setForm({ ...form, inT: e.target.value })} /></Field>
            <Field label="Punch out" error={ferr.outT}><Input type="time" value={form.outT} onChange={(e) => setForm({ ...form, outT: e.target.value })} /></Field>
          </div>
          <Field label="Overtime (hours)" error={ferr.ot} hint="Paid at 1.5x hourly rate as per Overtime Pay Policy"><Input value={form.ot} onChange={(e) => setForm({ ...form, ot: e.target.value.replace(/[^\d.]/g, '').slice(0, 4) })} placeholder="0" /></Field>
          <Field label="Note"><textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value.slice(0, 200) })} rows={3} className="w-full rounded-[10px] border border-line p-3 text-[13px] outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100" placeholder="Reason for change" /></Field>
          <div className="flex gap-2.5"><Button kind="secondary" className="flex-1" onClick={() => setEdit(null)}>Cancel</Button><Button className="flex-1" onClick={save}>Save changes</Button></div>
        </div>
      </Drawer>
    </div>
  );
}

function to24(t: string) { const [hm, ap] = t.split(' '); let [h, m] = hm.split(':').map(Number); if (ap === 'PM' && h < 12) h += 12; if (ap === 'AM' && h === 12) h = 0; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; }
function fmt12(t: string) { if (!t) return '-'; let [h, m] = t.split(':').map(Number); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ap}`; }
function hours(a: string, b: string) { if (!a) return '-'; if (!b) return 'Ongoing'; const [h1, m1] = a.split(':').map(Number); const [h2, m2] = b.split(':').map(Number); const d = h2 * 60 + m2 - (h1 * 60 + m1); return d > 0 ? `${Math.floor(d / 60)}h ${String(d % 60).padStart(2, '0')}m` : '-'; }

function Roster() {
  const [sel, setSel] = useState<number[]>([8, 9, 10]);
  const [shift, setShift] = useState('General');
  const [assigned, setAssigned] = useState<Record<number, string>>(() => {
    const o: Record<number, string> = {};
    for (let d = 1; d <= 31; d++) { const wd = (d + 1) % 7; if (wd !== 0 && wd !== 6) o[d] = d === 4 || d === 14 ? 'Morning' : d === 9 ? 'Night' : 'General'; }
    o[25] = 'Holiday';
    return o;
  });
  const col: Record<string, string> = { General: 'bg-brand-100 text-brand-700', Morning: 'bg-blue-50 text-blue-700', Night: 'bg-teal-50 text-teal-700', Holiday: 'bg-amber-50 text-amber-700', 'Week off': 'bg-line2 text-muted' };
  const cells = Array.from({ length: 35 }, (_, i) => i - 1);
  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_300px]">
      <Card title="December 2026" right={<><Button kind="secondary" size="sm" icon={ChevronLeft} aria-label="Previous month" onClick={() => toast('Showing November roster (demo)')} /><Button kind="secondary" size="sm" icon={ChevronRight} aria-label="Next month" onClick={() => toast('January roster not published yet')} /></>}>
        <div className="grid grid-cols-7 overflow-hidden rounded-xl border border-line2 text-center">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d} className="bg-soft py-2 text-xs font-semibold text-muted">{d}</div>)}
          {cells.map((n) => {
            const inM = n >= 1 && n <= 31;
            const on = sel.includes(n);
            const a = inM ? assigned[n] || 'Week off' : '';
            return (
              <motion.button key={n} whileTap={{ scale: 0.95 }} disabled={!inM} onClick={() => setSel(on ? sel.filter((x) => x !== n) : [...sel, n])}
                className={cn('h-20 border-t border-l border-line2 p-2 text-left transition first:border-l-0', !inM && 'bg-soft', on && 'bg-brand-50 ring-2 ring-inset ring-brand-500', inM && !on && 'hover:bg-soft')}>
                {inM && <><div className="flex items-center gap-1.5"><Check on={on} /><span className="text-[13px] font-bold">{n}</span></div>
                  <span className={cn('mt-2 inline-block rounded-md px-1.5 py-0.5 text-[10px] font-bold', col[a])}>{a}</span></>}
              </motion.button>
            );
          })}
        </div>
      </Card>
      <Card title="Assign roster" sub={`${sel.length} date${sel.length === 1 ? '' : 's'} selected`}>
        <div className="space-y-4">
          <Field label="Shift"><Select value={shift} onChange={setShift} options={['General', 'Morning', 'Night', 'Week off', 'Holiday']} /></Field>
          <Field label="Apply to"><Select value="All staff (11)" options={['All staff (11)', 'Engineering (3)', 'Sales (2)', 'Operations (2)']} /></Field>
          <div className="flex items-center justify-between text-[13px] font-semibold">Notify staff on app <Toggle on onChange={() => toast('Notifications are always on for rosters')} /></div>
          <Button className="w-full" icon={CheckI} disabled={!sel.length} onClick={() => { const o = { ...assigned }; sel.forEach((d) => (o[d] = shift)); setAssigned(o); toast.success(`${shift} assigned to ${sel.length} dates`); setSel([]); }}>Assign to {sel.length} dates</Button>
          <Button kind="secondary" className="w-full" icon={Send} onClick={() => toast.success('December roster published to all staff')}>Publish roster</Button>
          <div className="space-y-1.5 border-t border-line2 pt-3">{Object.keys(col).map((k) => <div key={k} className="flex items-center gap-2 text-xs"><span className={cn('h-3 w-3 rounded', col[k].split(' ')[0])} />{k}</div>)}</div>
        </div>
      </Card>
    </div>
  );
}

function Regs() {
  const s = useApp();
  const [view, setView] = useState('Pending');
  const rows = REGULARIZATIONS.filter((r) => (view === 'Pending' ? s.regStatus[r.id] === 'Pending' : s.regStatus[r.id] !== 'Pending'));
  return (
    <>
      <div className="mb-4"><Chips items={['Pending', 'History']} value={view} onChange={setView} /></div>
      <DataTable minWidth={1000} rows={rows} empty="No pending regularization requests" cols={[
        { key: 'who', header: 'Staff', render: (r: any) => <PersonCell name={r.who} /> }, { key: 'date', header: 'Date' }, { key: 'req', header: 'Request' }, { key: 'change', header: 'Requested change' }, { key: 'reason', header: 'Reason' },
        { key: 'a', header: '', render: (r: any) => s.regStatus[r.id] === 'Pending' ? <div className="flex gap-2"><Button size="sm" kind="secondary" onClick={() => { s.setStatus('regStatus', r.id, 'Rejected'); toast('Rejected'); }}>Reject</Button><Button size="sm" onClick={() => { s.setStatus('regStatus', r.id, 'Approved'); toast.success('Approved - attendance updated'); }}>Approve</Button></div> : <Badge tone={toneOf(s.regStatus[r.id])}>{s.regStatus[r.id]}</Badge> },
      ]} />
    </>
  );
}

export default function AttendancePage() {
  return <Suspense><AttInner /></Suspense>;
}
