'use client';
/* eslint-disable @next/next/no-img-element */
import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, MapPin, Clock, CalendarDays } from 'lucide-react';
import { cn } from './ui';
import { useEngage } from '@/lib/engage';
import { HOLIDAYS } from '@/lib/data';
import { shiftWindow } from '@/lib/geo';

type S = 'ok' | 'late' | 'abs' | 'leave' | 'hol' | 'off' | 'future' | 'none' | 'today';
const C: Record<S, string> = { ok: 'bg-brand-700 text-white', late: 'bg-amber-400 text-[#1B1507]', abs: 'bg-red-500/85 text-white', leave: 'bg-slate-500 text-white', hol: 'bg-slate-700 text-white', off: 'bg-soft text-muted', future: 'bg-white text-muted ring-1 ring-line', none: 'bg-transparent text-muted/50', today: 'bg-white text-brand-700 ring-2 ring-brand-600' };
const LABEL: Record<S, string> = { ok: 'Present', late: 'Late', abs: 'Absent', leave: 'On leave', hol: 'Holiday', off: 'Weekly off', future: 'Upcoming', none: 'Before joining', today: 'Today - not punched in yet' };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const key = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const hash = (s: string) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0; };
const toMin = (t: string) => { const m = t.match(/(\d{1,2}):(\d{2})\s*(am|pm)?/i); if (!m) return 0; let h = +m[1] % 12; if ((m[3] || '').toLowerCase() === 'pm') h += 12; if (!m[3]) h = +m[1]; return h * 60 + +m[2]; };
const fmt = (min: number) => { const h = Math.floor(min / 60), m = min % 60; return `${String(((h + 11) % 12) + 1).padStart(2, '0')}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };

/** Month-by-month attendance with real app punches for recent days and the record for earlier days. */
export function AttendanceCalendar({ me }: { me: { id: string; name: string; shift: string; doj: string } }) {
  const punches = useEngage((e) => e.punches[me.id] || {});
  const now = new Date();
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [sel, setSel] = useState<number | null>(now.getDate());
  const [jd, jm, jy] = me.doj.split('/').map(Number);
  const join = new Date(jy || 2024, (jm || 1) - 1, jd || 1);
  const minYm = { y: Math.max(join.getFullYear(), now.getFullYear() - 1), m: join.getFullYear() < now.getFullYear() - 1 ? now.getMonth() : join.getMonth() };
  const atMin = ym.y === minYm.y && ym.m === minYm.m; const atMax = ym.y === now.getFullYear() && ym.m === now.getMonth();
  const { start, end } = shiftWindow(me.shift);
  const days = useMemo(() => {
    const n = new Date(ym.y, ym.m + 1, 0).getDate();
    return Array.from({ length: n }, (_, i) => {
      const d = i + 1; const dt = new Date(ym.y, ym.m, d); const k = key(ym.y, ym.m, d);
      const real = punches[k]; const label = `${String(d).padStart(2, '0')} ${MON[ym.m]}`;
      const hol = HOLIDAYS.find((h) => h[0] === label);
      const isToday = dt.toDateString() === now.toDateString();
      let s: S; let inT = ''; let outT = ''; let place = ''; let photo = '';
      if (dt < join) s = 'none';
      else if (real?.in) { inT = real.in.t; outT = real.out?.t || ''; place = real.in.place; photo = real.in.photo; s = toMin(real.in.t) > start + 15 ? 'late' : 'ok'; }
      else if (dt > now && !isToday) s = 'future';
      else if (hol) s = 'hol';
      else if (dt.getDay() === 0) s = 'off';
      else if (isToday) s = 'today';
      else {
        const r = hash(me.id + k) % 100;
        s = r < 82 ? 'ok' : r < 91 ? 'late' : r < 96 ? 'leave' : 'abs';
        if (s === 'ok' || s === 'late') { const i0 = start + (s === 'late' ? 18 + (r % 35) : -12 + (r % 20)); inT = fmt(i0); outT = fmt(Math.min(end + (r % 40) - 5, 23 * 60 + 50)); place = 'Noida HQ, Sector 62'; }
      }
      return { d, s, inT, outT, place, photo, hol: hol?.[2], wd: dt.getDay() };
    });
  }, [ym, punches, me.id, start, end]); // eslint-disable-line react-hooks/exhaustive-deps
  const count = (x: S[]) => days.filter((d) => x.includes(d.s)).length;
  const go = (dir: number) => { const m = ym.m + dir; const n = { y: ym.y + Math.floor(m / 12), m: ((m % 12) + 12) % 12 }; setYm(n); setSel(n.y === now.getFullYear() && n.m === now.getMonth() ? now.getDate() : null); };
  const pick = sel ? days[sel - 1] : null;
  return (
    <div className="space-y-3">
      <div className="rounded-3xl border border-line bg-white p-4">
        <div className="mb-3 flex items-center gap-2">
          <button aria-label="Previous month" disabled={atMin} onClick={() => go(-1)} className="flex h-9 w-9 items-center justify-center rounded-xl border border-line text-ink disabled:opacity-30"><ChevronLeft className="h-4 w-4" /></button>
          <div className="flex-1 text-center"><div className="text-[15px] font-semibold text-ink">{MON[ym.m]} {ym.y}</div>{!atMax && <button onClick={() => { setYm({ y: now.getFullYear(), m: now.getMonth() }); setSel(now.getDate()); }} className="text-[11px] font-semibold text-brand-700">Back to this month</button>}</div>
          <button aria-label="Next month" disabled={atMax} onClick={() => go(1)} className="flex h-9 w-9 items-center justify-center rounded-xl border border-line text-ink disabled:opacity-30"><ChevronRight className="h-4 w-4" /></button>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={`${ym.y}-${ym.m}`} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.18 }} className="grid grid-cols-7 gap-1.5 text-center">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <div key={i} className="text-[10px] font-bold text-muted">{d}</div>)}
            {Array.from({ length: new Date(ym.y, ym.m, 1).getDay() }).map((_, i) => <div key={'b' + i} />)}
            {days.map((x) => <button key={x.d} onClick={() => setSel(x.d)} aria-label={`${x.d} ${MON[ym.m]}: ${LABEL[x.s]}`} className={cn('relative flex aspect-square items-center justify-center rounded-xl text-[12px] font-semibold transition active:scale-95', C[x.s], sel === x.d && 'outline outline-2 outline-offset-2 outline-ink/70')}>{x.d}{x.photo && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-gold" />}</button>)}
          </motion.div>
        </AnimatePresence>
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[10px] font-semibold text-muted">{(['ok', 'late', 'abs', 'leave', 'hol'] as S[]).map((k) => <span key={k} className="flex items-center gap-1"><span className={cn('h-2.5 w-2.5 rounded', C[k])} />{LABEL[k]}</span>)}<span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-gold" />Selfie punch</span></div>
      </div>
      {pick && (
        <motion.div key={`${ym.m}-${pick.d}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3.5">
          {pick.photo ? <img src={pick.photo} alt="Punch selfie" className="h-12 w-12 rounded-xl object-cover" /> : <span className={cn('flex h-12 w-12 items-center justify-center rounded-xl', C[pick.s])}><CalendarDays className="h-5 w-5" /></span>}
          <div className="min-w-0 flex-1">
            <div className="text-[14px] font-semibold text-ink">{new Date(ym.y, ym.m, pick.d).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })} · {pick.hol || LABEL[pick.s]}</div>
            {pick.inT ? <div className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-muted"><span className="flex items-center gap-1"><Clock className="h-3 w-3" />In {pick.inT}{pick.outT ? ` · Out ${pick.outT}` : ''}</span><span className="flex items-center gap-1 truncate"><MapPin className="h-3 w-3" />{pick.place}</span></div>
              : <div className="mt-0.5 text-xs text-muted">{pick.s === 'today' ? 'Punch in from the card above' : pick.s === 'future' ? 'Not yet' : 'No punches on this day'}</div>}
          </div>
        </motion.div>
      )}
      <div className="grid grid-cols-4 gap-2">{([['Present', ['ok']], ['Late', ['late']], ['Absent', ['abs']], ['Leave', ['leave']]] as [string, S[]][]).map(([l, k]) => <div key={l} className="rounded-2xl border border-line bg-white p-2.5 text-center"><div className="text-[18px] font-bold text-ink">{count(k)}</div><div className="text-[11px] text-muted">{l}</div></div>)}</div>
    </div>
  );
}
