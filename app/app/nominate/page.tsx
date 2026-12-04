'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { Avatar, cn } from '@/components/ui';
import { AppHeader, ACard, ABtn, AField, aInput, SectionTitle, useMe } from '@/components/app-ui';
import { useEngage, uid } from '@/lib/engage';
import { useApp } from '@/lib/store';
export default function Nominate() {
  const me = useMe(); const e = useEngage(); const people = useApp((s) => s.people).filter((p) => p.status !== 'Inactive' && p.id !== me.id);
  const live = e.campaigns.filter((c) => c.status === 'Live');
  const [c, setC] = useState(live[0]?.id || ''); const [who, setWho] = useState(''); const [why, setWhy] = useState(''); const [err, setErr] = useState<Record<string, string>>({});
  const done = e.nominations.some((n) => n.campaign === c && n.by === me.name);
  return (<div><AppHeader title="Nominate" sub="Put a colleague forward for an award" back="/app/menu" />
    <div className="space-y-4 px-4">{!live.length ? <ACard>No live campaigns right now.</ACard> : <>
      <AField label="Campaign"><div className="space-y-2">{live.map((x) => <button key={x.id} onClick={() => setC(x.id)} className={cn('w-full rounded-2xl p-3 text-left', c === x.id ? 'bg-brand-700 text-white' : 'bg-white ring-1 ring-black/5')}><b className="text-[13px]">{x.name}</b><div className="text-[11px] opacity-70">{x.award} · closes {x.ends}</div></button>)}</div></AField>
      {done ? <ACard className="bg-brand-50 !ring-0 text-[13px] font-bold">You have already nominated someone in this campaign. Thank you!</ACard> : <>
        <AField label="Nominee" error={err.who}><select className={aInput} value={who} onChange={(ev) => setWho(ev.target.value)}><option value="">Choose a colleague</option>{people.map((p) => <option key={p.id}>{p.name}</option>)}</select></AField>
        <AField label="Why they deserve it" error={err.why} hint={`${why.length}/400`}><textarea rows={4} className={cn(aInput, 'h-auto py-3')} value={why} onChange={(ev) => setWhy(ev.target.value.slice(0, 400))} /></AField>
        <ABtn className="w-full" onClick={() => { const x: Record<string, string> = {}; if (!who) x.who = 'Choose a nominee'; if (why.trim().length < 20) x.why = 'Write at least 20 characters'; setErr(x); if (Object.keys(x).length) return; e.set({ nominations: [{ id: uid('N'), campaign: c, nominee: who, by: me.name, reason: why.trim(), votes: [] }, ...e.nominations] }); toast.success(`${who} nominated`); setWho(''); setWhy(''); }}>Submit nomination</ABtn></>}
      <SectionTitle>Showcase · vote</SectionTitle>
      {e.nominations.filter((n) => n.campaign === c).map((n) => { const v = n.votes.includes(me.name); return <ACard key={n.id} className="flex items-start gap-3"><Avatar name={n.nominee} size={40} /><div className="flex-1"><b className="text-[13px]">{n.nominee}</b><div className="text-xs text-muted">{n.reason}</div></div><button onClick={() => e.set({ nominations: e.nominations.map((x) => (x.id === n.id ? { ...x, votes: v ? x.votes.filter((y) => y !== me.name) : [...x.votes, me.name] } : x)) })} className={cn('rounded-full px-3 py-1.5 text-[11px] font-bold', v ? 'bg-brand-700 text-white' : 'bg-soft')}>👍 {n.votes.length}</button></ACard>; })}
    </>}</div></div>);
}
