'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, UserCheck, Wallet, Inbox, ArrowRight, AlertTriangle, ShieldAlert, Award, Flag, Landmark, Smile, Heart, CheckCircle2, Clock } from 'lucide-react';
import { Card, Stat, Badge, Progress, Avatar, Button } from '@/components/ui';
import { Bars, Donut } from '@/components/charts';
import { useApp } from '@/lib/store';
import { useEngage } from '@/lib/engage';
import { usePendingCount } from '@/components/shell';
import { inr, payrollRow, PUNCHES } from '@/lib/data';
import { QuickActions, InlineApprovals, LivePunches, DashboardFeed } from '@/components/engage/hr-hub';
import { DeptTable } from '@/components/mgmt-overview';
import { useSession, ADMIN_ACCOUNTS } from '@/lib/session';

const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };

export default function HRHome() {
  const s = useApp(); const e = useEngage(); const pending = usePendingCount(); const me = ADMIN_ACCOUNTS[useSession((x) => x.email) || '']?.name || 'Anshul Malik';
  const [now, setNow] = useState(new Date());
  useEffect(() => { const i = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(i); }, []);
  const active = s.people.filter((p) => p.status !== 'Inactive');
  const payroll = active.filter((p) => p.ctc > 0).reduce((a, p) => a + payrollRow(p).net, 0);
  const present = Object.keys(PUNCHES).length; const late = Object.values(PUNCHES).filter((x) => x.late).length;
  const unverified = s.people.filter((p) => p.bankStatus !== 'Verified' && p.status !== 'Inactive').length;
  const recoPending = e.feed.filter((f) => f.status === 'Pending').length;
  const flagged = e.feed.filter((f) => f.flagged).length;
  const moods = e.moods.filter((m) => m.date === '04 Dec'); const moodAvg = moods.length ? moods.reduce((a, m) => a + m.mood, 0) / moods.length : 0;
  const tasks = [
    { show: pending > 0, icon: Inbox, tone: 'bg-amber-50 text-amber-700', t: `${pending} requests waiting`, d: 'Leave, claims, advances and regularisations', href: '/hr/requests', cta: 'Review' },
    { show: !s.payroll[active[0].id]?.paid, icon: Wallet, tone: 'bg-brand-50 text-brand-700', t: 'November payroll is due today', d: `${inr(payroll)} for ${active.filter((p) => p.ctc > 0).length} staff`, href: '/hr/payroll', cta: 'Run payroll' },
    { show: unverified > 0, icon: ShieldAlert, tone: 'bg-red-50 text-red-600', t: `${unverified} bank accounts not verified`, d: 'Salary cannot be sent until verified', href: '/hr/team?tab=Bank Details', cta: 'Verify' },
    { show: recoPending > 0, icon: Award, tone: 'bg-teal-50 text-teal-700', t: `${recoPending} recognition${recoPending > 1 ? 's need' : ' needs'} approval`, d: 'High-value awards wait for you', href: '/hr/recognition?tab=Approvals', cta: 'Approve' },
    { show: flagged > 0, icon: Flag, tone: 'bg-rose-50 text-rose-600', t: `${flagged} post${flagged > 1 ? 's' : ''} reported`, d: 'Review flagged content on the feed', href: '/hr/admin?open=flagged', cta: 'Review' },
    { show: true, icon: Landmark, tone: 'bg-sky-50 text-sky-700', t: 'TDS deposit due on 7 Dec', d: '₹18,930 for November', href: '/hr/compliance', cta: 'Pay' },
  ].filter((x) => x.show);
  return (
    <div className="space-y-6">
      <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-[24px] hero-dark p-5 text-white sm:rounded-[28px] sm:p-7">
        <div className="absolute inset-0 opacity-70" style={{ background: 'radial-gradient(50% 80% at 90% 0%, #0DA67855, transparent), radial-gradient(40% 60% at 0% 100%, #34B38533, transparent)' }} />
        <div className="relative flex flex-wrap items-end gap-6">
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-emerald-200/80">{now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })} · {now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>
            <h1 className="mt-1.5 text-[24px] font-extrabold tracking-tight sm:text-[30px]">{greet()}, Anshul Malik</h1>
            <p className="mt-1 text-sm text-emerald-100/75">You have {tasks.length} things to look at today. Everything else is running on autopilot.</p>
          </div>
          <div className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto">
            <Link href="/hr/payroll"><Button kind="secondary" className="w-full !border-white/20 !bg-white/10 !text-white hover:!bg-white/20">Run payroll</Button></Link>
            <Link href="/hr/recognition?give=1"><Button className="w-full !bg-gold !text-[#1B1507] !shadow-none">Recognize</Button></Link>
          </div>
        </div>
      </motion.section>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat i={0} label="Active staff" num={active.length} sub="+3 joining in December" icon={Users} />
        <Stat i={1} label="Present today" num={present} suffix={` / ${active.length}`} sub={`${late} late arrivals`} icon={UserCheck} tone="info" />
        <Stat i={2} label="Payroll this month" num={payroll} prefix="₹" sub="Pay date 01 Dec" icon={Wallet} tone="warn" />
        <Stat i={3} label="Mood today" num={moodAvg} decimals={1} suffix=" / 5" sub={`${moods.length} check-ins · eNPS 52`} icon={Smile} tone="vio" />
      </div>

      <QuickActions />

      <div className="grid gap-6 xl:grid-cols-2">
        <InlineApprovals />
        <LivePunches />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.25fr_1fr]">
        <Card title="Needs your attention" sub="Sorted by urgency">
          <div className="space-y-2">
            {tasks.map((x, i) => (
              <motion.div key={x.t} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                <Link href={x.href} className="group flex items-center gap-3 rounded-2xl p-3 transition hover:bg-soft">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${x.tone}`}><x.icon className="h-[18px] w-[18px]" /></span>
                  <div className="min-w-0 flex-1"><div className="truncate text-[13px] font-bold text-ink">{x.t}</div><div className="truncate text-xs text-muted">{x.d}</div></div>
                  <span className="hidden items-center gap-1 text-xs font-bold text-brand-700 sm:flex">{x.cta}<ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" /></span>
                </Link>
              </motion.div>
            ))}
            {!tasks.length && <div className="flex items-center gap-2 p-4 text-sm text-muted"><CheckCircle2 className="h-5 w-5 text-brand-600" />You are all caught up</div>}
          </div>
        </Card>
        <Card title="Today's attendance" sub={`${present} of ${active.length} punched in`} right={<Link href="/hr/attendance" className="text-xs font-bold text-brand-700">Live view</Link>} delay={0.05}>
          <Donut h={170} data={[{ name: 'On time', v: present - late, c: '#047857' }, { name: 'Late', v: late, c: '#C99A3E' }, { name: 'On leave', v: 1, c: '#64748B' }, { name: 'Not in', v: active.length - present - 1, c: '#E5E7EB' }]} center={String(present)} sub="present" />
          <div className="mt-2 grid grid-cols-2 gap-2 text-xs">{[['On time', present - late, 'bg-brand-700'], ['Late', late, 'bg-amber-500'], ['On leave', 1, 'bg-teal-500'], ['Not punched', active.length - present - 1, 'bg-gray-300']].map(([a, b, c]) => <div key={a as string} className="flex items-center gap-2 rounded-xl bg-soft px-3 py-2"><span className={`h-2 w-2 rounded-full ${c}`} />{a}<b className="ml-auto">{b}</b></div>)}</div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card title="Attendance this week" className="xl:col-span-2" delay={0.08}>
          <Bars h={210} data={[['Mon', 11], ['Tue', 10], ['Wed', 12], ['Thu', 11], ['Fri', 10], ['Sat', 4], ['Today', present]].map(([name, v]) => ({ name: name as string, v: v as number }))} />
        </Card>
        <Card title="Culture pulse" sub="This month" delay={0.1}>
          <div className="space-y-4">
            <div><div className="mb-1 flex justify-between text-xs"><span className="flex items-center gap-1.5"><Award className="h-3.5 w-3.5 text-brand-700" />Recognitions</span><b>{e.feed.filter((f) => f.kind === 'recognition').length + 21}</b></div><Progress value={72} /></div>
            <div><div className="mb-1 flex justify-between text-xs"><span className="flex items-center gap-1.5"><Heart className="h-3.5 w-3.5 text-rose-500" />Budget used</span><b>{Math.round((e.deptBudgets.reduce((a, d) => a + d.used, 0) / e.deptBudgets.reduce((a, d) => a + d.allocated, 0)) * 100)}%</b></div><Progress value={(e.deptBudgets.reduce((a, d) => a + d.used, 0) / e.deptBudgets.reduce((a, d) => a + d.allocated, 0)) * 100} tone="amber" /></div>
            <div><div className="mb-1 flex justify-between text-xs"><span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-sky-600" />Survey response</span><b>89%</b></div><Progress value={89} /></div>
            <div className="flex -space-x-2 pt-1">{e.feed.filter((f) => f.kind === 'recognition').flatMap((f) => f.to || []).slice(0, 6).map((n, i) => <Avatar key={n + i} name={n} size={30} className="ring-2 ring-white" />)}</div>
            <Link href="#feed" className="flex items-center gap-1 text-xs font-bold text-brand-700">Jump to recognition feed <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
        </Card>
      </div>
      {s.people.some((p) => p.verify === 'Failed') && <div className="flex items-center gap-3 rounded-2xl bg-amber-50 p-4 text-[13px] text-amber-800 ring-1 ring-amber-100"><AlertTriangle className="h-5 w-5" />Staff verification failed for {s.people.filter((p) => p.verify === 'Failed').map((p) => p.name).join(', ')}. <Link href="/hr/team?tab=Staff Verification" className="ml-auto font-bold underline">Fix now</Link></div>}
      <DeptTable />

      <DashboardFeed me={me} />
    </div>
  );
}
