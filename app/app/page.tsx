'use client';
import { Glyph, Tile, MoodIcon, IconPick } from '@/components/glyph';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { celebrate } from '@/lib/celebrate';
import { Bell, Award, Coins, Gift, Footprints, Link2, ChevronRight, Heart, MessageCircle, Sparkles, Clock, PartyPopper } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, cn } from '@/components/ui';
import { ACard, SectionTitle, useMe } from '@/components/app-ui';
import { useEngage } from '@/lib/engage';
import { useApp } from '@/lib/store';
import { PunchFlow } from '@/components/punch';
import { useAttendanceState } from '@/components/app-shell';
import { LogIn, LogOut, MapPin, CalendarDays, Wallet, Receipt, LifeBuoy, Plug } from 'lucide-react';
import { InfiniteFeed } from '@/components/engage/feed';
import { shiftWindow } from '@/lib/geo';

const MOODS = ['😣', '😕', '😐', '😊', '😍'];
const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };

export default function AppHome() {
  const me = useMe(); const e = useEngage(); const readAll = useApp((s) => s.readAll);
  const first = me.name.split(' ')[0];
  const st = useAttendanceState(me.id, me.shift, me.name); const [pf, setPf] = useState<null | 'in' | 'out'>(null);
  const bday = me.name === 'Riya Sen';
  const mood = e.moods.find((m) => m.by === me.name && m.date === '04 Dec');
  const W: Record<string, JSX.Element | null> = {
    Recognize: (
      <Link href="/app/recognize" key="r"><ACard className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><Award className="h-5 w-5" /></span><div className="flex-1"><div className="text-[15px] font-semibold text-ink">Who made your day?</div><div className="text-xs text-muted">Recognize a colleague in 20 seconds</div></div><ChevronRight className="h-5 w-5 text-muted" /></ACard></Link>
    ),
    'Mood check-in': (
      <ACard key="m"><div className="text-[14px] font-semibold">How are you feeling today?</div>
        {mood ? <div className="mt-2 flex items-center gap-2 text-[13px] text-body"><MoodIcon i={mood.mood - 1} />Thanks for checking in! Only team averages are shared.</div> : (
          <div className="mt-3 flex justify-between">{MOODS.map((m, i) => <motion.button key={m} whileTap={{ scale: 0.92 }} whileHover={{ y: -3 }} onClick={() => { e.set({ moods: [{ by: me.name, mood: i + 1, date: '04 Dec' }, ...e.moods] }); toast.success(i < 2 ? 'Thanks for sharing. Talk to someone if you need to' : 'Love that! Have a great day'); }} aria-label={`Mood ${i + 1}`}><MoodIcon i={i} className="h-9 w-9" /></motion.button>)}</div>)}
      </ACard>
    ),
    'Budget & points': (
      <div key="b" className="grid grid-cols-2 gap-3">
        <Link href="/app/recognize"><ACard className="h-full"><Coins className="h-5 w-5 text-brand-600" /><div className="mt-3 text-[22px] font-semibold">{(e.budgets[me.name] || 0).toLocaleString('en-IN')}</div><div className="text-xs text-muted">Points to give</div></ACard></Link>
        <Link href="/app/shop"><ACard className="h-full"><Gift className="h-5 w-5 text-gold" /><div className="mt-3 text-[22px] font-bold text-gold-grad">{(e.points[me.name] || 0).toLocaleString('en-IN')}</div><div className="text-xs text-muted">My points · Redeem →</div></ACard></Link>
      </div>
    ),
    Challenge: (
      <Link href="/app/challenges" key="c"><ACard className="relative overflow-hidden hero-dark text-white !ring-0">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute -right-2 bottom-1 opacity-30"><Glyph e="👟" className="h-16 w-16 text-gold" /></motion.div>
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-white/80"><Footprints className="h-4 w-4" />Challenge</div>
        <div className="mt-1 text-[17px] font-semibold">{e.challenge.name}</div>
        <div className="text-xs text-white/80">{e.challenge.joined.includes(me.name) ? `${(e.challenge.steps[me.name] || 0).toLocaleString('en-IN')} steps so far` : `Win ${e.challenge.prize} points · ends ${e.challenge.ends}`}</div>
      </ACard></Link>
    ),
    Celebrations: (
      <Link href="/app/celebrations" key="ce"><ACard className="flex items-center gap-3"><div className="flex -space-x-3"><Avatar name="Riya Sen" size={38} className="ring-2 ring-white" /><Avatar name="Arjun Mehta" size={38} className="ring-2 ring-white" /></div><div className="flex-1"><div className="text-[14px] font-semibold">2 celebrations today</div><div className="text-xs text-muted">Birthday and work anniversary</div></div><PartyPopper className="h-5 w-5 text-gold" /></ACard></Link>
    ),
    'Quick links': (
      <ACard key="q"><div className="mb-2 flex items-center justify-between"><div className="text-[14px] font-semibold">Quick links</div><Link href="/app/links" className="text-xs font-bold text-brand-600">All</Link></div>
        <div className="grid grid-cols-2 gap-2">{e.quickLinks.slice(0, 4).map((q) => <a key={q.id} href={q.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-xl bg-soft p-2.5 text-[12px] font-semibold"><Link2 className="h-4 w-4 text-brand-600" /><span className="truncate">{q.title}</span></a>)}</div>
      </ACard>
    ),
  };
  const { start, end } = shiftWindow(me.shift);
  const nowM = new Date().getHours() * 60 + new Date().getMinutes();
  const inM = st.today?.in ? toMin(st.today.in.t) : 0; const outM = st.today?.out ? toMin(st.today.out.t) : nowM;
  const worked = st.today?.in ? Math.max(0, outM - inM) : 0; const pct = Math.min(100, Math.round((worked / (end - start)) * 100));
  const hh = (m: number) => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;
  const ACT = [
    { l: 'Apply leave', h: '/app/time?tab=Leave', i: CalendarDays, c: 'bg-brand-50 text-brand-700', f: '/app/time' },
    { l: 'Payslip', h: '/app/wallet', i: Wallet, c: 'bg-gold-soft text-gold', f: '/app/wallet' },
    { l: 'Claim', h: '/app/wallet?claim=1', i: Receipt, c: 'bg-sky-50 text-sky-700', f: '/app/wallet' },
    { l: 'Recognize', h: '/app/recognize', i: Award, c: 'bg-brand-50 text-brand-700', f: '/app/recognize' },
    { l: 'Rewards', h: '/app/shop', i: Gift, c: 'bg-rose-50 text-rose-600', f: '/app/shop' },
    { l: 'Holidays', h: '/app/time?tab=Holidays', i: PartyPopper, c: 'bg-gold-soft text-gold', f: '/app/time' },
    { l: 'Help desk', h: '/app/helpdesk', i: LifeBuoy, c: 'bg-slate-100 text-slate-700', f: '/app/helpdesk' },
    { l: 'My apps', h: '/app/integrations', i: Plug, c: 'bg-sky-50 text-sky-700', f: '/app/integrations' },
  ].filter((a) => e.featEmp[a.f] !== false);
  const unread = !readAll;
  return (
    <div>
      <div className="hero-dark relative overflow-hidden px-5 pb-24 pt-4 text-white">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/[.04]" /><div className="pointer-events-none absolute -bottom-24 -left-10 h-48 w-48 rounded-full bg-brand-500/10" />
        <div className="relative flex items-center gap-3">
          <Link href="/app/profile" aria-label="Profile"><Avatar name={me.name} size={44} className="ring-2 ring-white/25" /></Link>
          <div className="min-w-0 flex-1"><div className="text-xs text-white/60">{greet()}</div><div className="truncate text-[20px] font-bold leading-tight tracking-tight">{first}</div></div>
          <Link href="/app/copilot" aria-label="Copilot" className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 transition active:scale-95"><Sparkles className="h-[18px] w-[18px]" /></Link>
          <Link href="/app/notifications" aria-label="Notifications" className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 transition active:scale-95"><Bell className="h-[18px] w-[18px]" />{unread && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-gold ring-2 ring-[#0d3b2e]" />}</Link>
        </div>
        <div className="relative mt-5 flex items-end justify-between">
          <div><div className="text-[11px] font-semibold uppercase tracking-wider text-white/50">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}</div><div className="mt-0.5 font-mono text-[30px] font-bold leading-none tracking-tight"><Clock2 /></div></div>
          <div className="text-right text-[11px] text-white/60"><div>Shift</div><div className="text-[13px] font-semibold text-white">{me.shift.replace(/^[A-Za-z]+\s*/, '')}</div></div>
        </div>
      </div>

      <div className="relative -mt-16 space-y-4 px-4">
        {e.featEmp['/app/time'] !== false && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="overflow-hidden rounded-3xl border border-line bg-white shadow-pop">
            <div className="flex items-center gap-3.5 p-4">
              <div className="relative h-14 w-14 shrink-0">
                <svg viewBox="0 0 56 56" className="absolute inset-0 -rotate-90"><circle cx="28" cy="28" r="25" fill="none" strokeWidth="4" className="stroke-soft" /><motion.circle cx="28" cy="28" r="25" fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-brand-600" strokeDasharray={157} initial={{ strokeDashoffset: 157 }} animate={{ strokeDashoffset: 157 - (157 * pct) / 100 }} transition={{ duration: 0.9 }} /></svg>
                {st.today?.in?.photo ? <img src={st.today.in.photo} alt="Your punch-in selfie" className="absolute inset-[6px] h-11 w-11 rounded-full object-cover" /> : <span className="absolute inset-[6px] flex items-center justify-center rounded-full bg-soft text-brand-700"><Clock className="h-5 w-5" /></span>}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[15px] font-semibold text-ink">{st.today?.out ? 'Day complete' : st.today?.in ? `Working · ${hh(worked)}` : st.onLeave ? 'On leave today' : st.holiday ? `Holiday · ${st.holiday[2]}` : 'Not punched in yet'}</div>
                <div className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted"><MapPin className="h-3 w-3 shrink-0" />{st.today?.in ? st.today.in.place : 'Selfie + GPS at the office'}</div>
              </div>
              {st.today?.in && <span className={cn('rounded-full px-2.5 py-1 text-[11px] font-semibold', st.today.out ? 'bg-soft text-body' : 'bg-brand-50 text-brand-700')}>{st.today.out ? 'Done' : 'In office'}</span>}
            </div>
            <div className="grid grid-cols-3 divide-x divide-line border-t border-line text-center">
              {[['In', st.today?.in?.t || '--:--'], ['Out', st.today?.out?.t || '--:--'], ['Hours', st.today?.in ? hh(worked) : '--']].map(([l, v]) => <div key={l} className="py-2.5"><div className="text-[11px] text-muted">{l}</div><div className="text-[13px] font-semibold text-ink">{v}</div></div>)}
            </div>
            {!st.today?.out && !st.onLeave && <div className="p-3 pt-0"><button onClick={() => setPf(st.today?.in ? 'out' : 'in')} className={cn('flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-[15px] font-semibold transition active:scale-[.98]', st.today?.in ? 'border border-line bg-white text-ink' : 'bg-brand-700 text-white shadow-[0_8px_20px_-8px_rgba(15,90,68,.6)]')}>{st.today?.in ? <><LogOut className="h-[18px] w-[18px]" />Punch out</> : <><LogIn className="h-[18px] w-[18px]" />Punch in</>}</button></div>}
          </motion.div>
        )}

        <div className="grid grid-cols-3 gap-2.5">
          {[[CalendarDays, 'Leave left', '21.5 days', '/app/time?tab=Leave'], [Coins, 'My points', (e.points[me.name] || 0).toLocaleString('en-IN'), '/app/shop'], [Wallet, 'Next payday', 'In 27 days', '/app/wallet']].map(([I, l, v, h]: any, i) => (
            <Link key={l} href={h}><motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.04 }} className="h-full rounded-2xl border border-line bg-white p-3"><I className={cn('h-4 w-4', i === 1 ? 'text-gold' : 'text-brand-700')} /><div className={cn('mt-2 truncate text-[15px] font-bold', i === 1 ? 'text-gold-grad' : 'text-ink')}>{v}</div><div className="text-[11px] text-muted">{l}</div></motion.div></Link>))}
        </div>

        <div className="rounded-3xl border border-line bg-white p-3">
          <div className="grid grid-cols-4 gap-y-3">{ACT.map((a, i) => (
            <Link key={a.l} href={a.h}><motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.08 + i * 0.025 }} whileTap={{ scale: 0.92 }} className="flex flex-col items-center gap-1.5">
              <span className={cn('flex h-12 w-12 items-center justify-center rounded-2xl', a.c)}><a.i className="h-[22px] w-[22px]" /></span>
              <span className="text-center text-[11px] font-semibold leading-tight text-ink">{a.l}</span>
            </motion.div></Link>))}</div>
        </div>

        {bday && (
          <motion.button onClick={() => celebrate()} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex w-full items-center gap-3 rounded-2xl border border-gold/30 bg-gold-soft p-4 text-left">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-gold"><Glyph e="🎂" className="h-6 w-6" /></span>
            <div className="flex-1"><div className="text-[14px] font-semibold text-ink">Happy birthday, {first}!</div><div className="text-xs text-body">The team sent you 1,000 points. Tap to celebrate</div></div>
          </motion.button>
        )}

        <div className="space-y-3">{e.settings.home.filter((w) => ['Mood check-in', 'Celebrations'].includes(w) && e.settings.homeOn[w] && e.featEmp[({ Challenge: '/app/challenges', Celebrations: '/app/celebrations', 'Quick links': '/app/links', 'Budget & points': '/app/shop' } as Record<string, string>)[w] || ''] !== false).map((w, i) => <motion.div key={w} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 + i * 0.04 }}>{W[w]}</motion.div>)}</div>

        {e.featEmp['/app/feed'] !== false && (
          <section className="pb-4 pt-2">
            <div className="mb-3 flex items-end justify-between"><div><div className="text-[17px] font-bold text-ink">Recognition feed</div><div className="text-xs text-muted">Wins from across the company</div></div>{e.featEmp['/app/recognize'] !== false && <Link href="/app/recognize" className="flex items-center gap-1.5 rounded-xl bg-brand-700 px-3 py-2 text-xs font-semibold text-white"><Award className="h-3.5 w-3.5" />Recognize</Link>}</div>
            <InfiniteFeed me={me.name} step={4} />
          </section>
        )}
      </div>
      {pf && <PunchFlow empId={me.id} name={me.name} mode={pf} onClose={() => setPf(null)} onDone={(p) => { setPf(null); toast.success(`Punched ${pf} at ${p.t}`); }} />}
    </div>
  );
}

function toMin(t: string) { const m = t.match(/(\d{1,2}):(\d{2})\s*(am|pm)?/i); if (!m) return 0; let h = +m[1] % 12; if ((m[3] || '').toLowerCase() === 'pm') h += 12; if (!m[3] && +m[1] === 12) h = 12; return h * 60 + +m[2]; }
function Clock2() { const [t, setT] = useState(''); useEffect(() => { const f = () => setT(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })); f(); const i = setInterval(f, 15000); return () => clearInterval(i); }, []); return <>{t}</>; }
