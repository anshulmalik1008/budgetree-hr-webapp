'use client';
import { Glyph, Tile, MoodIcon, IconPick } from '@/components/glyph';
import { useState } from 'react';
import { celebrate } from '@/lib/celebrate';
import { toast } from 'sonner';
import { Avatar, cn } from '@/components/ui';
import { AppHeader, ACard, Sheet, ABtn, aInput, SectionTitle, useMe } from '@/components/app-ui';
import { useEngage } from '@/lib/engage';

const EV = [['Riya Sen', 'Birthday', 'Today', '🎂'], ['Arjun Mehta', '3 year work anniversary', 'Today', '🎉'], ['Meera Iyer', 'Birthday', '05 Dec', '🎂'], ['Kabir Sethi', '5 year work anniversary', '10 Dec', '🏅'], ['Sara Khan', 'Birthday', '18 Dec', '🎂'], ['Dev Sharma', '1 year work anniversary', '23 Dec', '🎉']];
export default function Celebrations() {
  const me = useMe(); const e = useEngage();
  const [w, setW] = useState<string[] | null>(null); const [msg, setMsg] = useState(''); const [err, setErr] = useState('');
  return (<div><AppHeader title="Celebrations" back="/app/menu" />
    <div className="px-4"><SectionTitle>Today</SectionTitle>
      <div className="space-y-3">{EV.filter((x) => x[2] === 'Today').map(([n, k, , em]) => { const self = n === me.name; const done = e.wished.includes(n); return (
        <div key={n} className="relative overflow-hidden rounded-[26px] hero-gold p-5 text-white"><span className="absolute right-4 top-4 text-gold"><Glyph e={em} className="h-10 w-10" /></span><Avatar name={n} size={52} className="ring-4 ring-white/30" /><div className="mt-2 text-lg font-extrabold">{self ? 'It’s you!' : n}</div><div className="text-xs text-white/85">{k}</div>
          {!self && <button disabled={done} onClick={() => { setErr(''); setMsg(k === 'Birthday' ? `Happy birthday ${n.split(' ')[0]}!` : `Congrats on the milestone, ${n.split(' ')[0]}!`); setW([n, k]); }} className="mt-3 rounded-full bg-gold px-4 py-2 text-xs font-extrabold disabled:opacity-60">{done ? 'Wished ✓' : 'Send wishes'}</button>}</div>); })}</div>
      <SectionTitle>Coming up</SectionTitle>
      <div className="space-y-2">{EV.filter((x) => x[2] !== 'Today').map(([n, k, d, em]) => <ACard key={n} className="flex items-center gap-3 !p-3"><Avatar name={n} size={42} /><div className="flex-1"><div className="text-[13px] font-extrabold">{n}</div><div className="text-xs text-muted">{k}</div></div><Glyph e={em} className="h-5 w-5 text-gold" /><span className="rounded-full bg-soft px-2.5 py-1 text-[11px] font-bold">{d}</span></ACard>)}</div>
    </div>
    <Sheet open={!!w} onClose={() => setW(null)} title={`Wish ${w?.[0] || ''}`}><div className="space-y-3"><textarea rows={3} className={cn(aInput, 'h-auto py-3')} value={msg} onChange={(ev) => setMsg(ev.target.value.slice(0, 200))} />{err && <div className="text-xs font-semibold text-red-600">{err}</div>}
      <ABtn className="w-full" onClick={() => { if (msg.trim().length < 5) return setErr('Write at least 5 characters'); e.set({ wished: [...e.wished, w![0]] }); e.post({ kind: 'celebration', by: me.name, text: msg.trim() }); celebrate(); toast.success('Wish posted on the celebration wall'); setW(null); }}>Post wish</ABtn></div></Sheet>
  </div>);
}
