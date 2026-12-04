'use client';
import { Glyph, Tile, MoodIcon, IconPick } from '@/components/glyph';
import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { celebrate } from '@/lib/celebrate';
import { Bell, Award, Coins, Gift, Footprints, Link2, ChevronRight, Heart, MessageCircle, Sparkles, Clock, PartyPopper } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, cn } from '@/components/ui';
import { ACard, SectionTitle, useMe } from '@/components/app-ui';
import { useEngage } from '@/lib/engage';
import { useApp } from '@/lib/store';
import { MiniFeed } from '@/components/app-feed';
import { ThemeToggle } from '@/components/theme-toggle';
import { PunchFlow } from '@/components/punch';
import { useAttendanceState } from '@/components/app-shell';
import { LogIn, LogOut, MapPin, CalendarDays, Wallet, Receipt, FileText } from 'lucide-react';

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
  const feed = e.feed.filter((f) => !f.status || f.status === 'Live').slice(0, 6);
  return (
    <div className="px-4 pt-3">
      <div className="mb-4 flex items-center gap-3 px-1">
        <Link href="/app/profile"><Avatar name={me.name} size={46} className="ring-2 ring-brand-100" /></Link>
        <div className="flex-1"><div className="text-xs font-semibold text-muted">{greet()}</div><div className="text-[22px] font-semibold leading-tight tracking-tight text-ink">{first}</div></div>
        <ThemeToggle className="!h-11 !w-11 !rounded-xl" />
        <Link href="/app/copilot" aria-label="Copilot" className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-white"><Sparkles className="h-5 w-5 text-brand-700" /></Link>
        <Link href="/app/notifications" aria-label="Notifications" className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-white"><Bell className="h-5 w-5" />{!readAll && <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-coral" />}</Link>
      </div>
      {bday && (
        <motion.button onClick={() => celebrate()} initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative mb-4 w-full overflow-hidden rounded-2xl hero-dark p-5 text-left text-white">
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute right-4 top-4 text-gold"><Glyph e="🎂" className="h-10 w-10" /></motion.span>
          <div className="text-xs font-bold uppercase tracking-widest text-white/80">Today is your day</div><div className="mt-1 text-[22px] font-semibold">Happy birthday, {first}!</div><div className="text-xs text-white/85">The team sent you 1,000 points. Tap to celebrate</div>
        </motion.button>
      )}
      {e.featEmp['/app/time'] !== false && <ACard className="mb-4 !p-0 overflow-hidden">
        <div className="flex items-center gap-3 p-4">
          {st.today?.in?.photo ? <img src={st.today.in.photo} alt="Punch-in selfie" className="h-12 w-12 rounded-xl object-cover ring-2 ring-brand-100" /> : <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-soft text-brand-700"><Clock className="h-5 w-5" /></span>}
          <div className="min-w-0 flex-1"><div className="text-[15px] font-semibold text-ink">{st.today?.out ? 'Day complete' : st.today?.in ? `Working since ${st.today.in.t}` : st.onLeave ? 'You are on leave today' : st.holiday ? `Holiday · ${st.holiday[2]}` : 'Not punched in yet'}</div>
            <div className="flex items-center gap-1 truncate text-xs text-muted"><MapPin className="h-3 w-3 shrink-0" />{st.today?.in ? `${st.today.in.place} · ${st.today.in.dist} m from office` : `${me.shift}`}</div></div>
        </div>
        <div className="grid grid-cols-2 border-t border-line text-center text-xs">
          <div className="border-r border-line p-2.5"><div className="text-muted">In</div><b className="text-ink">{st.today?.in?.t || '--:--'}</b></div>
          <div className="p-2.5"><div className="text-muted">Out</div><b className="text-ink">{st.today?.out?.t || '--:--'}</b></div>
        </div>
        {!st.today?.out && !st.onLeave && <button onClick={() => setPf(st.today?.in ? 'out' : 'in')} className={cn('flex w-full items-center justify-center gap-2 py-3 text-[14px] font-semibold', st.today?.in ? 'bg-soft text-ink' : 'bg-brand-700 text-white')}>{st.today?.in ? <><LogOut className="h-4 w-4" />Punch out</> : <><LogIn className="h-4 w-4" />Punch in</>}</button>}
      </ACard>}
      <div className="mb-4 grid grid-cols-4 gap-2">{[[CalendarDays, 'Leave', '/app/time?tab=Leave'], [Wallet, 'Payslip', '/app/wallet'], [Receipt, 'Claims', '/app/helpdesk'], [FileText, 'Policies', '/app/policies']].map(([I, l, h]: any) => <Link key={l} href={h} className="flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-white py-3 text-[11.5px] font-semibold text-ink"><I className="h-5 w-5 text-brand-700" />{l}</Link>)}</div>
      <div className="space-y-3">{e.settings.home.filter((w) => e.settings.homeOn[w] && e.featEmp[({ Recognize: '/app/recognize', Challenge: '/app/challenges', Celebrations: '/app/celebrations', 'Quick links': '/app/links', 'Budget & points': '/app/shop' } as Record<string, string>)[w] || ''] !== false).map((w, i) => <motion.div key={w} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>{W[w]}</motion.div>)}</div>
      {e.featEmp['/app/feed'] !== false && <><SectionTitle action={<Link href="/app/feed" className="text-xs font-bold text-brand-600">See all</Link>}>Company feed</SectionTitle>
      <div className="space-y-3">{feed.map((f) => <MiniFeed key={f.id} id={f.id} me={me.name} />)}</div></>}
      {pf && <PunchFlow empId={me.id} name={me.name} mode={pf} onClose={() => setPf(null)} onDone={(p) => { setPf(null); toast.success(`Punched ${pf} at ${p.t}`); }} />}
    </div>
  );
}
