'use client';
import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { LogOut, Search, ChevronRight, Moon, Sun, Crown } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, cn } from '@/components/ui';
import { useMe } from '@/components/app-ui';
import { ResetDemo } from '@/components/app-shell';
import { SyncBadge } from '@/components/sync-badge';
import { useSession } from '@/lib/session';
import { useEngage } from '@/lib/engage';
import { useTheme } from '@/lib/theme';
import { APP_FEATURES } from '@/lib/features';
import { missing } from '@/lib/plans';

const TONE: Record<string, string> = { Work: 'bg-brand-50 text-brand-700', Social: 'bg-sky-50 text-sky-700', Rewards: 'bg-gold-soft text-gold', 'Wellbeing & growth': 'bg-rose-50 text-rose-600', Account: 'bg-slate-100 text-slate-700' };

export default function Menu() {
  const me = useMe(); const out = useSession((s) => s.empLogout); const feat = useEngage((e) => e.featEmp); const pts = useEngage((e) => e.points[me.name] || 0); const sub = useEngage((e) => e.sub);
  const th = useTheme(); const dark = th.app === 'dark';
  const [q, setQ] = useState(''); const [bye, setBye] = useState(false);
  const G = APP_FEATURES.map((g) => ({ ...g, items: g.items.filter((i) => feat[i.href] !== false && i.name.toLowerCase().includes(q.toLowerCase())) })).filter((g) => g.items.length);
  return (
    <div>
      <div className="hero-dark px-5 pb-20 pt-5 text-white">
        <div className="text-[20px] font-bold tracking-tight">Everything</div>
        <Link href="/app/profile" className="mt-4 flex items-center gap-3">
          <Avatar name={me.name} size={52} className="ring-2 ring-white/20" />
          <div className="min-w-0 flex-1"><div className="truncate text-[17px] font-semibold">{me.name}</div><div className="truncate text-xs text-white/60">{me.role} · {me.id}</div></div>
          <span className="flex items-center gap-1 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold">Profile<ChevronRight className="h-3.5 w-3.5" /></span>
        </Link>
      </div>
      <div className="relative -mt-12 space-y-4 px-4 pb-6">
        <div className="rounded-2xl border border-line bg-white p-1.5 shadow-pop"><div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /><input value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="Search features" className="h-11 w-full rounded-xl bg-transparent pl-10 pr-3 text-[14px] text-ink outline-none placeholder:text-muted" /></div></div>
        <div className="grid grid-cols-2 gap-2.5">
          <Link href="/app/shop" className="rounded-2xl border border-line bg-white p-3.5"><div className="text-[11px] text-muted">My points</div><div className="text-[18px] font-bold text-gold-grad">{pts.toLocaleString('en-IN')}</div></Link>
          <button onClick={() => th.setApp(dark ? 'light' : 'dark')} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3.5 text-left"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-soft text-ink">{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</span><div><div className="text-[11px] text-muted">Appearance</div><div className="text-[13px] font-semibold text-ink">{dark ? 'Dark' : 'Light'}</div></div></button>
        </div>
        {G.map(({ sec, items }, gi) => (
          <section key={sec}>
            <div className="mb-2 px-1 text-[12px] font-semibold text-muted">{sec}</div>
            <div className="grid grid-cols-4 gap-y-4 rounded-3xl border border-line bg-white px-2 py-4">{items.map(({ icon: I, name, href }, i) => (
              <Link key={name} href={href}><motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: gi * 0.04 + i * 0.015 }} whileTap={{ scale: 0.92 }} className="flex flex-col items-center gap-1.5">
                <span className={cn('relative flex h-12 w-12 items-center justify-center rounded-2xl', TONE[sec] || 'bg-soft text-ink')}><I className="h-[22px] w-[22px]" />{missing(sub, href) && <Crown className="pointer-events-none absolute -right-1 -top-1 h-4 w-4 rounded-full bg-white p-0.5 text-gold shadow-sm" />}</span>
                <span className="px-0.5 text-center text-[11px] font-semibold leading-tight text-ink">{name}</span>
              </motion.div></Link>))}</div>
          </section>))}
        {!G.length && <div className="rounded-2xl border border-dashed border-line p-8 text-center text-sm text-muted">Nothing matches &ldquo;{q}&rdquo;</div>}
        {bye ? <div className="grid grid-cols-2 gap-2"><button onClick={() => setBye(false)} className="h-12 rounded-2xl border border-line bg-white text-sm font-semibold text-ink">Stay</button><button onClick={() => { out(); toast('Signed out'); }} className="h-12 rounded-2xl bg-red-600 text-sm font-semibold text-white">Sign out</button></div>
          : <button onClick={() => setBye(true)} className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-line bg-white text-sm font-semibold text-red-600"><LogOut className="h-4 w-4" />Sign out</button>}
        <div className="flex justify-center"><SyncBadge /></div>
        <ResetDemo />
        <div className="text-center text-[11px] text-muted">Engage · version 1.5.0</div>
      </div>
    </div>
  );
}
