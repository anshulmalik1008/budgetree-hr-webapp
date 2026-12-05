'use client';
/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Clock, MapPin, Hourglass, AlertTriangle, Activity, Wallet, Receipt, Gift, Crown, CalendarDays, Landmark, Eye } from 'lucide-react';
import { Card, Badge, Avatar, cn } from './ui';
import { useApp } from '@/lib/store';
import { useEngage } from '@/lib/engage';
import { LEAVE_REQUESTS, CLAIMS, REGULARIZATIONS, ADVANCE_REQUESTS, PUNCHES, HOLIDAYS, inr, payrollRow } from '@/lib/data';
import { todayKey, shiftWindow } from '@/lib/geo';
import { monthly, PLANS, Sub } from '@/lib/plans';

const toMin = (t: string) => { const m = t.match(/(\d{1,2}):(\d{2})\s*(am|pm)?/i); if (!m) return 0; let h = +m[1] % 12; if ((m[3] || '').toLowerCase() === 'pm') h += 12; if (!m[3]) h = +m[1]; return h * 60 + +m[2]; };

/** Who is in today, who is late, who is on leave - read only, no notifications for management. */
export function useToday() {
  const people = useApp((s) => s.people); const leave = useApp((s) => s.leaveStatus); const e = useEngage();
  return useMemo(() => {
    const day = todayKey(); const label = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    const active = people.filter((p) => p.status !== 'Inactive');
    const onLeave = new Set<string>(['Dev Sharma']);
    LEAVE_REQUESTS.forEach((l) => { if (leave[l.id] === 'Approved' && l.dates.includes(label)) onLeave.add(l.who); });
    e.empReqs.forEach((r) => { if (r.kind === 'leave' && r.status === 'Approved' && r.detail.includes(label)) onLeave.add(r.who); });
    const rows = active.map((p) => {
      const app = e.punches[p.id]?.[day]; const seed = PUNCHES[p.name];
      const t = app?.in?.t || seed?.time || ''; const { start } = shiftWindow(p.shift);
      const late = app?.in ? toMin(app.in.t) > start + 15 : !!seed?.late;
      const status = onLeave.has(p.name) ? 'leave' : t ? (late ? 'late' : 'in') : 'out';
      return { p, t, late, status, photo: app?.in?.photo, place: app?.in?.place || seed?.loc || '', out: app?.out?.t };
    });
    const c = (s: string) => rows.filter((r) => r.status === s).length;
    return { rows, total: active.length, inOn: c('in'), late: c('late'), leave: c('leave'), out: c('out') };
  }, [people, leave, e.punches, e.empReqs]);
}

export function TodayAttendance() {
  const t = useToday();
  const present = t.inOn + t.late; const pct = t.total ? Math.round((present / t.total) * 100) : 0;
  const latest = t.rows.filter((r) => r.t).sort((a, b) => toMin(b.t) - toMin(a.t)).slice(0, 5);
  const seg = [['On time', t.inOn, 'bg-brand-600'], ['Late', t.late, 'bg-amber-400'], ['On leave', t.leave, 'bg-slate-500'], ['Not in', t.out, 'bg-line']] as const;
  return (
    <Card title="Attendance today" sub="Selfie + GPS and device punches. You are not notified - check any time." right={<Link href="/hr/attendance" className="text-xs font-bold text-brand-700">Open attendance</Link>}>
      <div className="flex items-end gap-3"><div className="text-[34px] font-bold leading-none text-ink">{present}<span className="text-[18px] text-muted">/{t.total}</span></div><div className="pb-1 text-xs text-muted">present · {pct}%</div></div>
      <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-soft">{seg.map(([l, n, c]) => <motion.div key={l} initial={{ width: 0 }} animate={{ width: `${t.total ? (n / t.total) * 100 : 0}%` }} transition={{ duration: 0.7 }} className={c} />)}</div>
      <div className="mt-3 grid grid-cols-4 gap-2">{seg.map(([l, n, c]) => <div key={l} className="rounded-xl bg-soft p-2 text-center"><div className="text-[15px] font-bold text-ink">{n}</div><div className="flex items-center justify-center gap-1 text-[10.5px] text-muted"><span className={cn('h-1.5 w-1.5 rounded-full', c)} />{l}</div></div>)}</div>
      <div className="mt-4 space-y-1.5">{latest.map((r) => (
        <div key={r.p.id} className="flex items-center gap-2.5 rounded-xl px-1 py-1">
          {r.photo ? <img src={r.photo} alt="" className="h-8 w-8 rounded-lg object-cover" /> : <Avatar name={r.p.name} size={32} />}
          <div className="min-w-0 flex-1"><div className="truncate text-[13px] font-semibold text-ink">{r.p.name}</div><div className="flex items-center gap-1 truncate text-[11px] text-muted"><MapPin className="h-3 w-3 shrink-0" />{r.place || r.p.dept}</div></div>
          <span className={cn('flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold', r.late ? 'bg-amber-50 text-amber-700' : 'bg-brand-50 text-brand-700')}><Clock className="h-3 w-3" />{r.t}</span>
        </div>))}</div>
    </Card>
  );
}

