'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Send, Sparkles, User, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { cn } from '@/components/ui';
import { useApp } from '@/lib/store';
import { useEngage } from '@/lib/engage';
import { inr, payrollRow, PUNCHES, LEAVE_REQUESTS, HOLIDAYS } from '@/lib/data';

type Msg = { who: 'me' | 'bot'; text: string; rows?: [string, string][] };

export function useCopilotBrain(role: 'hr' | 'mgmt' | 'emp', me?: string) {
  const s = useApp(); const e = useEngage();
  return (q: string): Msg => {
    const t = q.toLowerCase();
    const active = s.people.filter((p) => p.status !== 'Inactive');
    const has = (...w: string[]) => w.some((x) => t.includes(x));
    if (has('leave today', 'on leave', 'who is out', "who's out", 'absent')) return { who: 'bot', text: 'Out today: Dev Sharma (sick leave). Upcoming this week:', rows: LEAVE_REQUESTS.map((l) => [l.who, `${l.type} · ${l.dates}`]) };
    if (has('late', 'punch', 'attendance', 'present')) { const late = Object.entries(PUNCHES).filter(([, v]) => v.late); return { who: 'bot', text: `${Object.keys(PUNCHES).length} of ${active.length} people have punched in. ${late.length} arrived late:`, rows: late.map(([n, v]) => [n, v.time]) }; }
    if (has('payroll', 'salary cost', 'payroll cost', 'net pay')) { const rows = active.filter((p) => p.ctc > 0).map((p) => [p.name, inr(payrollRow(p).net)] as [string, string]); const tot = active.filter((p) => p.ctc > 0).reduce((a, p) => a + payrollRow(p).net, 0); return { who: 'bot', text: `November net payroll is ${inr(tot)} for ${rows.length} employees. ${s.people.filter((p) => p.bankStatus !== 'Verified').length} bank accounts still need verification.`, rows: rows.slice(0, 6) }; }
    if (has('pending', 'approval', 'requests')) { const mg = e.mgmtApprovals.filter((a) => a.status === 'Pending'); if (role === 'mgmt') return { who: 'bot', text: `${mg.length} items need your decision:`, rows: mg.map((a) => [a.title, a.amount ? inr(a.amount) : a.type]) }; const c = (o: Record<string, string>) => Object.values(o).filter((v) => v === 'Pending').length; return { who: 'bot', text: `You have ${c(s.leaveStatus)} leave, ${c(s.claimStatus)} claim, ${c(s.regStatus)} regularisation and ${c(s.advStatus)} advance requests pending, plus ${e.feed.filter((f) => f.status === 'Pending').length} recognitions awaiting approval.` }; }
    if (has('attrition', 'risk', 'flight')) return { who: 'bot', text: 'Attrition risk signals (low mood, no recognition in 60 days, tenure under 1 year):', rows: [['Dev Sharma', 'High - mood 2/5, verification failed'], ['Karan Malhotra', 'Medium - no salary set, intern'], ['Rohan Gupta', 'Medium - behind on sales target']] };
    if (has('budget', 'points left')) return { who: 'bot', text: role === 'emp' ? `You have ${(e.budgets[me || ''] || 0).toLocaleString('en-IN')} points to give and ${(e.points[me || ''] || 0).toLocaleString('en-IN')} points to redeem.` : 'Department reward budgets:', rows: role === 'emp' ? undefined : e.deptBudgets.map((d) => [d.dept, `${(d.allocated - d.used).toLocaleString('en-IN')} of ${d.allocated.toLocaleString('en-IN')} pts left`]) };
    if (has('my points', 'points', 'redeem')) return { who: 'bot', text: `${me ? 'You have' : 'Top balances:'} ${me ? `${(e.points[me] || 0).toLocaleString('en-IN')} points worth ${inr((e.points[me] || 0) * e.pointValue)}. Open Wallet → Points & shop to redeem.` : ''}`, rows: me ? undefined : Object.entries(e.points).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([n, v]) => [n, `${v} pts`]) };
    if (has('holiday')) return { who: 'bot', text: 'Next holiday is Christmas on Friday, 25 December. Full list:', rows: HOLIDAYS.slice(-4).map((h) => [h[2], `${h[0]} (${h[1]})`]) };
    if (has('leave balance', 'my leave')) return { who: 'bot', text: 'Your leave balance:', rows: [['Casual', '4.5 days'], ['Sick', '6 days'], ['Privileged', '11 days'], ['Comp off', '1 day']] };
    if (has('payslip', 'salary')) { const p = s.people.find((x) => x.name === me); return { who: 'bot', text: p ? `Your November salary: net ${inr(payrollRow(p).net)} (gross ${inr(payrollRow(p).earned)}). Open Wallet → Salary to download the payslip.` : 'Payslips are under Payroll → Payslips.' }; }
    if (has('enps', 'engagement', 'mood', 'survey')) { const m = e.moods.filter((x) => x.date === '04 Dec'); return { who: 'bot', text: `eNPS is 52 (+6 this quarter). Today's mood average is ${(m.reduce((a, x) => a + x.mood, 0) / (m.length || 1)).toFixed(1)}/5 from ${m.length} check-ins. Workload is the top negative theme in Sales.` }; }
    if (has('headcount', 'how many employees', 'employees')) { const by: Record<string, number> = {}; active.forEach((p) => (by[p.dept] = (by[p.dept] || 0) + 1)); return { who: 'bot', text: `${active.length} active employees across ${Object.keys(by).length} departments:`, rows: Object.entries(by).map(([d, n]) => [d, String(n)]) }; }
    if (has('announcement', 'draft', 'write')) return { who: 'bot', text: 'Here is a draft:\n\n"Hi team, a quick reminder that the office is closed on Friday, 25 December for Christmas. Please plan handovers by 23 December. Wishing you all a restful long weekend!"\n\nCopy it into Announcements and adjust as needed.' };
    if (has('recognize', 'recognise', 'who should')) { const got = new Set(e.feed.filter((f) => f.kind === 'recognition').flatMap((f) => f.to || [])); return { who: 'bot', text: 'People who have not been recognised in the last 30 days:', rows: active.filter((p) => !got.has(p.name)).slice(0, 5).map((p) => [p.name, p.role]) }; }
    if (has('wallet', 'balance')) return { who: 'bot', text: `Payouts wallet balance is ${inr(s.wallet)}. Reward wallets hold ${inr(e.wallets.reduce((a, w) => a + w.balance, 0))} across ${e.wallets.length} wallets.` };
    return { who: 'bot', text: 'I can help with attendance, leave, payroll, approvals, budgets, points, eNPS and mood, headcount, attrition risk, holidays and drafting announcements. Try one of the suggestions below.' };
  };
}

