'use client';
/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Inbox, Wallet, UserPlus, CalendarCheck, CalendarDays, Award, Gift, Megaphone, MapPinned, Plug, BarChart3, LifeBuoy, Receipt, FileSignature, ClipboardList, Rocket, Check, X, Smartphone, MapPin, Clock, ArrowRight, Trophy, Cake } from 'lucide-react';
import { toast } from 'sonner';
import { Card, Badge, Avatar, Button, cn } from '@/components/ui';
import { useApp, useUI } from '@/lib/store';
import { useEngage } from '@/lib/engage';
import { LEAVE_REQUESTS, CLAIMS, REGULARIZATIONS, ADVANCE_REQUESTS, inr } from '@/lib/data';
import { isHRStaff } from '@/lib/hrteam';
import { todayKey, fmtDist } from '@/lib/geo';
import { Composer, InfiniteFeed, RecognizeModal } from './feed';

const ACTIONS = [
  { t: 'Approvals', h: '/hr/requests', i: Inbox, c: 'text-amber-700 bg-amber-50' },
  { t: 'Run payroll', h: '/hr/payroll', i: Wallet, c: 'text-brand-700 bg-brand-50' },
  { t: 'Add employee', h: '/hr/team?add=1', i: UserPlus, c: 'text-sky-700 bg-sky-50' },
  { t: 'Attendance', h: '/hr/attendance', i: CalendarCheck, c: 'text-brand-700 bg-brand-50' },
  { t: 'Geofence', h: '/hr/geofence', i: MapPinned, c: 'text-rose-700 bg-rose-50' },
  { t: 'Leave', h: '/hr/leave', i: CalendarDays, c: 'text-slate-700 bg-slate-100' },
  { t: 'Recognize', h: '/hr/recognition?give=1', i: Award, c: 'text-gold bg-gold-soft' },
  { t: 'Send gift', h: '/hr/gifts', i: Gift, c: 'text-rose-700 bg-rose-50' },
  { t: 'Announce', h: '/hr/announcements', i: Megaphone, c: 'text-sky-700 bg-sky-50' },
  { t: 'Claims', h: '/hr/expenses', i: Receipt, c: 'text-amber-700 bg-amber-50' },
  { t: 'Letters', h: '/hr/letters', i: FileSignature, c: 'text-slate-700 bg-slate-100' },
  { t: 'Onboarding', h: '/hr/onboarding', i: Rocket, c: 'text-brand-700 bg-brand-50' },
  { t: 'Surveys', h: '/hr/surveys', i: ClipboardList, c: 'text-sky-700 bg-sky-50' },
  { t: 'Helpdesk', h: '/hr/helpdesk', i: LifeBuoy, c: 'text-rose-700 bg-rose-50' },
  { t: 'Reports', h: '/hr/reports', i: BarChart3, c: 'text-slate-700 bg-slate-100' },
  { t: 'Integrations', h: '/hr/integrations', i: Plug, c: 'text-brand-700 bg-brand-50' },
];

export function QuickActions() {
  const feat = useEngage((e) => e.featHR);
  const list = ACTIONS.filter((a) => feat[a.h.split('?')[0]] !== false);
  return (
    <Card title="Quick actions" sub="Everything you do daily, one tap away">
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
        {list.map((a, i) => (
          <motion.div key={a.t} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}>
            <Link href={a.h} className="group flex flex-col items-center gap-1.5 rounded-2xl p-2 text-center transition hover:bg-soft">
              <span className={cn('flex h-11 w-11 items-center justify-center rounded-2xl transition group-hover:scale-105', a.c)}><a.i className="h-5 w-5" /></span>
              <span className="text-[11.5px] font-semibold leading-tight text-ink">{a.t}</span>
            </Link>
          </motion.div>
        ))}
      </div>
    </Card>
  );
}

type Row = { id: string; src: 'seed' | 'app'; skey?: 'leaveStatus' | 'claimStatus' | 'regStatus' | 'advStatus'; kind: string; who: string; title: string; detail: string; amount?: number };

