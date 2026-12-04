'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, ScanFace, CheckCircle2, Plus, CalendarDays, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/components/ui';
import { AppHeader, ACard, Seg, Sheet, AField, aInput, ABtn, SectionTitle, useMe, Empty2 } from '@/components/app-ui';
import { useEngage } from '@/lib/engage';
import { HOLIDAYS } from '@/lib/data';
import { PunchFlow } from '@/components/punch';
import { useAttendanceState } from '@/components/app-shell';
import { fmtDist, sitesFor } from '@/lib/geo';
import { LogIn, LogOut, ShieldCheck } from 'lucide-react';

const BAL = [['Casual', 4.5, 8, 'bg-brand-500'], ['Sick', 6, 8, 'bg-brand-50 text-brand-700'], ['Privileged', 11, 15, 'bg-slate-400'], ['Comp off', 1, 1, 'bg-slate-600']] as const;
export default function Time() {
  const me = useMe(); const e = useEngage();
  const [tab, setTab] = useState('Attendance');
  const [apply, setApply] = useState(false); const [lf, setLf] = useState({ type: 'Casual', from: '', to: '', half: false, reason: '' }); const [lErr, setLErr] = useState<Record<string, string>>({});
  const [reg, setReg] = useState(false); const [rf, setRf] = useState({ date: '', in: '09:30', out: '18:30', reason: '' }); const [rErr, setRErr] = useState<Record<string, string>>({});
  const st = useAttendanceState(me.id, me.shift, me.name); const [pf, setPf] = useState<null | 'in' | 'out'>(null); const [view, setView] = useState<string | null>(null);
  useEffect(() => { const t = new URLSearchParams(location.search).get('tab'); if (t) setTab(t); }, []);
  const hours = st.today?.in && st.today?.out ? (() => { const m = (x: string) => { const d = new Date(`2026-01-01 ${x}`); return d.getHours() * 60 + d.getMinutes(); }; const v = m(st.today!.out!.t) - m(st.today!.in!.t); return v > 0 ? `${Math.floor(v / 60)}h ${v % 60}m` : '--'; })() : st.today?.in ? 'Running' : '--';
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
  const C: Record<string, string> = { ok: 'bg-brand-700 text-white', late: 'bg-amber-400 text-[#1B1507]', abs: 'bg-red-500/85 text-white', leave: 'bg-slate-500 text-white', hol: 'bg-slate-700 text-white', off: 'bg-black/5 text-muted' };
  return (
    <div>
      <AppHeader title="Time" sub={me.shift} />
      <div className="px-4"><Seg id="tm" items={['Attendance', 'Leave', 'Holidays']} value={tab} onChange={setTab} />
        {tab === 'Attendance' && <>
          <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-white shadow-card">
            <div className="hero-dark p-5 text-white">
              <div className="flex items-center justify-between text-xs text-white/65"><span>{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</span><span className="flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5" />Selfie + GPS</span></div>
              <LiveClock />
              <div className="mt-1 flex items-center gap-1 text-xs text-white/65"><MapPin className="h-3.5 w-3.5" />{sitesFor(me, e.geoSites)[0]?.name || 'Office not set'} · {fmtDist(sitesFor(me, e.geoSites)[0]?.radius || 0)} geofence</div>
            </div>
            <div className="grid grid-cols-3 divide-x divide-line border-b border-line text-center text-xs">
              {(['in', 'out'] as const).map((k) => <button key={k} onClick={() => st.today?.[k] && setView(st.today[k]!.photo)} className="p-3"><div className="text-muted">Punch {k}</div>{st.today?.[k] ? <div className="mt-1 flex items-center justify-center gap-1.5"><img src={st.today[k]!.photo} alt="" className="h-6 w-6 rounded-full object-cover" /><b className="text-ink">{st.today[k]!.t}</b></div> : <b className="mt-1 block text-ink">--:--</b>}</button>)}
              <div className="p-3"><div className="text-muted">Hours</div><b className="mt-1 block text-ink">{hours}</b></div>
            </div>
            <div className="p-4">
              {st.today?.out ? <div className="flex items-center justify-center gap-2 rounded-xl bg-brand-50 py-3 text-[14px] font-semibold text-brand-700"><CheckCircle2 className="h-4 w-4" />Attendance complete for today</div>
                : st.onLeave ? <div className="rounded-xl bg-soft py-3 text-center text-[14px] font-semibold text-body">You are on approved leave today</div>
                : <ABtn className="w-full" icon={st.today?.in ? LogOut : LogIn} kind={st.today?.in ? 'light' : 'dark'} onClick={() => setPf(st.today?.in ? 'out' : 'in')}>{st.today?.in ? 'Punch out' : 'Punch in'}</ABtn>}
              <div className="mt-2 text-center text-[11px] text-muted">Camera selfie and live location are checked on every punch</div>
            </div>
          </div>
          <SectionTitle action={<button onClick={() => { setRErr({}); setReg(true); }} className="text-xs font-bold text-brand-600">Regularise</button>}>November 2026</SectionTitle>
          <ACard><div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold text-muted">{['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <div key={i}>{d}</div>)}{Array.from({ length: new Date(2026, 10, 1).getDay() }).map((_, i) => <div key={'b' + i} />)}{month.map((m) => <motion.div key={m.d} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: m.d * 0.01 }} className={cn('flex aspect-square items-center justify-center rounded-xl text-[11px]', C[m.s])}>{m.d}</motion.div>)}</div>
            <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[10px] font-semibold text-muted">{[['Present', 'ok'], ['Late', 'late'], ['Absent', 'abs'], ['Leave', 'leave'], ['Holiday', 'hol']].map(([a, b]) => <span key={a} className="flex items-center gap-1"><span className={cn('h-2.5 w-2.5 rounded', C[b])} />{a}</span>)}</div></ACard>
          <div className="mt-3 grid grid-cols-3 gap-2">{[['22', 'Present'], ['3', 'Late'], ['2', 'Absent']].map(([a, b]) => <ACard key={b} className="text-center"><div className="text-xl font-semibold">{a}</div><div className="text-[11px] text-muted">{b}</div></ACard>)}</div>
        </>}
        {tab === 'Leave' && <>
          <div className="mt-4 grid grid-cols-2 gap-3">{BAL.map(([n, l, t, c], i) => <ACard key={n} delay={i * 0.04}><div className="flex items-center justify-between text-xs font-bold text-muted">{n}<span className={cn('h-2.5 w-2.5 rounded-full', c)} /></div><div className="mt-2 text-[26px] font-semibold">{l}</div><div className="text-[11px] text-muted">of {t} days left</div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-black/5"><motion.div initial={{ width: 0 }} animate={{ width: `${(l / t) * 100}%` }} className={cn('h-full rounded-full', c)} /></div></ACard>)}</div>
          <ABtn className="mt-4 w-full" icon={Plus} onClick={() => { setLErr({}); setApply(true); }}>Apply for leave</ABtn>
          <SectionTitle>My requests</SectionTitle>
          {mine.length === 0 ? <Empty2 emoji="🏖️" title="No requests yet" sub="Your leave and regularisation requests show here" /> : <div className="space-y-2">{mine.map((r) => <ACard key={r.id} className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-soft">{r.kind === 'leave' ? <CalendarDays className="h-5 w-5" /> : <Clock className="h-5 w-5" />}</span><div className="min-w-0 flex-1"><div className="text-[13px] font-semibold">{r.title}</div><div className="truncate text-xs text-muted">{r.detail}</div></div><span className={cn('rounded-full px-2.5 py-1 text-[11px] font-bold', r.status === 'Approved' ? 'bg-brand-50 text-brand-700' : r.status === 'Rejected' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-700')}>{r.status}</span></ACard>)}</div>}
        </>}
        {tab === 'Holidays' && <div className="mt-4 space-y-2">{HOLIDAYS.map((h) => { const past = h[0] !== '25 Dec'; return <ACard key={h[2]} className={cn('flex items-center gap-3', past && 'opacity-50')}><div className={cn('flex h-12 w-12 flex-col items-center justify-center rounded-2xl', past ? 'bg-soft' : 'bg-brand-700 text-white')}><b className="text-[15px] leading-none">{h[0].split(' ')[0]}</b><span className="text-[9px] font-bold uppercase">{h[0].split(' ')[1]}</span></div><div className="flex-1"><div className="text-[14px] font-semibold">{h[2]}</div><div className="text-xs text-muted">{h[1]} · {h[3]}</div></div>{!past && <span className="rounded-full bg-brand-50 text-brand-700 px-2.5 py-1 text-[10px] font-bold">Next</span>}</ACard>; })}</div>}
      </div>
      {pf && <PunchFlow empId={me.id} name={me.name} mode={pf} onClose={() => setPf(null)} onDone={(p) => { setPf(null); toast.success(`Punched ${pf} at ${p.t}`, { description: `${p.place} · ${p.dist} m from office` }); }} />}
      {view && <div onClick={() => setView(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-8"><img src={view} alt="Selfie" className="max-h-[70vh] rounded-2xl" /></div>}
      <Sheet open={apply} onClose={() => setApply(false)} title="Apply for leave">
        <div className="space-y-4">
          <AField label="Leave type"><div className="flex flex-wrap gap-2">{BAL.map(([n, l]) => <button key={n} onClick={() => setLf({ ...lf, type: n })} className={cn('rounded-xl px-3.5 py-2 text-xs font-semibold', lf.type === n ? 'border border-brand-600 bg-brand-50 text-brand-700' : 'border border-line text-body')}>{n} · {l}</button>)}</div></AField>
          <div className="grid grid-cols-2 gap-3"><AField label="From" error={lErr.from}><input type="date" min="2026-12-04" className={aInput} value={lf.from} onChange={(ev) => setLf({ ...lf, from: ev.target.value, to: lf.to || ev.target.value })} /></AField><AField label="To" error={lErr.to}><input type="date" min={lf.from || '2026-12-04'} className={aInput} value={lf.to} onChange={(ev) => setLf({ ...lf, to: ev.target.value })} /></AField></div>
          <label className="flex items-center justify-between rounded-2xl bg-soft p-3 text-[13px] font-bold">Half day<input type="checkbox" checked={lf.half} onChange={(ev) => setLf({ ...lf, half: ev.target.checked })} className="h-5 w-5 accent-[#0f5a44]" /></label>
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
  return <div className="mt-1 mt-1 font-mono text-[34px] font-bold tracking-tight">{t}</div>;
}