export const SUGGEST: Record<string, string[]> = {
  hr: ["Who's on leave this week?", 'Who arrived late today?', 'What is the payroll cost this month?', 'How many requests are pending?', 'Who should I recognize?', 'Draft a holiday announcement'],
  mgmt: ['What needs my approval?', 'Show headcount by department', 'Who is at attrition risk?', 'How is engagement and eNPS?', 'Department budgets left', 'What is the payroll cost this month?'],
  emp: ['My leave balance', 'How many points do I have?', 'When is the next holiday?', 'My salary this month', 'Who should I recognize?'],
};

export function CopilotChat({ role, me, compact }: { role: 'hr' | 'mgmt' | 'emp'; me: string; compact?: boolean }) {
  const brain = useCopilotBrain(role, me);
  const [msgs, setMsgs] = useState<Msg[]>([{ who: 'bot', text: `Hi ${me.split(' ')[0]}! I am Budgetree Copilot. Ask me anything about your ${role === 'emp' ? 'leave, pay, points and holidays' : 'people, payroll and culture'}.` }]);
  const [q, setQ] = useState(''); const [typing, setTyping] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [msgs, typing]);
  const ask = (text: string) => {
    const v = text.trim(); if (!v) return; if (v.length > 300) return toast.error('Keep questions under 300 characters');
    setMsgs((m) => [...m, { who: 'me', text: v }]); setQ(''); setTyping(true);
    setTimeout(() => { setMsgs((m) => [...m, brain(v)]); setTyping(false); }, 700 + Math.random() * 500);
  };
  return (
    <div className={cn('flex flex-col overflow-hidden', compact ? 'h-full' : 'h-[calc(100vh-190px)] min-h-[520px] rounded-[28px] border border-line/80 bg-white shadow-card')}>
      <div className="flex-1 space-y-4 overflow-y-auto p-5">
        <AnimatePresence initial={false}>{msgs.map((m, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cn('flex gap-2.5', m.who === 'me' && 'flex-row-reverse')}>
            <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full', m.who === 'me' ? 'bg-soft' : 'bg-gradient-to-br from-teal-500 to-brand-600 text-white')}>{m.who === 'me' ? <User className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}</span>
            <div className={cn('max-w-[80%] rounded-3xl px-4 py-3 text-[13px] leading-relaxed', m.who === 'me' ? 'rounded-tr-md bg-[#0B3B2E] text-white' : 'rounded-tl-md bg-soft text-ink')}>
              <div className="whitespace-pre-wrap">{m.text}</div>
              {m.rows && <div className="mt-2 overflow-hidden rounded-2xl bg-white">{m.rows.map(([a, b]) => <div key={a} className="flex justify-between gap-4 border-b border-line2 px-3 py-2 text-xs last:border-0"><b>{a}</b><span className="text-right text-muted">{b}</span></div>)}</div>}
              {m.who === 'bot' && i > 0 && <button onClick={() => { navigator.clipboard?.writeText(m.text + (m.rows ? '\n' + m.rows.map((r) => r.join(': ')).join('\n') : '')); toast.success('Copied'); }} className="mt-2 flex items-center gap-1 text-[11px] font-semibold text-muted hover:text-ink"><Copy className="h-3 w-3" />Copy</button>}
            </div>
          </motion.div>))}</AnimatePresence>
        {typing && <div className="flex gap-2.5"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-teal-500 to-brand-600 text-white"><Sparkles className="h-4 w-4" /></span><div className="flex gap-1 rounded-3xl bg-soft px-4 py-4">{[0, 1, 2].map((d) => <motion.span key={d} animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: d * 0.15 }} className="h-1.5 w-1.5 rounded-full bg-muted" />)}</div></div>}
        <div ref={end} />
      </div>
      <div className="border-t border-line2 p-3">
        <div className="no-scrollbar mb-2 flex gap-2 overflow-x-auto">{SUGGEST[role].map((s) => <button key={s} onClick={() => ask(s)} className="shrink-0 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold text-body hover:border-teal-300 hover:text-teal-700">{s}</button>)}</div>
        <form onSubmit={(ev) => { ev.preventDefault(); ask(q); }} className="flex gap-2"><input value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="Ask Copilot…" className="h-11 flex-1 rounded-2xl border border-line bg-soft px-4 text-[13px] outline-none focus:border-teal-400 focus:bg-white" /><button type="submit" aria-label="Send" className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-600 to-brand-600 text-white"><Send className="h-4 w-4" /></button></form>
      </div>
    </div>
  );
}

export function CopilotPage({ role, me }: { role: 'hr' | 'mgmt'; me: string }) {
  return (<div><PageHeader title={<span className="flex items-center gap-2"><Bot className="h-7 w-7 text-teal-600" />Copilot</span>} sub="Answers from your live HR data. Nothing leaves your workspace." /><CopilotChat role={role} me={me} /></div>);
}
