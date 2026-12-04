'use client';
import { Glyph, Tile, MoodIcon, IconPick } from '@/components/glyph';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { celebrate } from '@/lib/celebrate';
import { toast } from 'sonner';
import { Avatar, cn } from '@/components/ui';
import { AppHeader, ABtn, AField, aInput, useMe } from '@/components/app-ui';
import { useEngage, uid } from '@/lib/engage';
import { useApp, useUI } from '@/lib/store';
import { inr } from '@/lib/data';

export default function GiftFriend() {
  const me = useMe(); const e = useEngage(); const { openPayment } = useUI(); const router = useRouter();
  const people = useApp((s) => s.people).filter((p) => p.status !== 'Inactive' && p.id !== me.id);
  const cards = e.catalog.filter((c) => c.enabled && ['Gift cards', 'Experiences', 'Digital gold'].includes(c.cat));
  const [to, setTo] = useState(''); const [it, setIt] = useState(cards[0]?.id || ''); const [msg, setMsg] = useState(''); const [err, setErr] = useState<Record<string, string>>({});
  const item = cards.find((c) => c.id === it); const bal = e.points[me.name] || 0;
  const send = () => {
    const x: Record<string, string> = {};
    if (!to) x.to = 'Pick a colleague'; if (!item) x.it = 'Pick a gift'; if (msg.trim().length < 5) x.msg = 'Write a short message (5+ characters)';
    setErr(x); if (Object.keys(x).length) return;
    const short = Math.max(0, item!.pts - bal);
    const done = () => { const st = useEngage.getState(); st.set({ points: { ...st.points, [me.name]: Math.max(0, bal - item!.pts) }, orders: [{ id: uid('GO'), by: me.name, to, item: item!.name, pts: item!.pts - short, cash: short * e.pointValue, date: '04 Dec 2026', status: 'Delivered', code: `GFT-${Math.random().toString(36).slice(2, 8).toUpperCase()}`, kind: 'gift' }, ...st.orders] }); st.post({ kind: 'post', by: me.name, text: `Sent a ${item!.name} to ${to} "${msg.trim()}"` }); celebrate(); toast.success(`Gift sent to ${to}`); router.push('/app/orders'); };
    if (!short) return done();
    openPayment({ title: `Gift to ${to}`, subtitle: `${short.toLocaleString('en-IN')} points short`, amount: short * e.pointValue, purpose: `Gift - ${item!.name}`, source: 'gateway', lines: [{ label: 'Gift', value: item!.name }, { label: 'Points used', value: bal.toLocaleString('en-IN') }], onSuccess: done });
  };
  return (
    <div><AppHeader title="Gift a colleague" sub={`${bal.toLocaleString('en-IN')} points available`} back="/app/wallet" />
      <div className="space-y-5 px-5">
        <AField label="To" error={err.to}><div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">{people.map((p) => <button key={p.id} onClick={() => setTo(p.name)} className={cn('flex shrink-0 flex-col items-center gap-1 rounded-2xl p-2 text-[11px] font-bold', to === p.name ? 'bg-brand-700 text-white' : 'bg-white ring-1 ring-black/5')}><Avatar name={p.name} size={44} />{p.name.split(' ')[0]}</button>)}</div></AField>
        <AField label="Gift" error={err.it}><div className="grid grid-cols-2 gap-2">{cards.map((c) => <button key={c.id} onClick={() => setIt(c.id)} className={cn('overflow-hidden rounded-2xl text-left ring-2', it === c.id ? 'ring-gold' : 'ring-transparent')}><Tile grad={c.grad} emoji={c.emoji} className="h-16" /><div className="bg-white p-2 text-[11px] font-bold">{c.name}<div className="text-muted">{c.pts.toLocaleString('en-IN')} pts</div></div></button>)}</div></AField>
        <AField label="Message" error={err.msg}><input className={aInput} value={msg} onChange={(ev) => setMsg(ev.target.value.slice(0, 120))} placeholder="Thanks for always helping out!" /></AField>
        <ABtn className="w-full" onClick={send}>Send gift {item ? `· ${item.pts > bal ? inr((item.pts - bal) * e.pointValue) + ' + points' : item.pts.toLocaleString('en-IN') + ' pts'}` : ''}</ABtn>
      </div>
    </div>
  );
}
