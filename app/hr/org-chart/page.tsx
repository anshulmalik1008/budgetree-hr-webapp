'use client';
import { useRouter } from 'next/navigation';
import { createContext, useContext, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ZoomIn, ZoomOut, Printer, ChevronDown, Search, Network, List, Maximize2, Minimize2, Users } from 'lucide-react';
import { PageHeader } from '@/components/shell';
import { Avatar, Button, Card, Badge, cn } from '@/components/ui';
import { useApp } from '@/lib/store';
import type { Person } from '@/lib/data';

const ROOT = 'CEO';
type Ctx = { kids: Record<string, string[]>; byName: Record<string, Person>; open: Set<string>; toggle: (n: string) => void; hit: Set<string>; size: (n: string) => number; go: (p: Person) => void };
const C = createContext<Ctx | null>(null);

function Node({ name, depth = 0 }: { name: string; depth?: number }) {
  const c = useContext(C)!;
  const kids = c.kids[name] || []; const p = c.byName[name]; const isOpen = c.open.has(name);
  const hit = c.hit.has(name);
  return (
    <div className="flex flex-col items-center">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -2 }}
        className={cn('relative w-52 rounded-2xl border bg-white p-3 shadow-card transition hover:shadow-pop', name === ROOT ? 'border-brand-500 ring-4 ring-brand-100' : hit ? 'border-gold ring-4 ring-gold/20' : 'border-line')}>
        <button disabled={!p} onClick={() => p && c.go(p)} className="flex w-full items-center gap-2.5 text-left">
          <Avatar name={name} size={38} />
          <div className="min-w-0"><div className="truncate text-[13px] font-bold">{name === ROOT ? 'CEO' : name}</div><div className="truncate text-[11px] text-muted">{name === ROOT ? 'Management' : `${p?.role || ''}${p ? ` · ${p.dept}` : ''}`}</div></div>
        </button>
        {kids.length > 0 && (
          <button onClick={() => c.toggle(name)} aria-label={`${isOpen ? 'Hide' : 'Show'} ${kids.length} direct reports of ${name}`} className="absolute -bottom-3 left-1/2 flex h-6 -translate-x-1/2 items-center gap-1 rounded-full border border-line bg-white px-2 text-[10px] font-bold text-brand-700 shadow-card">
            {kids.length}{c.size(name) > kids.length && <span className="font-semibold text-muted">/{c.size(name)}</span>}<ChevronDown className={cn('h-3 w-3 transition', isOpen && 'rotate-180')} />
          </button>
        )}
      </motion.div>
      {isOpen && kids.length > 0 && (
        <>
          <div className="h-8 w-0.5 bg-[#C9D6CE]" />
          <div className="relative flex gap-5">
            {kids.length > 1 && <div className="absolute left-[104px] right-[104px] top-0 h-0.5 bg-[#C9D6CE]" />}
            {kids.map((k) => <div key={k} className="flex flex-col items-center"><div className="h-6 w-0.5 bg-[#C9D6CE]" /><Node name={k} depth={depth + 1} /></div>)}
          </div>
        </>
      )}
    </div>
  );
}

