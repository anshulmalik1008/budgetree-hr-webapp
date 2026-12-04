'use client';
import { Glyph, Tile, MoodIcon, IconPick } from '@/components/glyph';
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Lock, Globe2, Plus, Send } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, cn } from '@/components/ui';
import { AppHeader, ACard, ABtn, Sheet, AField, aInput, useMe, Seg } from '@/components/app-ui';
import { MiniFeed } from '@/components/app-feed';
import { useEngage, uid } from '@/lib/engage';

function G() {
  const me = useMe(); const e = useEngage(); const qs = useSearchParams(); const router = useRouter();
  const id = qs.get('id'); const g = e.groups.find((x) => x.id === id);
  const [tab, setTab] = useState('My groups'); const [add, setAdd] = useState(false); const [f, setF] = useState({ name: '', desc: '', privacy: 'Public' }); const [err, setErr] = useState<Record<string, string>>({}); const [t, setT] = useState('');
  const join = (gid: string, on: boolean) => { e.set({ groups: e.groups.map((x) => (x.id === gid ? { ...x, members: on ? [...x.members, me.name] : x.members.filter((m) => m !== me.name) } : x)) }); toast.success(on ? 'Joined the group' : 'Left the group'); };
  if (g) {
    const member = g.members.includes(me.name);
    return (<div><AppHeader title={g.name} sub={`${g.members.length} members · ${g.privacy}`} back="/app/groups" />
      <div className="space-y-3 px-4"><Tile grad={g.color} emoji={g.emoji} className="h-32 rounded-2xl" iconClass="!h-12 !w-12" /><p className="px-1 text-[13px] text-body">{g.desc}</p>
        {member ? <ACard><div className="flex gap-2"><input value={t} onChange={(ev) => setT(ev.target.value)} placeholder={`Post in ${g.name}`} className="h-11 flex-1 rounded-full bg-soft px-4 text-[13px] outline-none" /><button aria-label="Post" onClick={() => { if (t.trim().length < 3) return toast.error('Write something first'); e.post({ kind: 'post', by: me.name, text: t.trim(), group: g.name }); setT(''); toast.success('Posted to the group'); }} className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-700 text-white"><Send className="h-4 w-4" /></button></div></ACard>
          : <ABtn className="w-full" onClick={() => g.privacy === 'Private' ? toast('Request sent to the group admin') : join(g.id, true)}>{g.privacy === 'Private' ? 'Request to join' : 'Join group'}</ABtn>}
        {e.feed.filter((x) => x.group === g.name).map((x) => <MiniFeed key={x.id} id={x.id} me={me.name} />)}
        {!e.feed.some((x) => x.group === g.name) && <div className="py-8 text-center text-sm text-muted">No posts yet. Start the conversation!</div>}
        {member && <button onClick={() => { join(g.id, false); router.push('/app/groups'); }} className="w-full py-3 text-xs font-bold text-red-600">Leave group</button>}
      </div></div>);
  }
  const list = e.groups.filter((x) => (tab === 'My groups' ? x.members.includes(me.name) : !x.members.includes(me.name)));
  return (<div><AppHeader title="Groups" back="/app/menu" right={<button aria-label="Create group" onClick={() => { setErr({}); setAdd(true); }} className="flex h-10 w-10 items-center justify-center rounded-full bg-gold"><Plus className="h-5 w-5" /></button>} />
    <div className="space-y-3 px-4"><Seg id="gs" items={['My groups', 'Discover']} value={tab} onChange={setTab} />
      {list.map((x, i) => <motion.div key={x.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}><ACard onClick={() => router.push('/app/groups?id=' + x.id)} className="flex items-center gap-3"><Tile grad={x.color} emoji={x.emoji} className="h-14 w-14 shrink-0 rounded-2xl" iconClass="!h-6 !w-6" /><div className="min-w-0 flex-1"><div className="truncate text-[14px] font-bold">{x.name}</div><div className="flex items-center gap-1 text-[11px] text-muted">{x.privacy === 'Private' ? <Lock className="h-3 w-3" /> : <Globe2 className="h-3 w-3" />}{x.members.length} members</div></div>{tab === 'Discover' && x.privacy === 'Public' && <button onClick={(ev) => { ev.stopPropagation(); join(x.id, true); }} className="rounded-full bg-brand-700 px-3 py-1.5 text-[11px] font-bold text-white">Join</button>}</ACard></motion.div>)}
      {!list.length && <div className="py-10 text-center text-sm text-muted">{tab === 'My groups' ? 'You have not joined any groups yet' : 'You are in every group!'}</div>}
    </div>
    <Sheet open={add} onClose={() => setAdd(false)} title="Create a group"><div className="space-y-4">
      <AField label="Name" error={err.name}><input className={aInput} value={f.name} onChange={(ev) => setF({ ...f, name: ev.target.value.slice(0, 40) })} placeholder="e.g. Book club" /></AField>
      <AField label="About" error={err.desc}><input className={aInput} value={f.desc} onChange={(ev) => setF({ ...f, desc: ev.target.value.slice(0, 120) })} /></AField>
      <div className="flex gap-2">{['Public', 'Private'].map((p) => <button key={p} onClick={() => setF({ ...f, privacy: p })} className={cn('flex-1 rounded-full py-2.5 text-xs font-bold', f.privacy === p ? 'bg-brand-700 text-white' : 'bg-soft')}>{p}</button>)}</div>
      <ABtn className="w-full" onClick={() => { const x: Record<string, string> = {}; if (f.name.trim().length < 3) x.name = 'At least 3 characters'; else if (e.groups.some((g2) => g2.name.toLowerCase() === f.name.trim().toLowerCase())) x.name = 'A group with this name exists'; if (f.desc.trim().length < 10) x.desc = 'At least 10 characters'; setErr(x); if (Object.keys(x).length) return; e.set({ groups: [{ id: uid('G'), name: f.name.trim(), desc: f.desc.trim(), privacy: f.privacy as any, members: [me.name], emoji: '💬', color: 'from-teal-500 to-emerald-600' }, ...e.groups] }); toast.success('Group created'); setAdd(false); setF({ name: '', desc: '', privacy: 'Public' }); setTab('My groups'); }}>Create</ABtn>
    </div></Sheet>
  </div>);
}
export default function Page() { return <Suspense><G /></Suspense>; }