export function HRPerformance() {
  const s = useApp(); const e = useEngage();
  const q = useMemo(() => {
    const pend = (o: Record<string, string>) => Object.values(o).filter((v) => v === 'Pending').length;
    const total = pend(s.leaveStatus) + pend(s.claimStatus) + pend(s.regStatus) + pend(s.advStatus) + e.empReqs.filter((r) => r.status === 'Pending').length;
    // same ageing as the HR monitor queue: a request older than 2 days breaches the target
    const ages = [...LEAVE_REQUESTS.filter((l) => s.leaveStatus[l.id] === 'Pending').map((_, i) => [3, 1, 2, 0][i % 4]), ...CLAIMS.filter((c) => s.claimStatus[c.id] === 'Pending').map((_, i) => [4, 2, 1, 3, 0, 5, 1, 2][i % 8]), ...REGULARIZATIONS.filter((r) => s.regStatus[r.id] === 'Pending').map((_, i) => [1, 2, 0, 3, 1][i % 5]), ...ADVANCE_REQUESTS.filter((a) => s.advStatus[a.id] === 'Pending').map((_, i) => [2, 1][i % 2])];
    const old = ages.filter((a) => a >= 2).length;
    const todayStr = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    const actions = e.audit.filter((a) => a.role !== 'Management' && a.at.startsWith(todayStr)).length;
    return { total, old, actions };
  }, [s.leaveStatus, s.claimStatus, s.regStatus, s.advStatus, e.empReqs, e.audit]);
  const rows: [any, string, string | number, string, string][] = [
    [Hourglass, 'Waiting with HR', q.total, 'Requests HR has not acted on', q.total > 25 ? 'warn' : 'ok'],
    [AlertTriangle, 'Older than 48 hours', q.old, 'Past the 2-day target', q.old ? 'bad' : 'ok'],
    [Clock, 'Average turnaround', '19 hrs', 'Last 30 days', 'ok'],
    [Activity, 'HR actions today', q.actions, 'Approvals, payroll, edits', 'info'],
  ];
  return (
    <Card title="How HR is doing" sub="Live from the HR workspace" right={<Link href="/mgmt/hr-monitor" className="flex items-center gap-1 text-xs font-bold text-brand-700"><Eye className="h-3.5 w-3.5" />HR monitor</Link>}>
      <div className="grid grid-cols-2 gap-2.5">{rows.map(([I, l, v, sub, tone]) => (
        <div key={l} className="rounded-2xl border border-line p-3">
          <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-muted"><I className={cn('h-3.5 w-3.5', tone === 'bad' ? 'text-red-500' : tone === 'warn' ? 'text-amber-600' : 'text-brand-600')} />{l}</div>
          <div className={cn('mt-1 text-[22px] font-bold', tone === 'bad' && Number(v) > 0 ? 'text-red-600' : 'text-ink')}>{v}</div>
          <div className="text-[11px] text-muted">{sub}</div>
        </div>))}</div>
      <Link href="/mgmt/hr-team" className="mt-3 flex items-center justify-between rounded-2xl bg-soft px-3 py-2.5 text-[13px] font-semibold text-ink">Manage the HR team (leave, payroll, reviews)<ArrowRight className="h-4 w-4 text-muted" /></Link>
    </Card>
  );
}

