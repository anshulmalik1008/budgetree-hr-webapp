'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, ScanFace, CheckCircle2, Plus, CalendarDays, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/components/ui';
import { AppHeader, ACard, Seg, Sheet, AField, aInput, ABtn, SectionTitle, useMe, Empty2 } from '@/components/app-ui';
import { useEngage } from '@/lib/engage';
import { HOLIDAYS } from '@/lib/data';

const BAL = [['Casual', 4.5, 8, 'bg-brand-500'], ['Sick', 6, 8, 'bg-gold'], ['Privileged', 11, 15, 'bg-slate-400'], ['Comp off', 1, 1, 'bg-teal-500']] as const;
export default function Time() {
  const me = useMe(); const e = useEngage();
  const [tab, setTab] = useState('Attendance');
  const [punch, setPunch] = useState<{ in?: string; out?: string }>({});
  const [scan, setScan] = useState<'in' | 'out' | null>(null); const [phase, setPhase] = useState(0);
  const [apply, setApply] = useState(false); const [lf, setLf] = useState({ type: 'Casual', from: '', to: '', half: false, reason: '' }); const [lErr, setLErr] = useState<Record<string, string>>({});
  const [reg, setReg] = useState(false); const [rf, setRf] = useState({ date: '', in: '09:30', out: '18:30', reason: '' }); const [rErr, setRErr] = useState<Record<string, string>>({});
  useEffect(() => {
    if (!scan) return; setPhase(0);
    const t1 = setTimeout(() => setPhase(1), 1200), t2 = setTimeout(() => setPhase(2), 2200);
    const t3 = setTimeout(() => { const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }); setPunch((p) => ({ ...p, [scan]: now })); toast.success(`Punched ${scan} at ${now}`, { description: 'Face matched · Noida HQ, Sector 62' }); setScan(null); }, 3000);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [scan]);
  const days = lf.from && lf.to ? Math.round((+new Date(lf.to) - +new Date(lf.from)) / 864e5) + 1 : 0;
  const eff = lf.half ? 0.5 : days;
  const submitLeave = () => {
    const x: Record<string, string> = {};
    if (!lf.from) x.from = 'Pick a start date'; else if (new Date(lf.from) < new Date('2026-12-04')) x.from = 'Start date cannot be in the past';
    if (!lf.to) x.to = 'Pick an end date'; else if (days < 1) x.to = 'End date must be on or after start date'; else if (days > 30) x.to = 'Max 30 days in one request';
    if (lf.half && days !== 1) x.to = 'Half day must be a single date';
    const bal = BAL.find((b) => b[0] === lf.type)![1]; if (!x.to && eff > bal) x.to = `Only ${bal} ${lf.type.toLowerCase()} days left`;
    if (lf.reason.trim().length < 5) x.reason = 'Add a short reason (5+ characters)';
    setLErr(x); if (Object.keys(x).length) return;
    const fmt = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    e.addReq({ kind: 'leave', who: me.name, title: `${lf.type} leave`, detail: `${days === 1 ? fmt(lf.from) : `${fmt(lf.from)} - ${fmt(lf.to)}`} · ${eff} day${eff === 1 ? '' : 's'} · ${lf.reason.trim()}`, days: eff });
    toast.success('Leave applied', { description: `Sent to ${me.manager} for approval` }); setApply(false); setLf({ ...lf, from: '', to: '', reason: '', half: false });
  };
  const submitReg = () => {
    const x: Record<string, string> = {};
    if (!rf.date) x.date = 'Pick the date'; else if (new Date(rf.date) >= new Date('2026-12-04')) x.date = 'Pick a past date'; else if (new Date(rf.date) < new Date('2026-11-01')) x.date = 'Only last month can be regularised';
    if (!rf.in || !rf.out || rf.out <= rf.in) x.out = 'Punch out must be after punch in';
    if (rf.reason.trim().length < 5) x.reason = 'Add a reason (5+ characters)';
    setRErr(x); if (Object.keys(x).length) return;
    e.addReq({ kind: 'regularize', who: me.name, title: 'Attendance regularisation', detail: `${new Date(rf.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} · ${rf.in} - ${rf.out} · ${rf.reason.trim()}` });
    toast.success('Regularisation sent for approval'); setReg(false); setRf({ ...rf, date: '', reason: '' });
  };
  const mine = e.empReqs.filter((r) => r.who === me.name && (r.kind === 'leave' || r.kind === 'regularize'));
  const month = Array.from({ length: 30 }, (_, i) => { const d = i + 1; const wd = new Date(2026, 10, d).getDay(); return { d, s: wd === 0 ? 'off' : d === 24 ? 'hol' : [6, 18].includes(d) ? 'abs' : [3, 11, 20].includes(d) ? 'late' : d === 13 ? 'leave' : 'ok' }; });
  const C: Record<string, string> = { ok: 'bg-brand-700 text-white', late: 'bg-gold text-[#1B1507]', abs: 'bg-red-500/85 text-white', leave: 'bg-slate-500 text-white', hol: 'bg-teal-600 text-white', off: 'bg-black/5 text-muted' };
  return (
    <div>
      <AppHeader title="Time" sub={me.shift} />
      <div className="px-4"><Seg id="tm" items={['Attendance', 'Leave', 'Holidays']} value={tab} onChange={setTab} />
        {tab === 'Attendance' && <>
          <div className="relative mt-4 overflow-hidden rounded-[28px] hero-dark p-6 text-center text-white">
            <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-gold/10" />
            <div className="text-xs font-semibold text-white/60">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
            <LiveClock />
            <div className="mt-1 flex items-center justify-center gap-1 text-xs text-white/60"><MapPin className="h-3.5 w-3.5" />Noida HQ, Sector 62 · inside geofence</div>
            <motion.button whileTap={{ scale: 0.92 }} disabled={!!punch.out} onClick={() => setScan(punch.in ? 'out' : 'in')} className="relative mx-auto mt-5 flex h-36 w-36 flex-col items-center justify-center rounded-full bg-gold text-ink shadow-[0_0_0_10px_rgba(226,190,112,.18),0_0_0_22px_rgba(226,190,112,.08)] disabled:opacity-40">
              <ScanFace className="h-9 w-9" /><span className="mt-1 text-[15px] font-extrabold">{punch.out ? 'Done for today' : punch.in ? 'Punch out' : 'Punch in'}</span>
            </motion.button>
            <div className="mt-5 grid grid-cols-3 gap-2 text-xs"><div className="rounded-2xl bg-white/10 p-2.5"><div className="text-white/50">In</div><b>{punch.in || '--:--'}</b></div><div className="rounded-2xl bg-white/10 p-2.5"><div className="text-white/50">Out</div><b>{punch.out || '--:--'}</b></div><div className="rounded-2xl bg-white/10 p-2.5"><div className="text-white/50">Mode</div><b>Face + GPS</b></div></div>
          </div>
          <SectionTitle action={<button onClick={() => { setRErr({}); setReg(true); }} className="text-xs font-bold text-brand-600">Regularise</button>}>November 2026</SectionTitle>
          <ACard><div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold text-muted">{['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <div key={i}>{d}</div>)}{Array.from({ length: new Date(2026, 10, 1).getDay() }).map((_, i) => <div key={'b' + i} />)}{month.map((m) => <motion.div key={m.d} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: m.d * 0.01 }} className={cn('flex aspect-square items-center justify-center rounded-xl text-[11px]', C[m.s])}>{m.d}</motion.div>)}</div>
            <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[10px] font-semibold text-muted">{[['Present', 'ok'], ['Late', 'late'], ['Absent', 'abs'], ['Leave', 'leave'], ['Holiday', 'hol']].map(([a, b]) => <span key={a} className="flex items-center gap-1"><span className={cn('h-2.5 w-2.5 rounded', C[b])} />{a}</span>)}</div></ACard>
          <div className="mt-3 grid grid-cols-3 gap-2">{[['22', 'Present'], ['3', 'Late'], ['2', 'Absent']].map(([a, b]) => <ACard key={b} className="text-center"><div className="text-xl font-extrabold">{a}</div><div className="text-[11px] text-muted">{b}</div></ACard>)}</div>
        </>}
        {tab === 'Leave' && <>
          <div className="mt-4 grid grid-cols-2 gap-3">{BAL.map(([n, l, t, c], i) => <ACard key={n} delay={i * 0.04}><div className="flex items-center justify-between text-xs font-bold text-muted">{n}<span className={cn('h-2.5 w-2.5 rounded-full', c)} /></div><div className="mt-2 text-[26px] font-extrabold">{l}</div><div className="text-[11px] text-muted">of {t} days left</div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-black/5"><motion.div initial={{ width: 0 }} animate={{ width: `${(l / t) * 100}%` }} className={cn('h-full rounded-full', c)} /></div></ACard>)}</div>
          <ABtn className="mt-4 w-full" icon={Plus} onClick={() => { setLErr({}); setApply(true); }}>Apply for leave</ABtn>
          <SectionTitle>My requests</SectionTitle>
          {mine.length === 0 ? <Empty2 emoji="🏖️" title="No requests yet" sub="Your leave and regularisation requests show here" /> : <div className="space-y-2">{mine.map((r) => <ACard key={r.id} className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-soft">{r.kind === 'leave' ? <CalendarDays className="h-5 w-5" /> : <Clock className="h-5 w-5" />}</span><div className="min-w-0 flex-1"><div className="text-[13px] font-extrabold">{r.title}</div><div className="truncate text-xs text-muted">{r.detail}</div></div><span className={cn('rounded-full px-2.5 py-1 text-[11px] font-bold', r.status === 'Approved' ? 'bg-gold text-ink' : r.status === 'Rejected' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-700')}>{r.status}</span></ACard>)}</div>}
        </>}
        {tab === 'Holidays' && <div className="mt-4 space-y-2">{HOLIDAYS.map((h) => { const past = h[0] !== '25 Dec'; return <ACard key={h[2]} className={cn('flex items-center gap-3', past && 'opacity-50')}><div className={cn('flex h-12 w-12 flex-col items-center justify-center rounded-2xl', past ? 'bg-soft' : 'bg-gold')}><b className="text-[15px] leading-none">{h[0].split(' ')[0]}</b><span className="text-[9px] font-bold uppercase">{h[0].split(' ')[1]}</span></div><div className="flex-1"><div className="text-[14px] font-extrabold">{h[2]}</div><div className="text-xs text-muted">{h[1]} · {h[3]}</div></div>{!past && <span className="rounded-full bg-deep px-2.5 py-1 text-[10px] font-bold text-white">Next</span>}</ACard>; })}</div>}
      </div>
      <AnimatePresence>{scan && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-deep text-white">
          <div className="relative h-64 w-52 overflow-hidden rounded-[48%] border-4 border-gold/70 bg-gradient-to-b from-[#123d30] to-[#0B2A20]">
            <ScanFace className="absolute inset-0 m-auto h-28 w-28 text-white/30" />
            <motion.div className="absolute inset-x-0 h-1 bg-gold shadow-[0_0_18px_rgb(226,190,112)]" animate={{ top: ['5%', '95%', '5%'] }} transition={{ repeat: Infinity, duration: 1.6 }} />
          </div>
          <div className="mt-6 text-lg font-extrabold">{['Looking for your face…', 'Checking liveness…', 'Verifying location…'][phase]}</div>
          <div className="mt-2 flex gap-1.5">{[0, 1, 2].map((i) => <span key={i} className={cn('h-1.5 w-8 rounded-full', i <= phase ? 'bg-gold' : 'bg-white/20')} />)}</div>
          {phase === 2 && <CheckCircle2 className="mt-4 h-8 w-8 text-gold" />}
        </motion.div>)}</AnimatePresence>
      <Sheet open={apply} onClose={() => setApply(false)} title="Apply for leave">
        <div className="space-y-4">
          <AField label="Leave type"><div className="flex flex-wrap gap-2">{BAL.map(([n, l]) => <button key={n} onClick={() => setLf({ ...lf, type: n })} className={cn('rounded-full px-3.5 py-2 text-xs font-bold', lf.type === n ? 'bg-deep text-white' : 'bg-soft text-body')}>{n} · {l}</button>)}</div></AField>
          <div className="grid grid-cols-2 gap-3"><AField label="From" error={lErr.from}><input type="date" min="2026-12-04" className={aInput} value={lf.from} onChange={(ev) => setLf({ ...lf, from: ev.target.value, to: lf.to || ev.target.value })} /></AField><AField label="To" error={lErr.to}><input type="date" min={lf.from || '2026-12-04'} className={aInput} value={lf.to} onChange={(ev) => setLf({ ...lf, to: ev.target.value })} /></AField></div>
          <label className="flex items-center justify-between rounded-2xl bg-soft p-3 text-[13px] font-bold">Half day<input type="checkbox" checked={lf.half} onChange={(ev) => setLf({ ...lf, half: ev.target.checked })} className="h-5 w-5 accent-[#0B3B2E]" /></label>
          <AField label="Reason" error={lErr.reason}><textarea rows={3} className={cn(aInput, 'h-auto py-3')} value={lf.reason} onChange={(ev) => setLf({ ...lf, reason: ev.target.value.slice(0, 200) })} placeholder="e.g. Family function" /></AField>
          {days > 0 && <div className="rounded-2xl bg-gold-soft p-3 text-center text-[13px] font-bold">{eff} day{eff === 1 ? '' : 's'} · goes to {me.manager}</div>}
          <ABtn className="w-full" onClick={submitLeave}>Submit request</ABtn>
        </div>
      </Sheet>
      <Sheet open={reg} onClose={() => setReg(false)} title="Regularise attendance">
        <div className="space-y-4">
          <AField label="Date" error={rErr.date}><input type="date" min="2026-11-01" max="2026-12-03" className={aInput} value={rf.date} onChange={(ev) => setRf({ ...rf, date: ev.target.value })} /></AField>
          <div className="grid grid-cols-2 gap-3"><AField label="Punch in"><input type="time" className={aInput} value={rf.in} onChange={(ev) => setRf({ ...rf, in: ev.target.value })} /></AField><AField label="Punch out" error={rErr.out}><input type="time" className={aInput} value={rf.out} onChange={(ev) => setRf({ ...rf, out: ev.target.value })} /></AField></div>
          <AField label="Reason" error={rErr.reason}><input className={aInput} value={rf.reason} onChange={(ev) => setRf({ ...rf, reason: ev.target.value.slice(0, 120) })} placeholder="Forgot to punch, client visit…" /></AField>
          <ABtn className="w-full" onClick={submitReg}>Send for approval</ABtn>
        </div>
      </Sheet>
    </div>
  );
}
function LiveClock() {
  const [t, setT] = useState(''); useEffect(() => { const f = () => setT(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })); f(); const i = setInterval(f, 1000); return () => clearInterval(i); }, []);
  return <div className="mt-1 font-mono text-[40px] font-extrabold tracking-tight">{t}</div>;
}
