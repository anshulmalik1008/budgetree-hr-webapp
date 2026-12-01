'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Users, Clock, CalendarDays, Wallet, Inbox, UserPlus, Zap, CheckCheck, Megaphone, Gift, Download, ArrowRight, Sparkles, TrendingUp, Cake } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Card, Stat, Button, Avatar, Badge } from '@/components/ui';
import { Bars, Donut } from '@/components/charts';
import { useApp, useUI } from '@/lib/store';
import { inr, payrollRow, LEAVE_REQUESTS, CLAIMS, REGULARIZATIONS, PUNCHES } from '@/lib/data';
import { usePendingCount } from '@/components/shell';

const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };
function Clock2() {
  const [t, setT] = useState(new Date());
  useEffect(() => { const i = setInterval(() => setT(new Date()), 1000); return () => clearInterval(i); }, []);
  return <span className="tabular-nums">{t.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>;
}

export default function Dashboard() {
  const s = useApp();
  const { openPayment } = useUI();
  const pending = usePendingCount();
  const net = s.people.slice(0, 12).reduce((a, p) => a + payrollRow(p).net, 0);
  const present = Object.keys(PUNCHES).length;
  const late = Object.values(PUNCHES).filter((p) => p.late).length;

  const approvals = [
    ...LEAVE_REQUESTS.filter((l) => s.leaveStatus[l.id] === 'Pending').map((l) => ({ id: l.id, kind: 'leaveStatus' as const, who: l.who, what: `${l.type} · ${l.dates}`, sub: `${l.days} day${l.days > 1 ? 's' : ''} · ${l.reason}`, tag: 'Leave', tone: 'info' as const })),
    ...CLAIMS.filter((c) => s.claimStatus[c.id] === 'Pending').slice(0, 2).map((c) => ({ id: c.id, kind: 'claimStatus' as const, who: c.who, what: `${c.cat} claim · ${inr(c.amount)}`, sub: c.desc, tag: 'Expense', tone: 'warn' as const })),
    ...REGULARIZATIONS.filter((r) => s.regStatus[r.id] === 'Pending').slice(0, 1).map((r) => ({ id: r.id, kind: 'regStatus' as const, who: r.who, what: `Regularization · ${r.date}`, sub: r.req, tag: 'Attendance', tone: 'vio' as const })),
  ].slice(0, 5);

  const sendGift = (n: string, occ: string) => openPayment({
    title: `Send a gift to ${n}`, subtitle: `${occ} - multi-brand gift card delivered on WhatsApp & email`, amount: 1000, purpose: `Gift card - ${n}`,
    lines: [{ label: 'Gift', value: 'Budgetree SuperGift card' }, { label: 'Usable at', value: '500+ brands' }, { label: 'Delivery', value: 'Instant' }],
    onSuccess: () => toast.success(`Gift card sent to ${n} 🎁`),
  });

  return (
    <div className="space-y-5">
      {/* Hero */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-3xl bg-brand p-6 text-white shadow-glow md:p-8">
        <motion.div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/10" animate={{ scale: [1, 1.08, 1] }} transition={{ repeat: Infinity, duration: 7 }} />
        <motion.div className="absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-white/[.06]" animate={{ y: [0, -14, 0] }} transition={{ repeat: Infinity, duration: 6 }} />
        <div className="grid-bg absolute inset-0 opacity-[.06]" />
        <div className="relative flex flex-wrap items-end gap-6">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-brand-100"><Sparkles className="h-4 w-4" />Tue, 1 Dec 2026 · <Clock2 /></div>
            <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">{greet()}, Anshul Malik 👋</h1>
            <p className="mt-2 max-w-xl text-sm text-brand-100">Payday is today. {inr(net)} is ready for 11 staff and {pending} requests are waiting for you.</p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link href="/payroll?tab=Run Payroll" className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-white px-4 text-[13px] font-bold text-brand-800 transition hover:-translate-y-0.5 hover:shadow-lg"><Zap className="h-4 w-4" />Run payroll</Link>
              <Link href="/requests" className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-white/15 px-4 text-[13px] font-bold backdrop-blur transition hover:bg-white/25"><Inbox className="h-4 w-4" />Review {pending} requests</Link>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[['Payroll ready', '11/12'], ['Wallet', inr(s.wallet).replace('₹', '₹ ')], ['Compliance', 'All clear']].map(([a, b], i) => (
              <motion.div key={a} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.08 }} className="rounded-2xl bg-white/12 px-4 py-3 backdrop-blur ring-1 ring-white/15">
                <div className="text-[11px] text-brand-100">{a}</div><div className="mt-1 text-sm font-bold">{b}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Stat i={0} label="Total employees" num={s.people.length} sub="+3 joining in December" subTone="text-brand-700 font-medium" icon={Users} />
        <Stat i={1} label="Present today" value={`${present} / 11`} sub={`${Math.round((present / 11) * 100)}% · ${late} late`} icon={Clock} tone="info" />
        <Stat i={2} label="On leave" num={1} sub="Dev Sharma" icon={CalendarDays} tone="vio" />
        <Stat i={3} label="Payroll due" num={net} prefix="₹" sub="Pay date 01 Dec" icon={Wallet} tone="warn" />
        <Stat i={4} label="Open requests" num={pending} sub="Leave, claims & more" icon={Inbox} tone="bad" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.7fr_1fr]">
        <Card title="Attendance this week" sub="Staff present each day" right={<Badge tone="ok"><TrendingUp className="h-3 w-3" />+4% vs last week</Badge>}>
          <Bars data={[{ name: 'Mon', v: 11 }, { name: 'Tue', v: 10 }, { name: 'Wed', v: 12 }, { name: 'Thu', v: 11 }, { name: 'Fri', v: 9 }, { name: 'Sat', v: 3 }, { name: 'Today', v: present }]} />
        </Card>
        <Card title="Today's status" sub="11 staff on roster" delay={0.05}>
          <div className="flex items-center gap-4">
            <div className="w-40"><Donut center="11" sub="staff" data={[{ name: 'On time', v: present - late, c: '#047857' }, { name: 'Late', v: late, c: '#D97706' }, { name: 'On leave', v: 1, c: '#7C3AED' }, { name: 'Not punched in', v: 3, c: '#DC2626' }]} /></div>
            <div className="flex-1 space-y-3">
              {[['On time', present - late, 'bg-brand-700'], ['Late', late, 'bg-amber-600'], ['On leave', 1, 'bg-violet-600'], ['Not punched in', 3, 'bg-red-600']].map(([a, b, c]) => (
                <div key={a as string} className="flex items-center gap-2 text-[13px]"><span className={`h-2.5 w-2.5 rounded-full ${c}`} /><span className="flex-1 text-body">{a}</span><b>{b}</b></div>
              ))}
              <Link href="/attendance" className="inline-flex items-center gap-1 pt-1 text-xs font-bold text-brand-700 hover:gap-2 transition-all">Live attendance <ArrowRight className="h-3 w-3" /></Link>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.7fr_1fr]">
        <Card title="Pending approvals" sub={`${pending} items need your action`} right={<Link href="/requests"><Button kind="secondary" size="sm">View all</Button></Link>}>
          {approvals.length === 0 ? (
            <div className="flex flex-col items-center py-10 text-center"><CheckCheck className="h-10 w-10 text-brand-600" /><div className="mt-2 font-bold">All caught up!</div><div className="text-xs text-muted">No approvals pending.</div></div>
          ) : (
            <div className="divide-y divide-line2">
              {approvals.map((a, i) => (
                <motion.div key={a.id} layout initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ delay: i * 0.04 }} className="flex flex-wrap items-center gap-3 py-3">
                  <Avatar name={a.who} size={36} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[13px] font-semibold">{a.who} · {a.what}<Badge tone={a.tone}>{a.tag}</Badge></div>
                    <div className="truncate text-xs text-muted">{a.sub}</div>
                  </div>
                  <Button kind="secondary" size="sm" onClick={() => { s.setStatus(a.kind, a.id, 'Rejected'); toast('Request rejected', { description: a.who }); }}>Reject</Button>
                  <Button size="sm" onClick={() => { s.setStatus(a.kind, a.id, 'Approved'); toast.success('Approved', { description: `${a.who} · ${a.what}` }); }}>Approve</Button>
                </motion.div>
              ))}
            </div>
          )}
        </Card>
        <Card title="Celebrations" sub="This week" delay={0.05}>
          <div className="space-y-1">
            {[['Pooja Nair', 'Birthday · Today'], ['Arjun Mehta', '3 year work anniversary · Thu'], ['Ishita Rao', 'Birthday · Sat']].map(([n, w]) => (
              <div key={n} className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-soft">
                <Avatar name={n} size={36} />
                <div className="flex-1"><div className="text-[13px] font-semibold">{n}</div><div className="text-xs text-muted">{w}</div></div>
                <motion.button whileHover={{ scale: 1.1, rotate: -8 }} whileTap={{ scale: 0.9 }} onClick={() => sendGift(n, w)} className="rounded-lg bg-brand-100 p-2 text-brand-700" aria-label={`Send gift to ${n}`}><Gift className="h-4 w-4" /></motion.button>
              </div>
            ))}
          </div>
          <Link href="/celebrations" className="mt-3 flex items-center gap-2 rounded-xl bg-soft p-3 text-xs font-semibold text-brand-800"><Cake className="h-4 w-4" />Send a gift card from 500+ brands in one click</Link>
        </Card>
      </div>

      <Card title="Quick actions">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[[UserPlus, 'Add staff', '/team?add=1'], [Zap, 'Run payroll', '/payroll?tab=Run Payroll'], [CheckCheck, 'Mark attendance', '/attendance?tab=Daily Attendance'], [Megaphone, 'Announcement', '/announcements'], [Gift, 'Send rewards', '/rewards'], [Download, 'Reports', '/reports']].map(([I, l, h], i) => {
            const Icon = I as any;
            return (
              <motion.div key={l as string} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.05 }} whileHover={{ y: -4 }}>
                <Link href={h as string} className="group flex flex-col items-center gap-2 rounded-2xl border border-line2 bg-soft p-4 transition hover:border-brand-300 hover:bg-white hover:shadow-pop">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-700 transition group-hover:bg-brand group-hover:text-white"><Icon className="h-5 w-5" /></span>
                  <span className="text-xs font-semibold text-body">{l as string}</span>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
