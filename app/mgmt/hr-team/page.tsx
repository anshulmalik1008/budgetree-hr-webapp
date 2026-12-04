'use client';
/* eslint-disable @next/next/no-img-element */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Users, UserCheck, Inbox, Wallet, Check, X, Star, Target, MapPin, Clock, ExternalLink, Pencil, CalendarDays } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Card, Stat, Badge, Avatar, Modal, Field, inputCls, cn } from '@/components/ui';
import { useApp, useUI } from '@/lib/store';
import { useEngage } from '@/lib/engage';
import { LEAVE_REQUESTS, CLAIMS, REGULARIZATIONS, ADVANCE_REQUESTS, inr } from '@/lib/data';
import { HR_DEPT } from '@/lib/hrteam';
import { todayKey } from '@/lib/geo';
import { audit } from '@/lib/audit';

type Row = { id: string; src: 'seed' | 'app'; kind: string; skey?: 'leaveStatus' | 'claimStatus' | 'regStatus' | 'advStatus'; who: string; title: string; detail: string; amount?: number };

export default function HRTeam() {
  const s = useApp(); const e = useEngage(); const { openPayment } = useUI();
  const team = s.people.filter((p) => p.dept === HR_DEPT && p.status !== 'Inactive');
  const names = team.map((p) => p.name);
  const day = todayKey();
  const [edit, setEdit] = useState<string | null>(null); const [f, setF] = useState({ rating: 3, note: '', goal: '' }); const [err, setErr] = useState('');
  const [paid, setPaid] = useState(false);

  const rows: Row[] = useMemo(() => [
    ...LEAVE_REQUESTS.filter((l) => names.includes(l.who) && s.leaveStatus[l.id] === 'Pending').map((l) => ({ id: l.id, src: 'seed' as const, skey: 'leaveStatus' as const, kind: 'Leave', who: l.who, title: `${l.type} leave`, detail: `${l.dates} · ${l.reason}` })),
    ...CLAIMS.filter((c) => names.includes(c.who) && s.claimStatus[c.id] === 'Pending').map((c) => ({ id: c.id, src: 'seed' as const, skey: 'claimStatus' as const, kind: 'Claim', who: c.who, title: `${c.cat} claim`, detail: `${c.date} · ${c.desc}`, amount: c.amount })),
    ...REGULARIZATIONS.filter((r) => names.includes(r.who) && s.regStatus[r.id] === 'Pending').map((r) => ({ id: r.id, src: 'seed' as const, skey: 'regStatus' as const, kind: 'Regularisation', who: r.who, title: 'Attendance regularisation', detail: r.date })),
    ...ADVANCE_REQUESTS.filter((a) => names.includes(a.who) && s.advStatus[a.id] === 'Pending').map((a) => ({ id: a.id, src: 'seed' as const, skey: 'advStatus' as const, kind: 'Advance', who: a.who, title: 'Salary advance', detail: inr(a.amount), amount: a.amount })),
    ...e.empReqs.filter((r) => names.includes(r.who) && r.status === 'Pending').map((r) => ({ id: r.id, src: 'app' as const, kind: r.kind === 'ticket' ? 'Ticket' : r.kind[0].toUpperCase() + r.kind.slice(1), who: r.who, title: r.title, detail: r.detail, amount: r.amount })),
  ], [s.leaveStatus, s.claimStatus, s.regStatus, s.advStatus, e.empReqs, names.join()]); // eslint-disable-line react-hooks/exhaustive-deps

  const decide = (r: Row, ok: boolean) => {
    const go = () => {
      if (r.src === 'seed') s.setStatus(r.skey!, r.id, ok ? 'Approved' : 'Rejected');
      else e.setReq(r.id, ok ? (r.kind === 'Ticket' ? 'Resolved' : 'Approved') : 'Rejected');
      toast[ok ? 'success' : 'message'](`${r.title} ${ok ? 'approved' : 'rejected'} for ${r.who}`, { description: `${r.who.split(' ')[0]} is notified on the app` });
    };
    if (ok && r.kind === 'Advance' && r.amount) return openPayment({ title: `Disburse advance - ${r.who}`, subtitle: 'HR team · approved by management', amount: r.amount, purpose: `Salary advance - ${r.who}`, source: 'wallet', otp: r.amount >= 10000, lines: [{ label: 'Recovery', value: 'Next payroll' }], onSuccess: go });
    go();
  };
  const payroll = team.reduce((a, p) => a + p.ctc, 0);
  const present = team.filter((p) => e.punches[p.id]?.[day]?.in).length;
  const runPayroll = () => openPayment({ title: 'HR team salary - December 2026', subtitle: `${team.length} HR staff · approved by management`, amount: payroll, purpose: 'HR team payroll', source: 'wallet', otp: true, lines: team.map((p) => ({ label: p.name, value: inr(p.ctc) })), onSuccess: () => { setPaid(true); audit('Paid HR team payroll', `${team.length} staff · ${inr(payroll)}`); toast.success('HR team salary paid', { description: 'Payslips are on their app' }); } });
  const openEdit = (n: string) => { const r = e.hrReviews[n] || { rating: 3, note: '', goal: '' }; setF(r); setErr(''); setEdit(n); };
  const save = () => {
    if (f.goal.trim().length < 5) return setErr('Add a goal (5+ characters)');
    if (f.note.trim().length < 5) return setErr('Add a short review note (5+ characters)');
    e.set({ hrReviews: { ...e.hrReviews, [edit!]: { rating: f.rating, note: f.note.trim(), goal: f.goal.trim() } } }); audit('Updated HR review', `${edit} · ${f.rating}/5`); toast.success('Review saved'); setEdit(null);
  };

  return (
    <div>
      <PageHeader title="HR team" sub="HR is an employee too. Management handles the HR team's attendance, leave, claims, payroll and reviews, the same way HR handles everyone else." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat i={0} label="HR staff" value={team.length} icon={Users} sub="Department: People" />
        <Stat i={1} label="Present today" value={`${present}/${team.length}`} icon={UserCheck} sub="Selfie + GPS punches" />
        <Stat i={2} label="Waiting for you" value={rows.length} icon={Inbox} tone={rows.length ? 'warn' : 'ok'} sub="HR cannot approve these" />
        <Stat i={3} label="Monthly HR payroll" value={inr(payroll)} icon={Wallet} sub={paid ? 'Paid for December' : 'Due 01 Jan'} />
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <Card className="min-w-0">
          <div className="mb-3 flex items-center justify-between"><div className="text-[15px] font-semibold text-ink">Requests from the HR team</div><Badge tone={rows.length ? 'warn' : 'ok'}>{rows.length} pending</Badge></div>
          {rows.length === 0 ? <div className="rounded-xl bg-soft p-6 text-center text-sm text-muted">Nothing waiting. New leave, claims and advances from HR staff land here.</div> : (
            <div className="space-y-2">{rows.map((r, i) => (
              <motion.div key={r.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="flex flex-wrap items-center gap-3 rounded-xl border border-line p-3">
                <Avatar name={r.who} size={36} />
                <div className="min-w-0 flex-1 basis-[60%]"><div className="flex flex-wrap items-center gap-1.5 text-[13px] font-semibold text-ink">{r.who}<Badge tone="info">{r.kind}</Badge>{r.src === 'app' && <Badge tone="ok">App</Badge>}</div><div className="truncate text-xs text-muted">{r.title} · {r.detail}{r.amount && r.kind !== 'Advance' ? ` · ${inr(r.amount)}` : ''}</div></div>
                <div className="flex w-full gap-2 sm:w-auto [&>*]:flex-1 sm:[&>*]:flex-none"><Button size="sm" kind="secondary" icon={X} onClick={() => decide(r, false)}>Reject</Button><Button size="sm" icon={Check} onClick={() => decide(r, true)}>{r.kind === 'Ticket' ? 'Resolve' : 'Approve'}</Button></div>
              </motion.div>))}</div>)}
        </Card>
        <Card className="min-w-0">
          <div className="mb-3 flex items-center justify-between"><div className="text-[15px] font-semibold text-ink">HR team payroll</div>{paid ? <Badge tone="ok">Paid</Badge> : <Badge tone="warn">Due</Badge>}</div>
          <div className="space-y-2">{team.map((p) => <div key={p.id} className="flex items-center gap-3 rounded-xl bg-soft px-3 py-2.5"><Avatar name={p.name} size={30} /><div className="min-w-0 flex-1"><div className="text-[13px] font-semibold text-ink">{p.name}</div><div className="text-[11px] text-muted">{p.role} · {p.bank}</div></div><b className="text-[13px] text-ink">{inr(p.ctc)}</b></div>)}</div>
          <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-sm"><span className="text-muted">Total</span><b className="text-gold-grad text-lg">{inr(payroll)}</b></div>
          <Button className="mt-3 w-full" icon={Wallet} disabled={paid} onClick={runPayroll}>{paid ? 'December salary paid' : 'Approve and pay HR salary'}</Button>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">{team.map((p, i) => {
        const t = e.punches[p.id]?.[day]; const rv = e.hrReviews[p.name];
        const hist = Object.entries(e.punches[p.id] || {}).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 5);
        return (
          <Card key={p.id} className="min-w-0" delay={i * 0.04}>
            <div className="flex items-start gap-3">
              <Avatar name={p.name} size={48} />
              <div className="min-w-0 flex-1"><div className="text-[16px] font-semibold text-ink">{p.name}</div><div className="text-xs text-muted">{p.role} · reports to {p.manager}</div><div className="mt-1 flex flex-wrap gap-1.5"><Badge tone={p.status === 'Active' ? 'ok' : 'warn'}>{p.status}</Badge><Badge tone="info">{p.shift.split(' ')[0]} shift</Badge></div></div>
              <Link href={`/hr/team/profile?id=${p.id}`} className="rounded-lg border border-line p-2 text-muted hover:text-ink" aria-label="Open profile"><ExternalLink className="h-4 w-4" /></Link>
            </div>
            <div className="mt-4 flex items-center gap-3 rounded-xl bg-soft p-3">
              {t?.in?.photo ? <img src={t.in.photo} alt="Selfie" className="h-11 w-11 rounded-lg object-cover" /> : <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-white text-muted"><Clock className="h-5 w-5" /></span>}
              <div className="min-w-0 flex-1 text-xs"><div className="text-[13px] font-semibold text-ink">{t?.in ? `In ${t.in.t}${t.out ? ` · Out ${t.out.t}` : ' · working'}` : 'Not punched in today'}</div><div className="flex items-center gap-1 truncate text-muted"><MapPin className="h-3 w-3" />{t?.in ? `${t.in.place} · ${t.in.dist} m` : p.shift}</div></div>
              {t?.in && <a href={`https://maps.google.com/?q=${t.in.lat},${t.in.lng}`} target="_blank" rel="noreferrer" className="text-xs font-semibold text-brand-700">Map</a>}
            </div>
            {hist.length > 1 && <div className="mt-2 flex flex-wrap gap-1.5">{hist.map(([d, v]) => <span key={d} className="rounded-lg border border-line px-2 py-1 text-[11px] text-body"><CalendarDays className="mr-1 inline h-3 w-3" />{d.slice(5)} · {v.in?.t || '--'}</span>)}</div>}
            <div className="mt-3 rounded-xl border border-line p-3">
              <div className="flex items-center justify-between"><div className="flex items-center gap-1">{[1, 2, 3, 4, 5].map((n) => <Star key={n} className={cn('h-4 w-4', rv && n <= rv.rating ? 'fill-gold text-gold' : 'text-line')} />)}<span className="ml-1 text-xs text-muted">Review by management</span></div><button onClick={() => openEdit(p.name)} className="flex items-center gap-1 text-xs font-semibold text-brand-700"><Pencil className="h-3.5 w-3.5" />Edit</button></div>
              <div className="mt-2 flex items-start gap-1.5 text-[13px] text-ink"><Target className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />{rv?.goal || 'No goal set yet'}</div>
              {rv?.note && <div className="mt-1 text-xs text-muted">{rv.note}</div>}
            </div>
          </Card>);
      })}</div>

      <Modal open={!!edit} onClose={() => setEdit(null)} title={`Goal and review - ${edit}`}>
        <div className="space-y-4">
          <Field label="Rating"><div className="flex gap-1">{[1, 2, 3, 4, 5].map((n) => <button key={n} onClick={() => setF({ ...f, rating: n })} aria-label={`${n} stars`}><Star className={cn('h-7 w-7', n <= f.rating ? 'fill-gold text-gold' : 'text-line')} /></button>)}</div></Field>
          <Field label="Goal for this quarter"><input className={inputCls} value={f.goal} onChange={(ev) => setF({ ...f, goal: ev.target.value.slice(0, 140) })} placeholder="e.g. Close payroll by the 28th every month" /></Field>
          <Field label="Review note" error={err}><textarea rows={3} className={cn(inputCls, 'h-auto py-2.5')} value={f.note} onChange={(ev) => setF({ ...f, note: ev.target.value.slice(0, 300) })} /></Field>
          <div className="flex justify-end gap-2"><Button kind="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button onClick={save}>Save review</Button></div>
        </div>
      </Modal>
    </div>
  );
}