export default function OrgChart() {
  const people = useApp((s) => s.people);
  const router = useRouter();
  const [zoom, setZoom] = useState(0.8); const [view, setView] = useState<'chart' | 'list'>('chart');
  const [q, setQ] = useState(''); const [dept, setDept] = useState('All');
  const active = people.filter((p) => p.status !== 'Inactive');
  const { kids, byName, parent } = useMemo(() => {
    const byName: Record<string, Person> = {}; active.forEach((p) => (byName[p.name] = p));
    const kids: Record<string, string[]> = {}; const parent: Record<string, string> = {};
    active.forEach((p) => { const m = byName[p.manager] && p.manager !== p.name ? p.manager : ROOT; (kids[m] ||= []).push(p.name); parent[p.name] = m; });
    Object.values(kids).forEach((l) => l.sort());
    return { kids, byName, parent };
  }, [active]); // eslint-disable-line react-hooks/exhaustive-deps
  const size = useMemo(() => { const memo: Record<string, number> = {}; const f = (n: string): number => (memo[n] ??= (kids[n] || []).reduce((a, k) => a + 1 + f(k), 0)); return f; }, [kids]);
  const [open, setOpen] = useState<Set<string>>(() => new Set([ROOT]));
  const hit = useMemo(() => new Set(q.trim().length > 1 ? active.filter((p) => (p.name + p.role).toLowerCase().includes(q.toLowerCase())).map((p) => p.name) : []), [q, active]);
  const search = (v: string) => {
    setQ(v);
    const hits = v.trim().length > 1 ? active.filter((p) => (p.name + p.role).toLowerCase().includes(v.toLowerCase())) : [];
    if (hits.length) { const n = new Set(open); hits.forEach((p) => { let x = parent[p.name]; while (x) { n.add(x); x = parent[x]; } }); setOpen(n); }
  };
  const toggle = (n: string) => { const s = new Set(open); s.has(n) ? s.delete(n) : s.add(n); setOpen(s); };
  const expandAll = () => setOpen(new Set([ROOT, ...Object.keys(kids)]));
  const go = (p: Person) => router.push(window.location.pathname.startsWith('/mgmt') ? '/hr/team/profile?id=' + p.id : '/hr/team/profile?id=' + p.id);
  const depts = ['All', ...Array.from(new Set(active.map((p) => p.dept))).sort()];
  const listed = active.filter((p) => (dept === 'All' || p.dept === dept) && (!q.trim() || (p.name + p.role).toLowerCase().includes(q.toLowerCase())));
  const groups = Array.from(new Set(listed.map((p) => p.dept))).sort();
  const allOpen = open.size >= Object.keys(kids).length;
  return (
    <div>
      <PageHeader title="Org chart" sub={`${active.length} people · ${depts.length - 1} departments · click a person to open their profile`} actions={<>
        <div className="flex rounded-xl border border-line bg-white p-1">{([['chart', Network, 'Chart'], ['list', List, 'By team']] as const).map(([k, I, l]) => <button key={k} onClick={() => setView(k)} className={cn('flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold', view === k ? 'bg-brand-50 text-brand-700' : 'text-muted')}><I className="h-3.5 w-3.5" />{l}</button>)}</div>
        <Button kind="secondary" icon={Printer} onClick={() => window.print()}>Print</Button>
      </>} />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-72"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /><input value={q} onChange={(ev) => search(ev.target.value)} placeholder="Find a person or role" className="h-10 w-full rounded-xl border border-line bg-white pl-9 pr-3 text-[13px] outline-none focus:border-brand-500" /></div>
        {view === 'chart' ? <div className="ml-auto flex gap-2">
          <Button kind="secondary" size="sm" icon={allOpen ? Minimize2 : Maximize2} onClick={() => (allOpen ? setOpen(new Set([ROOT])) : expandAll())}>{allOpen ? 'Collapse all' : 'Expand all'}</Button>
          <Button kind="secondary" size="sm" icon={ZoomOut} aria-label="Zoom out" onClick={() => setZoom(Math.max(0.4, +(zoom - 0.1).toFixed(1)))} /><Button kind="secondary" size="sm" icon={ZoomIn} aria-label="Zoom in" onClick={() => setZoom(Math.min(1.3, +(zoom + 0.1).toFixed(1)))} />
        </div> : <div className="no-scrollbar flex max-w-full gap-1.5 overflow-x-auto">{depts.map((d) => <button key={d} onClick={() => setDept(d)} className={cn('shrink-0 rounded-xl border px-3 py-1.5 text-xs font-semibold', dept === d ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-line bg-white text-body')}>{d}</button>)}</div>}
        {q.trim().length > 1 && <Badge tone={hit.size ? 'ok' : 'neu'}>{hit.size} found</Badge>}
      </div>
      {view === 'chart' ? (
        <Card className="!p-0">
          <div ref={(el) => { if (el && !el.dataset.c) { el.dataset.c = '1'; requestAnimationFrame(() => { el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2; }); } }} className="grid-bg max-h-[75vh] min-h-[480px] overflow-auto rounded-[inherit] p-8" style={{ backgroundSize: '24px 24px' }}>
            <C.Provider value={{ kids, byName, open, toggle, hit, size, go }}>
              <div style={{ zoom }} className="mx-auto w-max"><Node name={ROOT} /></div>
            </C.Provider>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">{groups.map((g) => { const ppl = listed.filter((p) => p.dept === g); return (
          <Card key={g} title={g} right={<Badge tone="neu"><Users className="mr-1 inline h-3 w-3" />{ppl.length}</Badge>}>
            <div className="space-y-1">{ppl.map((p) => <button key={p.id} onClick={() => go(p)} className="flex w-full items-center gap-2.5 rounded-xl p-2 text-left transition hover:bg-soft"><Avatar name={p.name} size={32} /><div className="min-w-0 flex-1"><div className="truncate text-[13px] font-semibold text-ink">{p.name}</div><div className="truncate text-[11px] text-muted">{p.role} · reports to {byName[p.manager] ? p.manager : 'CEO'}</div></div>{(kids[p.name] || []).length > 0 && <span className="text-[11px] font-semibold text-brand-700">{(kids[p.name] || []).length} reports</span>}</button>)}</div>
          </Card>); })}
          {!groups.length && <div className="rounded-2xl border border-dashed border-line p-8 text-center text-sm text-muted">No one matches</div>}
        </div>
      )}
    </div>
  );
}