export function MoneyMonth() {
  const s = useApp(); const e = useEngage();
  const active = s.people.filter((p) => p.status !== 'Inactive');
  const net = active.filter((p) => p.ctc > 0).reduce((a, p) => a + payrollRow(p).net, 0);
  const reward = e.deptBudgets.reduce((a, d) => a + d.used, 0) * e.pointValue;
  const sub = e.sub as Sub; const subCost = monthly(sub).total;
  const nextHol = HOLIDAYS.map((h) => ({ h, d: new Date(`${h[0]} ${new Date().getFullYear()}`) })).find((x) => x.d >= new Date(new Date().toDateString()));
  const rows: [any, string, string, string][] = [
    [Wallet, 'Payroll to release', inr(net), `${active.length} employees · net pay`],
    [Gift, 'Rewards spent', inr(reward), 'Points redeemed this year'],
    [Crown, `Engage ${PLANS.find((p) => p.id === sub.plan)?.name}`, `${inr(subCost)} / mo`, `${sub.seats} seats · renews ${sub.renews}`],
  ];
  const up: [any, string, string][] = [
    [Landmark, 'TDS deposit', '07 Dec'], [Receipt, 'PF and ESI challan', '15 Dec'], [CalendarDays, nextHol ? nextHol.h[2] : 'Next holiday', nextHol ? nextHol.h[0] : '-'], [Wallet, 'December payroll', '31 Dec'],
  ];
  return (
    <Card title="Money this month" right={<Link href="/mgmt/cost" className="text-xs font-bold text-brand-700">Cost details</Link>}>
      <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr]"><div className="grid gap-2 sm:grid-cols-3 xl:grid-cols-1">{rows.map(([I, l, v, sub2]) => <div key={l} className="flex items-center gap-3 rounded-2xl border border-line p-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-soft text-brand-700"><I className="h-4 w-4" /></span><div className="min-w-0 flex-1"><div className="text-[13px] font-semibold text-ink">{l}</div><div className="truncate text-[11px] text-muted">{sub2}</div></div><b className="shrink-0 text-[14px] text-ink">{v}</b></div>)}</div>
      <div><div className="text-[12px] font-semibold text-muted">Coming up</div>
      <div className="mt-2 grid grid-cols-2 gap-2">{up.map(([I, l, d]) => <div key={l} className="flex items-center gap-2 rounded-xl bg-soft px-2.5 py-2"><I className="h-3.5 w-3.5 shrink-0 text-muted" /><span className="min-w-0 flex-1 truncate text-[12px] text-ink">{l}</span><b className="shrink-0 text-[11px] text-body">{d}</b></div>)}</div></div></div>
    </Card>
  );
}

export function DeptTable() {
  const s = useApp(); const t = useToday(); const e = useEngage();
  const rows = useMemo(() => {
    const m: Record<string, { n: number; cost: number; present: number; pts: number }> = {};
    s.people.filter((p) => p.status !== 'Inactive').forEach((p) => { const r = (m[p.dept] ||= { n: 0, cost: 0, present: 0, pts: 0 }); r.n++; r.cost += p.ctc; r.pts += e.points[p.name] || 0; });
    t.rows.forEach((r) => { if (r.status === 'in' || r.status === 'late') m[r.p.dept].present++; });
    return Object.entries(m).sort((a, b) => b[1].cost - a[1].cost);
  }, [s.people, t.rows, e.points]);
  return (
    <Card title="Departments at a glance" sub="Headcount, today's attendance, monthly cost and recognition">
      <div className="-mx-1 overflow-x-auto"><table className="w-full min-w-[560px] text-[13px]">
        <thead><tr className="text-left text-[11px] font-semibold uppercase tracking-wide text-muted"><th className="px-2 py-2">Department</th><th className="px-2 py-2 text-right">People</th><th className="px-2 py-2">Present today</th><th className="px-2 py-2 text-right">Monthly cost</th><th className="px-2 py-2 text-right">Points earned</th></tr></thead>
        <tbody className="divide-y divide-line">{rows.map(([d, r]) => { const pc = Math.round((r.present / r.n) * 100); return (
          <tr key={d} className="hover:bg-soft/60"><td className="px-2 py-2.5 font-semibold text-ink">{d}</td><td className="px-2 py-2.5 text-right">{r.n}</td>
            <td className="px-2 py-2.5"><div className="flex items-center gap-2"><div className="h-1.5 w-20 overflow-hidden rounded-full bg-soft"><div className={cn('h-full rounded-full', pc >= 70 ? 'bg-brand-600' : pc >= 40 ? 'bg-amber-400' : 'bg-red-400')} style={{ width: `${pc}%` }} /></div><span className="text-xs text-muted">{r.present}/{r.n}</span></div></td>
            <td className="px-2 py-2.5 text-right font-semibold">{inr(r.cost)}</td><td className="px-2 py-2.5 text-right text-gold">{r.pts.toLocaleString('en-IN')}</td></tr>); })}</tbody>
      </table></div>
    </Card>
  );
}

/** Headcount at the end of each of the last 6 months, from joining dates. */
export function headcountTrend(people: { doj: string; status: string }[]) {
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i + 1, 0);
    const n = people.filter((p) => { const [dd, mm, yy] = p.doj.split('/').map(Number); return new Date(yy, mm - 1, dd) <= d && p.status !== 'Inactive'; }).length;
    return { name: d.toLocaleDateString('en-IN', { month: 'short' }), v: n };
  });
}
export { Badge };
