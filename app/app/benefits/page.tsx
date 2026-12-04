'use client';
import { Glyph, Tile, MoodIcon, IconPick } from '@/components/glyph';
import { toast } from 'sonner';
import { cn } from '@/components/ui';
import { AppHeader, ACard, useMe } from '@/components/app-ui';
import { useEngage } from '@/lib/engage';
export default function Benefits() {
  const me = useMe(); const e = useEngage();
  const cats = Array.from(new Set(e.benefits.map((b) => b.cat)));
  return (<div><AppHeader title="Benefits" sub={`${e.benefits.filter((b) => b.enrolled.includes(me.name)).length} active for you`} back="/app/menu" /><div className="px-4">
    {cats.map((c) => <div key={c} className="mb-5"><div className="mb-2 px-1 text-[12px] font-bold uppercase text-muted">{c}</div><div className="space-y-2">{e.benefits.filter((b) => b.cat === c).map((b) => { const on = b.enrolled.includes(me.name); return (
      <ACard key={b.id} className="flex items-center gap-3"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gold-soft text-gold"><Glyph e={b.emoji} className="h-6 w-6" /></span><div className="min-w-0 flex-1"><div className="text-[14px] font-bold">{b.name}</div><div className="text-[11px] text-muted">{b.desc}</div><div className="mt-0.5 text-[11px] font-bold text-brand-600">{b.value}</div></div>
        <button onClick={() => { e.set({ benefits: e.benefits.map((x) => (x.id === b.id ? { ...x, enrolled: on ? x.enrolled.filter((y) => y !== me.name) : [...x.enrolled, me.name] } : x)) }); toast.success(on ? `Left ${b.name}` : `Enrolled in ${b.name}`); }} className={cn('shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold', on ? 'bg-brand-50 text-brand-700 ring-1 ring-brand-200' : 'bg-brand-700 text-white')}>{on ? 'Enrolled' : 'Enrol'}</button></ACard>); })}</div></div>)}
  </div></div>);
}
