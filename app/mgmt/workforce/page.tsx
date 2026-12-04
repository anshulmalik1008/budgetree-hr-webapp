'use client';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Users, UserPlus, Clock, MapPin, Download } from 'lucide-react';
import { PageHeader } from '@/components/shell';
import { Card, Stat, Badge, toneOf, Person as PersonCell, SearchBox, Chips, Button } from '@/components/ui';
import { DataTable } from '@/components/table';
import { Bars, Donut } from '@/components/charts';
import { useApp } from '@/lib/store';
import { downloadCSV } from '@/lib/download';

function W() {
  const s = useApp(); const qs = useSearchParams();
  const [q, setQ] = useState(qs.get('q') || ''); const [dept, setDept] = useState('All');
  const depts = Array.from(new Set(s.people.map((p) => p.dept)));
  const rows = s.people.filter((p) => (dept === 'All' || p.dept === dept) && (p.name + p.role).toLowerCase().includes(q.toLowerCase()));
  const tenure = (d: string) => { const [dd, mm, yy] = d.split('/').map(Number); return (2026 - yy) * 12 + (12 - mm) + (dd > 4 ? 0 : 1); };
  const bands = [['< 6 mo', 0, 6], ['6-12 mo', 6, 12], ['1-2 yr', 12, 24], ['2+ yr', 24, 999]].map(([n, a, b]) => ({ name: n as string, v: s.people.filter((p) => tenure(p.doj) >= (a as number) && tenure(p.doj) < (b as number)).length }));
  const types = Array.from(new Set(s.people.map((p) => p.type))).map((t, i) => ({ name: t, v: s.people.filter((p) => p.type === t).length, c: ['#047857', '#0F766E', '#C99A3E', '#64748B'][i % 4] }));
  return (
    <div>
      <PageHeader title="Workforce" sub="Headcount, tenure and team structure" actions={<Button kind="secondary" icon={Download} onClick={() => downloadCSV('workforce', [['ID', 'Name', 'Role', 'Department', 'Type', 'Joined', 'Branch', 'Status'], ...rows.map((p) => [p.id, p.name, p.role, p.dept, p.type, p.doj, p.branch, p.status])])}>Export</Button>} />
      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat i={0} label="Active" num={s.people.filter((p) => p.status !== 'Inactive').length} sub={`${s.people.filter((p) => p.status === 'Inactive').length} inactive`} icon={Users} />
        <Stat i={1} label="On probation" num={s.people.filter((p) => p.status === 'Probation' || p.type === 'Probation').length} sub="Confirm in time" icon={UserPlus} tone="warn" />
        <Stat i={2} label="Avg tenure" num={Math.round(s.people.reduce((a, p) => a + tenure(p.doj), 0) / s.people.length)} suffix=" months" sub="Company wide" icon={Clock} tone="info" />
        <Stat i={3} label="Locations" num={new Set(s.people.map((p) => p.branch)).size} sub="Noida HQ, Bengaluru" icon={MapPin} tone="vio" />
      </div>
      <div className="mb-6 grid gap-6 xl:grid-cols-3">
        <Card title="By department"><Bars h={200} data={depts.map((d) => ({ name: d.slice(0, 6), v: s.people.filter((p) => p.dept === d && p.status !== 'Inactive').length }))} /></Card>
        <Card title="Tenure bands"><Bars h={200} data={bands} /></Card>
        <Card title="Employment type"><Donut h={170} data={types} center={String(s.people.length)} sub="people" /></Card>
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-3"><SearchBox value={q} onChange={setQ} className="w-72" /><Chips items={['All', ...depts]} value={dept} onChange={setDept} /></div>
      <DataTable rows={rows} cols={[{ key: 'name', header: 'Employee', render: (p: any) => <PersonCell name={p.name} sub={p.role} /> }, { key: 'dept', header: 'Department' }, { key: 'type', header: 'Type' }, { key: 'doj', header: 'Joined' }, { key: 'manager', header: 'Manager' }, { key: 'branch', header: 'Location' }, { key: 'status', header: 'Status', render: (p: any) => <Badge tone={toneOf(p.status)}>{p.status}</Badge> }]} />
    </div>
  );
}
export default function Page() { return <Suspense><W /></Suspense>; }