export function InlineApprovals() {
  const s = useApp(); const e = useEngage(); const { openPayment } = useUI();
  const rows: Row[] = useMemo(() => {
    const ok = (w: string) => !isHRStaff(w, s.people);
    return [
      ...e.empReqs.filter((r) => r.status === 'Pending' && r.kind !== 'ticket' && ok(r.who)).map((r) => ({ id: r.id, src: 'app' as const, kind: r.kind[0].toUpperCase() + r.kind.slice(1), who: r.who, title: r.title, detail: r.detail, amount: r.amount })),
      ...LEAVE_REQUESTS.filter((l) => s.leaveStatus[l.id] === 'Pending' && ok(l.who)).map((l) => ({ id: l.id, src: 'seed' as const, skey: 'leaveStatus' as const, kind: 'Leave', who: l.who, title: `${l.type} leave`, detail: l.dates })),
      ...CLAIMS.filter((c) => s.claimStatus[c.id] === 'Pending' && ok(c.who)).map((c) => ({ id: c.id, src: 'seed' as const, skey: 'claimStatus' as const, kind: 'Claim', who: c.who, title: `${c.cat} claim`, detail: c.desc, amount: c.amount })),
      ...REGULARIZATIONS.filter((r) => s.regStatus[r.id] === 'Pending' && ok(r.who)).map((r) => ({ id: r.id, src: 'seed' as const, skey: 'regStatus' as const, kind: 'Regularise', who: r.who, title: 'Attendance fix', detail: r.date })),
      ...ADVANCE_REQUESTS.filter((a) => s.advStatus[a.id] === 'Pending' && ok(a.who)).map((a) => ({ id: a.id, src: 'seed' as const, skey: 'advStatus' as const, kind: 'Advance', who: a.who, title: 'Salary advance', detail: inr(a.amount), amount: a.amount })),
    ];
  }, [s.leaveStatus, s.claimStatus, s.regStatus, s.advStatus, e.empReqs, s.people]);
  const decide = (r: Row, yes: boolean) => {
    const go = () => {
      if (r.src === 'seed') s.setStatus(r.skey!, r.id, yes ? 'Approved' : 'Rejected');
      else {
        const p = s.people.find((x) => x.name === r.who);
        if (yes && r.kind === 'Claim' && p && r.amount) s.setPay(p.id, { reimb: (s.payroll[p.id]?.reimb || 0) + r.amount });
        e.setReq(r.id, yes ? 'Approved' : 'Rejected');
      }
      toast[yes ? 'success' : 'message'](`${r.title} ${yes ? 'approved' : 'rejected'}`, { description: `${r.who} is notified` });
    };
    if (yes && r.kind === 'Advance' && r.amount) return openPayment({ title: `Disburse advance - ${r.who}`, subtitle: r.detail, amount: r.amount, purpose: `Salary advance - ${r.who}`, source: 'wallet', otp: r.amount >= 10000, lines: [{ label: 'Recovery', value: 'Next payroll' }], onSuccess: go });
    go();
  };
  return (
    <Card title="Approve right here" sub={`${rows.length} waiting · no need to open another page`} right={<Link href="/hr/requests" className="text-xs font-bold text-brand-700">All requests</Link>}>
      {!rows.length ? <div className="flex items-center gap-2 rounded-2xl bg-soft p-4 text-sm text-muted"><Check className="h-5 w-5 text-brand-600" />Nothing waiting. Nice work.</div> : (
        <div className="space-y-2"><AnimatePresence mode="popLayout">{rows.slice(0, 6).map((r) => (
          <motion.div layout key={r.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40 }} className="flex items-center gap-3 rounded-2xl border border-line p-2.5">
            <Avatar name={r.who} size={34} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[13px] font-semibold text-ink"><span className="truncate">{r.who}</span>{r.src === 'app' && <Smartphone className="h-3.5 w-3.5 shrink-0 text-brand-600" aria-label="From the app" />}</div>
              <div className="truncate text-xs text-muted">{r.title} · {r.detail}{r.amount && r.kind === 'Claim' ? ` · ${inr(r.amount)}` : ''}</div>
            </div>
            <button aria-label={`Reject ${r.title} for ${r.who}`} onClick={() => decide(r, false)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line text-muted hover:border-red-200 hover:bg-red-50 hover:text-red-600"><X className="h-4 w-4" /></button>
            <button aria-label={`Approve ${r.title} for ${r.who}`} onClick={() => decide(r, true)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-700 text-white hover:bg-brand-800"><Check className="h-4 w-4" /></button>
          </motion.div>))}</AnimatePresence>
          {rows.length > 6 && <Link href="/hr/requests" className="flex items-center justify-center gap-1 pt-1 text-xs font-bold text-brand-700">{rows.length - 6} more <ArrowRight className="h-3.5 w-3.5" /></Link>}
        </div>)}
    </Card>
  );
}

export function LivePunches() {
  const e = useEngage(); const people = useApp((s) => s.people); const day = todayKey();
  const rows = Object.entries(e.punches).map(([id, d]) => ({ p: people.find((x) => x.id === id), d: d[day] })).filter((r) => r.p && r.d?.in).sort((a, b) => (b.d!.out?.t || b.d!.in!.t).localeCompare(a.d!.out?.t || a.d!.in!.t));
  const sites = e.geoSites || [];
  return (
    <Card title="Live from the app" sub="Selfie + GPS punches today" right={<Link href="/hr/geofence" className="text-xs font-bold text-brand-700">Geofence</Link>}>
      <div className="mb-3 flex flex-wrap gap-1.5">{sites.filter((g) => g.active).slice(0, 3).map((g) => <span key={g.id} className="flex items-center gap-1 rounded-full bg-soft px-2.5 py-1 text-[11px] font-semibold text-body"><MapPin className="h-3 w-3 text-brand-600" />{g.name} · {fmtDist(g.radius)}</span>)}{e.geo.anywhere && <Badge tone="warn">Testing mode on</Badge>}</div>
      {!rows.length ? <div className="rounded-2xl bg-soft p-4 text-center text-sm text-muted">No app punches yet today. They appear here live.</div> : (
        <div className="space-y-2">{rows.slice(0, 5).map(({ p, d }) => (
          <div key={p!.id} className="flex items-center gap-3 rounded-2xl border border-line p-2.5">
            <img src={d!.in!.photo} alt={`${p!.name} selfie`} className="h-10 w-10 rounded-xl object-cover" />
            <div className="min-w-0 flex-1"><div className="truncate text-[13px] font-semibold text-ink">{p!.name}</div><div className="flex items-center gap-1 truncate text-xs text-muted"><Clock className="h-3 w-3" />In {d!.in!.t}{d!.out ? ` · Out ${d!.out.t}` : ''} · {d!.in!.dist} m</div></div>
            <Badge tone={d!.out ? 'neu' : 'ok'}>{d!.out ? 'Left' : 'In office'}</Badge>
          </div>))}</div>)}
      <Link href="/hr/attendance" className="mt-3 flex items-center gap-1 text-xs font-bold text-brand-700">Full attendance <ArrowRight className="h-3.5 w-3.5" /></Link>
    </Card>
  );
}

export function DashboardFeed({ me, compact }: { me: string; compact?: boolean }) {
  const e = useEngage(); const people = useApp((s) => s.people);
  const [give, setGive] = useState(false); const [f, setF] = useState('All');
  const top = useMemo(() => { const m: Record<string, number> = {}; e.feed.filter((x) => x.kind === 'recognition' && x.status !== 'Rejected').forEach((x) => (x.to || []).forEach((n) => (m[n] = (m[n] || 0) + (x.points || 0)))); return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 5); }, [e.feed]);
  const month = new Date().getMonth() + 1;
  const bdays = people.filter((p) => p.status !== 'Inactive' && Number(p.dob.split('/')[1]) === month).slice(0, 5);
  const anniv = people.filter((p) => p.status !== 'Inactive' && Number(p.doj.split('/')[1]) === month && Number(p.doj.split('/')[2]) < new Date().getFullYear()).slice(0, 4);
  const stats = useMemo(() => {
    const rec = e.feed.filter((x) => x.kind === 'recognition' && x.status === 'Live' && !x.id.startsWith('FA-'));
    const ppl = new Set(rec.flatMap((x) => x.to || [])); const givers = new Set(rec.map((x) => x.by));
    const vals: Record<string, number> = {}; e.feed.filter((x) => x.kind === 'recognition' && x.value).forEach((x) => (vals[x.value!] = (vals[x.value!] || 0) + 1));
    const active = people.filter((p) => p.status !== 'Inactive').length || 1;
    return { count: rec.length, points: rec.reduce((a, x) => a + (x.points || 0) * (x.to?.length || 1), 0), people: ppl.size, part: Math.min(100, Math.round(((ppl.size + givers.size) / active) * 100)), values: Object.entries(vals).sort((a, b) => b[1] - a[1]).slice(0, 5) };
  }, [e.feed, people]);
  return (
    <section id="feed" className="scroll-mt-20">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        {compact ? <div /> : <div><h2 className="text-[18px] font-bold text-ink">Recognition feed</h2><p className="text-xs text-muted">Keep scrolling, older posts load on their own</p></div>}
        <div className="no-scrollbar flex max-w-full gap-1 overflow-x-auto rounded-xl bg-soft p-1">{['All', 'Recognitions', 'Posts', 'Polls', 'Celebrations'].map((t) => <button key={t} onClick={() => setF(t)} className={cn('rounded-lg px-3 py-1.5 text-xs font-semibold transition', f === t ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink')}>{t}</button>)}</div>
      </div>
      <div className="grid gap-6 min-[1760px]:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-4"><Composer me={me} onRecognize={() => setGive(true)} /><InfiniteFeed me={me} admin filter={f} /></div>
        <aside className="hidden space-y-4 min-[1760px]:block"><div className="sticky top-[104px] space-y-4">
          <div className="overflow-hidden rounded-3xl hero-dark p-5 text-white"><div className="text-[11px] font-semibold uppercase tracking-wider text-white/55">This month</div><div className="mt-2 grid grid-cols-2 gap-3">{[[stats.count, 'Recognitions'], [stats.points.toLocaleString('en-IN'), 'Points given'], [stats.people, 'People recognised'], [`${stats.part}%`, 'Participation']].map(([v, l]) => <div key={l as string}><div className="text-[22px] font-bold text-gold">{v}</div><div className="text-[11px] text-white/60">{l}</div></div>)}</div><button onClick={() => setGive(true)} className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gold text-[13px] font-semibold text-[#1B1507]"><Award className="h-4 w-4" />Recognize someone</button></div>
          <Card title="Most appreciated" sub="Points received"><div className="space-y-2">{top.map(([n, pts], i) => <div key={n} className="flex items-center gap-2.5"><span className={cn('w-5 text-center text-xs font-bold', i === 0 ? 'text-gold' : 'text-muted')}>{i === 0 ? <Trophy className="mx-auto h-4 w-4" /> : i + 1}</span><Avatar name={n} size={28} /><span className="min-w-0 flex-1 truncate text-[13px] font-semibold">{n}</span><span className="text-xs font-bold text-gold">{pts.toLocaleString('en-IN')}</span></div>)}</div><Link href="/hr/leaderboard" className="mt-3 flex items-center gap-1 text-xs font-bold text-brand-700">Leaderboard <ArrowRight className="h-3.5 w-3.5" /></Link></Card>
          <Card title="Top values" sub="What people are recognised for"><div className="space-y-2.5">{stats.values.map(([v, n]) => <div key={v}><div className="mb-1 flex justify-between text-xs"><span className="font-semibold text-ink">{v}</span><span className="text-muted">{n}</span></div><div className="h-1.5 overflow-hidden rounded-full bg-soft"><div className="h-full rounded-full bg-brand-600" style={{ width: `${Math.round((n / (stats.values[0]?.[1] || 1)) * 100)}%` }} /></div></div>)}</div></Card>
          {!!anniv.length && <Card title="Work anniversaries"><div className="space-y-2">{anniv.map((p) => <div key={p.id} className="flex items-center gap-2.5"><Avatar name={p.name} size={28} /><span className="min-w-0 flex-1 truncate text-[13px] font-semibold">{p.name}</span><span className="text-xs text-muted">{new Date().getFullYear() - Number(p.doj.split('/')[2])} yr</span></div>)}</div></Card>}
          {!!bdays.length && <Card title="Birthdays this month"><div className="space-y-2">{bdays.map((p) => <div key={p.id} className="flex items-center gap-2.5"><Avatar name={p.name} size={28} /><span className="min-w-0 flex-1 truncate text-[13px] font-semibold">{p.name}</span><span className="flex items-center gap-1 text-xs text-muted"><Cake className="h-3.5 w-3.5 text-rose-500" />{p.dob.slice(0, 5)}</span></div>)}</div></Card>}
        </div></aside>
      </div>
      <RecognizeModal open={give} onClose={() => setGive(false)} me={me} />
    </section>
  );
}
