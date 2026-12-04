'use client';
import { Glyph, Tile, MoodIcon, IconPick } from '@/components/glyph';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, MessageCircle } from 'lucide-react';
import { Avatar, cn } from '@/components/ui';
import { ACard } from '@/components/app-ui';
import { useEngage } from '@/lib/engage';
import { MEDIA } from '@/components/engage/feed';

export function MiniFeed({ id, me }: { id: string; me: string }) {
  const e = useEngage(); const f = e.feed.find((x) => x.id === id)!;
  const [c, setC] = useState(''); const [open, setOpen] = useState(false);
  if (!f) return null;
  const total = f.poll?.reduce((a, o) => a + o.votes.length, 0) || 0; const mine = f.poll?.findIndex((o) => o.votes.includes(me)) ?? -1;
  return (
    <ACard>
      <div className="flex items-center gap-2.5"><Avatar name={f.by === 'Budgetree HR' ? 'Budgetree' : f.by} size={34} /><div className="min-w-0 flex-1 text-[13px]"><b>{f.by}</b>{f.kind === 'recognition' && <> → <b>{f.to?.join(', ')}</b></>}<div className="text-[11px] text-muted">{f.time}</div></div></div>
      {f.kind === 'recognition' && <div className="mt-3 flex items-center gap-3 rounded-2xl bg-brand-700 p-3 text-white"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-gold"><Glyph e={e.awards.find((a) => a.name === f.award)?.emoji || '🏆'} className="h-6 w-6" /></span><div><div className="font-bold">{f.award}</div><div className="text-[11px] text-gold">{f.value} · +{f.points} pts</div></div></div>}
      <p className="mt-2.5 text-[13px] leading-relaxed text-body">{f.text}</p>
      {f.kind === 'media' && f.media && <div className={cn('mt-3 h-36 rounded-2xl bg-gradient-to-br', MEDIA[f.media] || MEDIA.team)} />}
      {f.poll && <div className="mt-3 space-y-1.5">{f.poll.map((o, i) => { const pc = total ? Math.round((o.votes.length / total) * 100) : 0; return <button key={i} onClick={() => e.vote(f.id, i, me)} className={cn('relative w-full overflow-hidden rounded-2xl border p-2.5 text-left text-[13px] font-bold', mine === i ? 'border-gold' : 'border-black/10')}><motion.span className="absolute inset-y-0 left-0 bg-gold-soft" animate={{ width: `${mine >= 0 ? pc : 0}%` }} /><span className="relative flex justify-between">{o.t}{mine >= 0 && <span>{pc}%</span>}</span></button>; })}</div>}
      <div className="mt-3 flex items-center gap-4 text-[13px] font-bold text-muted">
        <motion.button whileTap={{ scale: 0.92 }} onClick={() => e.like(f.id, me)} className={cn('flex items-center gap-1', f.likes.includes(me) && 'text-rose-500')}><Heart className={cn('h-[18px] w-[18px]', f.likes.includes(me) && 'fill-rose-500')} />{f.likes.length}</motion.button>
        <button onClick={() => setOpen(!open)} className="flex items-center gap-1"><MessageCircle className="h-[18px] w-[18px]" />{f.comments.length}</button>
      </div>
      {open && <div className="mt-3 space-y-2">{f.comments.map((x, i) => <div key={i} className="rounded-2xl bg-soft px-3 py-2 text-[12px]"><b>{x.by}</b> {x.text}</div>)}
        <form onSubmit={(ev) => { ev.preventDefault(); if (!c.trim()) return; e.comment(f.id, me, c.trim().slice(0, 300)); setC(''); }} className="flex gap-2"><input value={c} onChange={(ev) => setC(ev.target.value)} placeholder="Add a comment" className="h-10 flex-1 rounded-full bg-soft px-4 text-[13px] outline-none" /><button className="rounded-full bg-brand-700 px-4 text-xs font-bold text-white">Send</button></form></div>}
    </ACard>
  );
}
