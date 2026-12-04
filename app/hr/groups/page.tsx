'use client';
import { Glyph, Tile, MoodIcon, IconPick } from '@/components/glyph';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Users2, Plus, Lock, Globe2, Link2, Trash2, ExternalLink, Check as CheckI, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Badge, LineTabs, Modal, Field, Input, Chips, Avatar, Drawer, Card, Check } from '@/components/ui';
import { useEngage, uid, Group } from '@/lib/engage';
import { useApp } from '@/lib/store';
import { FeedCard } from '@/components/engage/feed';

const COLORS = ['from-emerald-600 to-emerald-400', 'from-sky-500 to-slate-500', 'from-amber-400 to-amber-500', 'from-teal-500 to-teal-500', 'from-rose-500 to-rose-500', 'from-emerald-500 to-green-600'];
export default function Groups() {
  const e = useEngage(); const people = useApp((s) => s.people).filter((p) => p.status !== 'Inactive');
  const me = 'Anshul Malik';
  const [tab, setTab] = useState('Groups');
  const [edit, setEdit] = useState<any>(null); const [err, setErr] = useState<Record<string, string>>({});
  const [view, setView] = useState<Group | null>(null);
  const [ql, setQl] = useState<any>(null); const [qErr, setQErr] = useState<Record<string, string>>({});
  const save = () => {
    const x: Record<string, string> = {};
    if (edit.name.trim().length < 3) x.name = 'Name must be at least 3 characters';
    else if (e.groups.some((g) => g.id !== edit.id && g.name.toLowerCase() === edit.name.trim().toLowerCase())) x.name = 'A group with this name exists';
    if (edit.desc.trim().length < 10) x.desc = 'Description must be at least 10 characters';
    if (!edit.members.length) x.members = 'Add at least one member';
    setErr(x); if (Object.keys(x).length) return;
    const row = { ...edit, name: edit.name.trim(), desc: edit.desc.trim() };
    e.set({ groups: edit.id ? e.groups.map((g) => (g.id === edit.id ? row : g)) : [{ ...row, id: uid('G'), color: COLORS[e.groups.length % COLORS.length] }, ...e.groups] });
    toast.success(edit.id ? 'Group updated' : 'Group created'); setEdit(null);
  };
  const saveQl = () => {
    const x: Record<string, string> = {};
    if (ql.title.trim().length < 3) x.title = 'Title is required';
    try { const u = new URL(ql.url); if (!/^https?:$/.test(u.protocol)) throw 0; } catch { x.url = 'Enter a full link starting with https://'; }
    setQErr(x); if (Object.keys(x).length) return;
    e.set({ quickLinks: ql.id ? e.quickLinks.map((q) => (q.id === ql.id ? { ...ql, title: ql.title.trim() } : q)) : [...e.quickLinks, { id: uid('Q'), title: ql.title.trim(), url: ql.url.trim() }] });
    toast.success('Quick link saved'); setQl(null);
  };
  const flagged = e.feed.filter((f) => f.flagged);
  return (
    <div>
      <PageHeader title="Groups & social" sub="Communities, quick links and feed moderation" actions={tab === 'Quick links' ? <Button icon={Plus} onClick={() => { setQErr({}); setQl({ title: '', url: 'https://' }); }}>Add link</Button> : <Button icon={Plus} onClick={() => { setErr({}); setEdit({ name: '', desc: '', privacy: 'Public', members: [me], emoji: '💬' }); }}>Create group</Button>} />
      <LineTabs id="grp" tabs={['Groups', 'Quick links', 'Moderation']} value={tab} onChange={setTab} counts={{ Moderation: flagged.length }} />
      <div className="mt-5">
        {tab === 'Groups' && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{e.groups.map((g, i) => (
          <motion.div key={g.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} whileHover={{ y: -3 }} className="overflow-hidden rounded-3xl border border-line/80 bg-white shadow-card">
            <button onClick={() => setView(g)} className="relative block h-28 w-full"><Tile grad={g.color} emoji={g.emoji} className="absolute inset-0" /><span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-ink">{g.privacy === 'Private' ? <Lock className="h-3 w-3" /> : <Globe2 className="h-3 w-3" />}{g.privacy}</span></button>
            <div className="p-4"><div className="font-bold">{g.name}</div><div className="line-clamp-2 h-8 text-xs text-muted">{g.desc}</div>
              <div className="mt-3 flex items-center justify-between"><div className="flex -space-x-2">{g.members.slice(0, 4).map((m) => <Avatar key={m} name={m} size={26} className="ring-2 ring-white" />)}<span className="ml-3 self-center text-xs text-muted">{g.members.length} members</span></div>
                <div className="flex gap-1"><button aria-label="Edit group" onClick={() => { setErr({}); setEdit({ ...g }); }} className="rounded-lg p-1.5 hover:bg-soft"><Pencil className="h-4 w-4 text-muted" /></button><button aria-label="Delete group" onClick={() => { e.set({ groups: e.groups.filter((x) => x.id !== g.id) }); toast.success('Group archived'); }} className="rounded-lg p-1.5 hover:bg-red-50"><Trash2 className="h-4 w-4 text-red-400" /></button></div></div>
            </div>
          </motion.div>))}</div>}
        {tab === 'Quick links' && <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{e.quickLinks.map((q) => (
          <div key={q.id} className="flex items-center gap-3 rounded-2xl border border-line/80 bg-white p-4"><span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 text-brand-700"><Link2 className="h-4 w-4" /></span><div className="min-w-0 flex-1"><div className="truncate text-[13px] font-bold">{q.title}</div><div className="truncate text-xs text-muted">{q.url}</div></div>
            <a href={q.url} target="_blank" rel="noreferrer" aria-label="Open" className="rounded-lg p-1.5 hover:bg-soft"><ExternalLink className="h-4 w-4 text-muted" /></a><button aria-label="Edit" onClick={() => { setQErr({}); setQl({ ...q }); }} className="rounded-lg p-1.5 hover:bg-soft"><Pencil className="h-4 w-4 text-muted" /></button><button aria-label="Delete" onClick={() => { e.set({ quickLinks: e.quickLinks.filter((x) => x.id !== q.id) }); toast.success('Link removed'); }} className="rounded-lg p-1.5 hover:bg-red-50"><Trash2 className="h-4 w-4 text-red-400" /></button></div>))}</div>}
        {tab === 'Moderation' && <div className="mx-auto max-w-2xl space-y-4">{flagged.length === 0 && <Card><div className="flex items-center gap-2 text-sm text-muted"><CheckI className="h-5 w-5 text-brand-600" />No reported posts. The feed is clean.</div></Card>}
          {flagged.map((f) => <div key={f.id} className="space-y-2"><FeedCard f={f} me={me} admin /><div className="flex justify-end gap-2"><Button size="sm" kind="secondary" onClick={() => { e.set({ feed: e.feed.map((x) => (x.id === f.id ? { ...x, flagged: false } : x)) }); toast.success('Kept on the feed'); }}>Keep post</Button><Button size="sm" kind="danger" onClick={() => { e.set({ feed: e.feed.filter((x) => x.id !== f.id) }); toast.success('Post removed and author notified'); }}>Remove</Button></div></div>)}</div>}
      </div>
      <Modal open={!!edit} onClose={() => setEdit(null)} width={560} title={edit?.id ? 'Edit group' : 'Create group'}>
        {edit && <div className="space-y-4 p-6">
          <div className="grid gap-4 sm:grid-cols-[1fr_auto]"><Field label="Group name" req error={err.name}><Input value={edit.name} onChange={(ev) => setEdit({ ...edit, name: ev.target.value.slice(0, 40) })} placeholder="e.g. Women in Tech" /></Field><Field label="Privacy"><Chips items={['Public', 'Private']} value={edit.privacy} onChange={(v) => setEdit({ ...edit, privacy: v })} /></Field></div>
          <Field label="Description" req error={err.desc}><Input value={edit.desc} onChange={(ev) => setEdit({ ...edit, desc: ev.target.value.slice(0, 120) })} /></Field>
          <Field label="Icon"><IconPick items={['💬', '🌳', '📣', '⚽', '🎨', '📚', '🧘', '🏏']} value={edit.emoji} onChange={(v) => setEdit({ ...edit, emoji: v })} /></Field>
          <Field label={`Members (${edit.members.length})`} req error={err.members}><div className="grid max-h-44 gap-1 overflow-y-auto sm:grid-cols-2">{people.map((p) => <label key={p.id} className="flex cursor-pointer items-center gap-2 rounded-xl p-1.5 hover:bg-soft"><Check on={edit.members.includes(p.name)} onChange={(v) => setEdit({ ...edit, members: v ? [...edit.members, p.name] : edit.members.filter((m: string) => m !== p.name) })} /><Avatar name={p.name} size={24} /><span className="text-[13px]">{p.name}</span></label>)}</div></Field>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button onClick={save}>{edit.id ? 'Save' : 'Create group'}</Button></div>
        </div>}
      </Modal>
      <Drawer open={!!view} onClose={() => setView(null)} title={view?.name || ''} sub={view ? `${view.privacy} · ${view.members.length} members` : ''} width={480}>
        {view && <div className="space-y-4 p-6"><Tile grad={view.color} emoji={view.emoji} className="h-32 rounded-3xl" iconClass="!h-12 !w-12" /><p className="text-sm text-body">{view.desc}</p>
          <div className="text-sm font-bold">Members</div>{view.members.map((m) => <div key={m} className="flex items-center gap-2.5"><Avatar name={m} size={30} /><span className="flex-1 text-[13px]">{m}</span>{m === me && <Badge tone="info">Admin</Badge>}</div>)}</div>}
      </Drawer>
      <Modal open={!!ql} onClose={() => setQl(null)} width={460} title={ql?.id ? 'Edit quick link' : 'Add quick link'}>
        {ql && <div className="space-y-4 p-6"><Field label="Title" req error={qErr.title}><Input value={ql.title} onChange={(ev) => setQl({ ...ql, title: ev.target.value.slice(0, 40) })} /></Field><Field label="Link" req error={qErr.url}><Input value={ql.url} onChange={(ev) => setQl({ ...ql, url: ev.target.value.trim() })} /></Field>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setQl(null)}>Cancel</Button><Button onClick={saveQl}>Save</Button></div></div>}
      </Modal>
      <Users2 className="hidden" />
    </div>
  );
}
