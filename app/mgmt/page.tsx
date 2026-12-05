'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Users, IndianRupee, Smile, TrendingDown, ShieldCheck, CheckSquare, ArrowRight, Award, Target } from 'lucide-react';
import { Card, Stat, Badge, Progress, Avatar } from '@/components/ui';
import { AreaTrend, Donut, Bars } from '@/components/charts';
import { useApp } from '@/lib/store';
import { useEngage } from '@/lib/engage';
import { inr, payrollRow, GOALS } from '@/lib/data';
import { TodayAttendance, HRPerformance, MoneyMonth, DeptTable, headcountTrend, useToday } from '@/components/mgmt-overview';

const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };
export default function MgmtHome() {
  const s = useApp(); const e = useEngage();
  const active = s.people.filter((p) => p.status !== 'Inactive');
  const cost = active.filter((p) => p.ctc > 0).reduce((a, p) => a + payrollRow(p).earned, 0);
  const pend = e.mgmtApprovals.filter((a) => a.status === 'Pending'); const today = useToday();
  const hc = headcountTrend(s.people); const joinedThisMonth = hc[5].v - hc[2].v;
  const by: Record<string, number> = {}; active.forEach((p) => (by[p.dept] = (by[p.dept] || 0) + (p.ctc || 0)));
  const colors = ['#047857', '#0DA678', '#0F766E', '#64748B', '#C99A3E', '#94A3B8', '#64748B'];
  return (
    <div className="space-y-6">
      <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-[24px] hero-dark p-5 text-white sm:rounded-[28px] sm:p-7">
        <div className="pointer-events-none absolute -right-10 -top-16 h-64 w-64 rounded-full bg-slate-400/20 blur-3xl" />
        <div className="relative flex flex-wrap items-end gap-6">
          <div className="min-w-[220px] flex-1"><div className="text-xs font-semibold text-slate-200/80">Company pulse · December 2026</div><h1 className="mt-1.5 text-[24px] font-extrabold tracking-tight sm:text-[30px]">{greet()}</h1><p className="mt-1 text-sm text-slate-100/75">{pend.length} decisions need you. Payroll, people and culture are on track.</p></div>
          <Link href="/mgmt/approvals" className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white sm:w-auto px-4 py-2.5 text-sm font-bold text-[#0F1412]">Review approvals<ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="relative mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">{[['Headcount', String(active.length), `+${joinedThisMonth} this quarter`], ['Monthly people cost', inr(cost), '+4.2% vs Oct'], ['eNPS', '52', '+6 this quarter'], ['Attrition (12 mo)', '8.3%', '-1.1 pts']].map(([a, b, c]) => <div key={a} className="min-w-0 rounded-2xl bg-white/10 p-3 ring-1 ring-white/10 sm:p-4"><div className="text-[11px] text-slate-100/70">{a}</div><div className="mt-1 text-xl font-extrabold">{b}</div><div className="text-[11px] text-emerald-300">{c}</div></div>)}</div>
      </motion.section>
      <div className="grid gap-6 lg:grid-cols-2">
        <TodayAttendance />
        <HRPerformance />
      </div>
      <MoneyMonth />
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card title="People cost trend" sub="Gross payroll, last 6 months"><AreaTrend data={['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => ({ name: m, v: Math.round(cost * [0.88, 0.9, 0.93, 0.96, 1, 1.02][i]) }))} fmt={(v) => inr(v)} /></Card>
        <Card title="Decisions waiting" right={<Badge tone="warn">{pend.length}</Badge>} delay={0.05}>
          {pend.map((a) => <Link key={a.id} href="/mgmt/approvals" className="flex items-center gap-3 rounded-2xl p-2.5 transition hover:bg-soft"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-50 text-slate-700"><CheckSquare className="h-4 w-4" /></span><div className="min-w-0 flex-1"><div className="truncate text-[13px] font-bold">{a.title}</div><div className="text-xs text-muted">{a.type} · by {a.by}</div></div>{a.amount && <b className="text-[13px]">{inr(a.amount)}</b>}</Link>)}
          {!pend.length && <div className="text-sm text-muted">All caught up</div>}
        </Card>
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <Card title="Cost by department"><Donut data={Object.entries(by).map(([name, v], i) => ({ name, v, c: colors[i % colors.length] }))} center={inr(Object.values(by).reduce((a, b) => a + b, 0))} sub="monthly CTC" /></Card>
        <Card title="Company goals" sub="Q4 OKRs" right={<Link href="/mgmt/goals" className="text-xs font-bold text-brand-700">All goals</Link>}>{GOALS.slice(0, 5).map((g) => <div key={g.goal} className="py-2"><div className="mb-1 flex justify-between text-xs"><span className="truncate font-semibold">{g.goal}</span><b>{g.p}%</b></div><Progress value={g.p} tone={g.st === 'Off track' ? 'red' : g.st === 'At risk' ? 'amber' : 'brand'} /></div>)}</Card>
        <Card title="Culture" sub="This month">
          <div className="grid grid-cols-2 gap-3">{[[Award, 'Recognitions', e.feed.filter((f) => f.kind === 'recognition').length + 21], [Smile, 'Avg mood', '3.8 / 5'], [Target, 'Survey response', '89%'], [ShieldCheck, 'Compliance', '86%']].map(([I, a, b]: any) => <div key={a} className="rounded-2xl bg-soft p-3"><I className="h-4 w-4 text-brand-700" /><div className="mt-2 text-lg font-extrabold">{b}</div><div className="text-[11px] text-muted">{a}</div></div>)}</div>
          <div className="mt-4 flex -space-x-2">{Object.entries(e.points).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([n]) => <Avatar key={n} name={n} size={30} className="ring-2 ring-white" />)}</div>
        </Card>
      </div>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat i={0} label="Open positions" num={6} sub="4 roles · 2 in Engineering" icon={Users} />
        <Stat i={1} label="Revenue per employee" value="₹38.4 L" sub="Annualised" icon={IndianRupee} tone="info" />
        <Stat i={2} label="Not in today" num={today.out} sub={`${today.leave} on leave · ${today.late} late`} icon={TrendingDown} tone="warn" />
        <Stat i={3} label="Reward budget used" num={Math.round((e.deptBudgets.reduce((a, d) => a + d.used, 0) / e.deptBudgets.reduce((a, d) => a + d.allocated, 0)) * 100)} suffix="%" sub="All departments" icon={Award} tone="vio" />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_1.6fr]">
        <Card title="Headcount by month" sub={`+${joinedThisMonth} in the last 3 months`}><Bars h={200} data={hc} /></Card>
        <DeptTable />
      </div>
    </div>
  );
}
