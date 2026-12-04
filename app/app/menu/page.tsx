'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Users2, BookUser, Trophy, Cake, ClipboardList, Footprints, HeartHandshake, Gamepad2, Link2, Sparkles, Bell, User, LifeBuoy, Megaphone, Vote, ShoppingBag, Gift, Ticket, TrendingUp, Rss, LogOut, Award } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar } from '@/components/ui';
import { AppHeader, ACard, useMe } from '@/components/app-ui';
import { useSession } from '@/lib/session';
import { useEngage } from '@/lib/engage';
import { APP_FEATURES } from '@/lib/features';

export default function Menu() {
  const me = useMe(); const out = useSession((s) => s.empLogout); const feat = useEngage((e) => e.featEmp);
  const G = APP_FEATURES.map((g) => ({ ...g, items: g.items.filter((i) => feat[i.href] !== false) })).filter((g) => g.items.length);
  return (
    <div><AppHeader title="Everything" />
      <div className="px-4">
        <Link href="/app/profile"><ACard className="mb-4 flex items-center gap-3"><Avatar name={me.name} size={50} /><div className="flex-1"><div className="text-[16px] font-extrabold">{me.name}</div><div className="text-xs text-muted">{me.role} · {me.id}</div></div><span className="rounded-full bg-soft px-3 py-1.5 text-xs font-bold">View</span></ACard></Link>
        {G.map(({ sec, items }, gi) => (
          <div key={sec} className="mb-5"><div className="mb-2 px-1 text-[12px] font-extrabold uppercase tracking-wide text-muted">{sec}</div>
            <div className="grid grid-cols-3 gap-2.5">{items.map(({ icon: I, name: t, href: h, color: c }, i) => <Link key={t} href={h}><motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: gi * 0.05 + i * 0.02 }} whileTap={{ scale: 0.92 }} className="flex flex-col items-center gap-2 rounded-[22px] bg-white py-4 ring-1 ring-black/[.04]"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-soft text-brand-600 ring-1 ring-line"><I className="h-5 w-5" strokeWidth={1.75} /></span><span className="text-[11px] font-bold">{t}</span></motion.div></Link>)}</div></div>))}
        <button onClick={() => { out(); toast('Signed out'); }} className="mb-4 flex w-full items-center justify-center gap-2 rounded-full bg-white py-3.5 text-sm font-bold text-red-600 ring-1 ring-black/5"><LogOut className="h-4 w-4" />Sign out</button>
      </div>
    </div>
  );
}
