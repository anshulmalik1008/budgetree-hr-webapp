'use client';
import { Glyph, Tile, MoodIcon, IconPick } from '@/components/glyph';
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { celebrate } from '@/lib/celebrate';
import { Award, Heart, MessageCircle, Send, Image as ImageIcon, BarChart2, PenLine, Sparkles, Wand2, Flag, Trash2, Plus, X, Lightbulb } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, Button, Modal, Field, Input, Select, Chips, cn, Badge } from '@/components/ui';
import { useEngage, FeedItem } from '@/lib/engage';
import { useApp } from '@/lib/store';

export const MEDIA: Record<string, string> = {
  diwali: 'from-[#2B2112] via-[#4A3617] to-[#1A1A14]', team: 'from-[#0F2A22] via-[#14382E] to-[#0E1714]', offsite: 'from-[#1E293B] via-[#243445] to-[#0F172A]', win: 'from-[#13261F] via-[#2A3A1E] to-[#121A16]',
};
const MEDIA_EMOJI: Record<string, string> = { diwali: '🪔', team: '🤝', offsite: '🧭', win: '🏆' };

export function aiWrite(name: string, award: string, value: string, tone: string, hint = '') {
  const f = name.split(' ')[0] || 'team';
  const h = hint.trim() ? ` ${hint.trim().replace(/\.$/, '')}.` : '';
  const m: Record<string, string> = {
    Warm: `${f}, thank you for everything you put in this month.${h} Your work truly reflects "${value}" and makes the whole team better. Well deserved ${award}!`,
    Formal: `I would like to recognise ${name} for outstanding contribution.${h} This is a clear example of our value "${value}". Congratulations on the ${award} award.`,
    Fun: `Big shout-out to ${f}!${h} Living "${value}" like a pro. ${award} unlocked - drinks are on you`,
    Short: `${award} for ${f} - ${value} in action.${h} Thank you!`,
  };
  return m[tone] || m.Warm;
}

export function RecognizeModal({ open, onClose, me, preset }: { open: boolean; onClose: () => void; me: string; preset?: string }) {
  const e = useEngage(); const people = useApp((s) => s.people).filter((p) => p.status !== 'Inactive' && p.name !== me);
  const [to, setTo] = useState<string[]>(preset ? [preset] : []);
  const [awardId, setAwardId] = useState(e.awards.find((a) => a.active)?.id || '');
  const [value, setValue] = useState(e.coreValues[0]);
  const [text, setText] = useState(''); const [tone, setTone] = useState('Warm'); const [hint, setHint] = useState('');
  const [err, setErr] = useState<Record<string, string>>({});
  const aw = e.awards.find((a) => a.id === awardId);
  const budget = e.budgets[me] ?? 0;
  const smart = useMemo(() => {
    const got = new Set(e.feed.filter((f) => f.kind === 'recognition').flatMap((f) => f.to || []));
    return people.filter((p) => !got.has(p.name)).slice(0, 4);
  }, [e.feed, people]);
  const submit = () => {
    const x: Record<string, string> = {};
    if (!to.length) x.to = 'Pick at least one person';
    if (to.length > 10) x.to = 'Up to 10 people at a time';
    if (!aw) x.award = 'Pick an award';
    if (text.trim().length < 15) x.text = 'Write at least 15 characters so it feels personal';
    if (text.length > 500) x.text = 'Keep it under 500 characters';
    if (aw && aw.points * to.length > budget) x.award = `Needs ${aw.points * to.length} points, you have ${budget}`;
    setErr(x); if (Object.keys(x).length) return;
    const r = e.recognize({ by: me, to, awardId, value, text: text.trim(), points: aw!.points });
    if (!r.ok) return setErr({ award: r.error || 'Could not send' });
    celebrate();
    toast.success(r.pending ? 'Sent for approval' : `Recognition sent to ${to.join(', ')}`, { description: r.pending ? `${aw!.name} needs approval before it goes live` : `${aw!.points * to.length} points credited` });
    setTo(preset ? [preset] : []); setText(''); setHint(''); onClose();
  };
  return (
    <Modal open={open} onClose={onClose} width={620} title="Recognize a colleague" sub={`Your giving budget: ${budget.toLocaleString('en-IN')} points`}>
      <div className="space-y-4 p-6">
        {smart.length > 0 && (
          <div className="rounded-2xl bg-gradient-to-r from-teal-50 to-sky-50 p-3 ring-1 ring-teal-100">
            <div className="flex items-center gap-1.5 text-xs font-bold text-teal-700"><Lightbulb className="h-4 w-4" />Smart recognition - not recognised in the last 30 days</div>
            <div className="mt-2 flex flex-wrap gap-2">{smart.map((p) => <button key={p.id} onClick={() => !to.includes(p.name) && setTo([...to, p.name])} className="flex items-center gap-1.5 rounded-full bg-white py-1 pl-1 pr-3 text-xs font-semibold ring-1 ring-teal-100 hover:ring-teal-300"><Avatar name={p.name} size={22} />{p.name}</button>)}</div>
          </div>
        )}
        <Field label="Who" req error={err.to}>
          <div className="flex min-h-10 flex-wrap items-center gap-1.5 rounded-xl border border-line p-1.5">
            {to.map((n) => <span key={n} className="flex items-center gap-1 rounded-full bg-brand-50 py-0.5 pl-0.5 pr-2 text-xs font-semibold text-brand-800"><Avatar name={n} size={20} />{n}<button aria-label={`Remove ${n}`} onClick={() => setTo(to.filter((x) => x !== n))}><X className="h-3 w-3" /></button></span>)}
            <select aria-label="Add person" value="" onChange={(ev) => ev.target.value && !to.includes(ev.target.value) && setTo([...to, ev.target.value])} className="h-7 flex-1 bg-transparent text-[13px] outline-none">
              <option value="">{to.length ? 'Add more…' : 'Search and add people…'}</option>{people.filter((p) => !to.includes(p.name)).map((p) => <option key={p.id}>{p.name}</option>)}
            </select>
          </div>
        </Field>
        <Field label="Award" req error={err.award}>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{e.awards.filter((a) => a.active).map((a) => (
            <button key={a.id} onClick={() => setAwardId(a.id)} className={cn('flex items-center gap-2 rounded-2xl border p-2.5 text-left transition', awardId === a.id ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-100' : 'border-line hover:border-brand-300')}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold-soft text-gold"><Glyph e={a.emoji} className="h-[18px] w-[18px]" /></span><div className="min-w-0"><div className="truncate text-[12px] font-bold">{a.name}</div><div className="text-[11px] text-muted">{a.points} pts{a.approval ? ' · approval' : ''}</div></div>
            </button>))}</div>
        </Field>
        <Field label="Core value"><Chips items={e.coreValues} value={value} onChange={setValue} /></Field>
        <Field label="Message" req error={err.text} hint={`${text.length}/500`}>
          <textarea rows={4} value={text} onChange={(ev) => setText(ev.target.value)} className="w-full rounded-xl border border-line p-3 text-[13px] outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100" placeholder="What did they do and why did it matter?" />
          <div className="mt-2 flex flex-wrap items-center gap-2 rounded-xl bg-soft p-2">
            <Wand2 className="h-4 w-4 text-teal-600" /><span className="text-xs font-semibold">Write with AI</span>
            <Select value={tone} onChange={setTone} options={['Warm', 'Formal', 'Fun', 'Short']} className="w-28" />
            <Input value={hint} onChange={(ev) => setHint(ev.target.value.slice(0, 80))} placeholder="Key point (optional)" className="h-9 min-w-[140px] flex-1" />
            <Button size="sm" kind="secondary" icon={Sparkles} onClick={() => { if (!to.length) return setErr({ to: 'Pick a person first' }); setText(aiWrite(to.length > 1 ? 'team' : to[0], aw?.name || 'Award', value, tone, hint)); setErr({}); }}>Generate</Button>
          </div>
        </Field>
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-muted">{aw ? `${aw.points * Math.max(1, to.length)} points will be used` : ''}</span>
          <div className="flex gap-2.5"><Button kind="secondary" onClick={onClose}>Cancel</Button><Button icon={Award} onClick={submit}>Send recognition</Button></div>
        </div>
      </div>
    </Modal>
  );
}

export function Composer({ me, onRecognize }: { me: string; onRecognize: () => void }) {
  const e = useEngage();
  const [tab, setTab] = useState<'Recognize' | 'Post' | 'Media' | 'Poll'>('Recognize');
  const [text, setText] = useState(''); const [media, setMedia] = useState('team'); const [opts, setOpts] = useState(['', '']); const [err, setErr] = useState('');
  const s = e.settings.feed;
  const tabs = [['Recognize', Award, 'text-brand-700'], ['Post', PenLine, 'text-amber-500'], ...(s.media ? [['Media', ImageIcon, 'text-sky-600']] : []), ...(s.polls ? [['Poll', BarChart2, 'text-rose-500']] : [])] as [string, any, string][];
  const publish = () => {
    if (text.trim().length < 3) return setErr('Write something first');
    if (text.length > 600) return setErr('Max 600 characters');
    if (tab === 'Poll') { const o = opts.map((x) => x.trim()).filter(Boolean); if (o.length < 2) return setErr('Add at least 2 options'); if (new Set(o.map((x) => x.toLowerCase())).size !== o.length) return setErr('Options must be different'); e.post({ kind: 'poll', by: me, text: text.trim(), poll: o.map((t) => ({ t, votes: [] })) }); }
    else e.post({ kind: tab === 'Media' ? 'media' : 'post', by: me, text: text.trim(), media: tab === 'Media' ? media : undefined });
    setText(''); setOpts(['', '']); setErr(''); toast.success('Posted to the feed');
  };
  return (
    <div className="rounded-3xl border border-line/80 bg-white p-4 shadow-card">
      <div className="flex gap-1">{tabs.map(([t, I, c]) => <button key={t} onClick={() => (t === 'Recognize' ? onRecognize() : (setTab(t as any), setErr('')))} className={cn('flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold transition', tab === t && t !== 'Recognize' ? 'bg-soft text-ink' : 'text-body hover:bg-soft')}><I className={cn('h-4 w-4', c)} />{t}</button>)}</div>
      <div className="mt-3 flex items-start gap-3">
        <Avatar name={me} size={36} />
        <div className="flex-1 space-y-2">
          {tab === 'Recognize' ? (
            <button onClick={onRecognize} className="flex h-11 w-full items-center rounded-2xl bg-soft px-4 text-left text-[13px] text-muted hover:bg-brand-50">Who do you wish to recognize today?</button>
          ) : (
            <>
              <textarea rows={2} value={text} onChange={(ev) => { setText(ev.target.value); setErr(''); }} placeholder={tab === 'Poll' ? 'Ask a question…' : 'Share an update, a win or a thought…'} className="w-full resize-none rounded-2xl bg-soft p-3 text-[13px] outline-none focus:ring-2 focus:ring-brand-200" />
              {tab === 'Media' && <div className="flex gap-2">{Object.keys(MEDIA).map((k) => <button key={k} onClick={() => setMedia(k)} className={cn('flex h-14 w-20 items-center justify-center rounded-xl bg-gradient-to-br text-gold', MEDIA[k], media === k && 'ring-2 ring-gold')}><Glyph e={MEDIA_EMOJI[k]} /></button>)}</div>}
              {tab === 'Poll' && <div className="space-y-1.5">{opts.map((o, i) => <div key={i} className="flex gap-2"><Input value={o} onChange={(ev) => setOpts(opts.map((x, k) => (k === i ? ev.target.value.slice(0, 60) : x)))} placeholder={`Option ${i + 1}`} />{opts.length > 2 && <button aria-label="Remove option" onClick={() => setOpts(opts.filter((_, k) => k !== i))} className="rounded-lg p-2 hover:bg-red-50"><X className="h-4 w-4 text-red-500" /></button>}</div>)}{opts.length < 5 && <button onClick={() => setOpts([...opts, ''])} className="text-xs font-semibold text-brand-700">+ Add option</button>}</div>}
              {err && <div className="text-xs font-semibold text-red-600">{err}</div>}
              <div className="flex justify-end"><Button size="sm" icon={Send} onClick={publish}>Publish</Button></div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function FeedCard({ f, me, admin }: { f: FeedItem; me: string; admin?: boolean }) {
  const e = useEngage();
  const [c, setC] = useState(''); const [show, setShow] = useState(false);
  const liked = f.likes.includes(me);
  const total = f.poll?.reduce((a, o) => a + o.votes.length, 0) || 0;
  const mine = f.poll?.findIndex((o) => o.votes.includes(me)) ?? -1;
  return (
    <motion.article layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className={cn('rounded-3xl border bg-white p-5 shadow-card', f.status === 'Pending' ? 'border-amber-200' : 'border-line/80')}>
      <div className="flex items-start gap-3">
        <Avatar name={f.by === 'Budgetree HR' ? 'Budgetree' : f.by} size={40} />
        <div className="min-w-0 flex-1">
          <div className="text-[13px]"><b>{f.by}</b>{f.kind === 'recognition' ? <> recognised <b>{f.to?.join(', ')}</b></> : f.kind === 'poll' ? ' started a poll' : f.kind === 'media' ? ' shared a photo' : ''}</div>
          <div className="text-[11px] text-muted">{f.time}{f.group ? ` · ${f.group}` : ''}</div>
        </div>
        {f.status && f.status !== 'Live' && <Badge tone={f.status === 'Pending' ? 'warn' : 'bad'}>{f.status}</Badge>}
        {admin && <button aria-label="Remove post" onClick={() => { e.set({ feed: e.feed.filter((x) => x.id !== f.id) }); toast('Post removed'); }} className="rounded-lg p-1.5 hover:bg-red-50"><Trash2 className="h-4 w-4 text-red-400" /></button>}
      </div>
      {f.kind === 'recognition' && (
        <div className="mt-3 overflow-hidden rounded-2xl hero-dark p-4 text-white">
          <div className="flex items-center gap-3"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/15 text-gold ring-1 ring-gold/30"><Glyph e={e.awards.find((a) => a.name === f.award)?.emoji || '🏆'} className="h-6 w-6" /></span><div><div className="text-lg font-extrabold">{f.award}</div><div className="text-xs text-gold">{f.value} · +{f.points} points</div></div><div className="ml-auto flex -space-x-2">{f.to?.slice(0, 3).map((n) => <Avatar key={n} name={n} size={34} className="ring-2 ring-brand-700" />)}</div></div>
        </div>
      )}
      <p className="mt-3 whitespace-pre-wrap text-[14px] leading-relaxed text-body">{f.text}</p>
      {f.kind === 'media' && f.media && <div className={cn('mt-3 flex h-48 items-center justify-center rounded-2xl bg-gradient-to-br text-gold/70', MEDIA[f.media] || MEDIA.team)}><Glyph e={MEDIA_EMOJI[f.media] || '🤝'} className="h-14 w-14" /></div>}
      {f.poll && <div className="mt-3 space-y-2">{f.poll.map((o, i) => { const pc = total ? Math.round((o.votes.length / total) * 100) : 0; return (
        <button key={i} onClick={() => e.vote(f.id, i, me)} className={cn('relative w-full overflow-hidden rounded-xl border p-2.5 text-left text-[13px] font-semibold', mine === i ? 'border-brand-500' : 'border-line hover:border-brand-300')}>
          <motion.span className="absolute inset-y-0 left-0 bg-brand-50" initial={{ width: 0 }} animate={{ width: `${mine >= 0 ? pc : 0}%` }} />
          <span className="relative flex justify-between"><span>{o.t}</span>{mine >= 0 && <span>{pc}%</span>}</span>
        </button>); })}<div className="text-[11px] text-muted">{total} vote{total === 1 ? '' : 's'}{mine < 0 ? ' · vote to see results' : ''}</div></div>}
      {f.status === 'Live' || !f.status ? (
        <div className="mt-3 flex items-center gap-4 border-t border-line2 pt-3 text-[13px]">
          <motion.button whileTap={{ scale: 0.92 }} onClick={() => e.like(f.id, me)} className={cn('flex items-center gap-1.5 font-semibold', liked ? 'text-rose-500' : 'text-muted hover:text-ink')}><Heart className={cn('h-[18px] w-[18px]', liked && 'fill-rose-500')} />{f.likes.length}</motion.button>
          {e.settings.feed.comments && <button onClick={() => setShow(!show)} className="flex items-center gap-1.5 font-semibold text-muted hover:text-ink"><MessageCircle className="h-[18px] w-[18px]" />{f.comments.length}</button>}
          {!admin && <button onClick={() => { e.set({ feed: e.feed.map((x) => (x.id === f.id ? { ...x, flagged: true } : x)) }); toast('Reported to admins for review'); }} className="ml-auto flex items-center gap-1 text-xs text-muted hover:text-red-500"><Flag className="h-3.5 w-3.5" />Report</button>}
        </div>
      ) : null}
      <AnimatePresence>{show && (
        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
          <div className="mt-3 space-y-2">{f.comments.map((x, i) => <div key={i} className="flex gap-2"><Avatar name={x.by} size={26} /><div className="rounded-2xl bg-soft px-3 py-2 text-[13px]"><b className="text-xs">{x.by}</b><div>{x.text}</div></div></div>)}</div>
          <form onSubmit={(ev) => { ev.preventDefault(); if (c.trim().length < 1) return; e.comment(f.id, me, c.trim().slice(0, 300)); setC(''); }} className="mt-2 flex gap-2"><Input value={c} onChange={(ev) => setC(ev.target.value)} placeholder="Write a comment" /><Button size="sm" type="submit" icon={Send}>Send</Button></form>
        </motion.div>)}</AnimatePresence>
    </motion.article>
  );
}

export function Feed({ me, admin, filter = 'All' }: { me: string; admin?: boolean; filter?: string }) {
  const feed = useEngage((s) => s.feed);
  const list = feed.filter((f) => f.status !== 'Rejected' && f.status !== 'Revoked' && (filter === 'All' || (filter === 'Recognitions' ? f.kind === 'recognition' : filter === 'Posts' ? ['post', 'media'].includes(f.kind) : filter === 'Polls' ? f.kind === 'poll' : f.kind === 'celebration')));
  return <div className="space-y-4">{list.map((f) => <FeedCard key={f.id} f={f} me={me} admin={admin} />)}{!list.length && <div className="rounded-3xl border border-dashed border-line p-10 text-center text-sm text-muted">Nothing here yet</div>}</div>;
}

export function MoodCheck({ me }: { me: string }) {
  const e = useEngage(); const today = '04 Dec';
  const done = e.moods.find((m) => m.by === me && m.date === today);
  const M = [['😣', 'Stressed'], ['😕', 'A bit low'], ['😐', 'Neutral'], ['😊', 'Happy'], ['😍', 'Very happy']];
  return (
    <div className="rounded-3xl border border-line/80 bg-white p-5 shadow-card">
      <div className="text-[15px] font-bold">How are you feeling today?</div>
      {done ? <div className="mt-3 flex items-center gap-3 rounded-2xl bg-brand-50 p-3 text-[13px]"><MoodIcon i={done.mood - 1} />Thanks for checking in. You said <b>{M[done.mood - 1][1].toLowerCase()}</b> today.</div> : (
        <div className="mt-3 flex justify-between">{M.map(([em, l], i) => <motion.button key={l} whileHover={{ y: -2 }} whileTap={{ scale: 0.9 }} onClick={() => { e.set({ moods: [{ by: me, mood: i + 1, date: today }, ...e.moods] }); toast.success('Mood recorded - only aggregated scores are shown to HR'); }} className="flex flex-col items-center gap-1 text-[11px] font-semibold text-body"><MoodIcon i={i} />{l}</motion.button>)}</div>
      )}
    </div>
  );
}

export function NewPollButton() { return <Plus />; }

/** Feed that keeps loading older recognitions as you scroll (used on the HR dashboard and in the app). */
export function InfiniteFeed({ me, admin, filter = 'All', step = 5 }: { me: string; admin?: boolean; filter?: string; step?: number }) {
  const e = useEngage();
  const [n, setN] = useState(step); const [loading, setLoading] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const list = e.feed.filter((f) => f.status !== 'Rejected' && f.status !== 'Revoked' && (filter === 'All' || (filter === 'Recognitions' ? f.kind === 'recognition' : filter === 'Posts' ? ['post', 'media'].includes(f.kind) : filter === 'Polls' ? f.kind === 'poll' : filter === 'Celebrations' ? f.kind === 'celebration' : true)));
  const more = n < list.length || e.feedArchive.length > 0;
  useEffect(() => {
    const el = end.current; if (!el) return;
    const io = new IntersectionObserver((ents) => {
      if (!ents[0].isIntersecting || loading) return;
      if (n < list.length) { setN((x) => x + step); return; }
      if (!e.feedArchive.length) return;
      setLoading(true);
      setTimeout(() => { const st = useEngage.getState(); st.set({ feed: [...st.feed, ...st.feedArchive.slice(0, step)], feedArchive: st.feedArchive.slice(step) }); setN((x) => x + step); setLoading(false); }, 500);
    }, { rootMargin: '300px' });
    io.observe(el); return () => io.disconnect();
  }, [n, list.length, e.feedArchive.length, loading, step]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="space-y-4">
      {list.slice(0, n).map((f) => <FeedCard key={f.id} f={f} me={me} admin={admin} />)}
      <div ref={end} />
      {more ? <div className="space-y-3">{[0, 1].map((k) => <div key={k} className="animate-pulse rounded-3xl border border-line/80 bg-white p-5"><div className="flex gap-3"><div className="h-10 w-10 rounded-full bg-soft" /><div className="flex-1 space-y-2"><div className="h-3 w-1/2 rounded bg-soft" /><div className="h-3 w-1/4 rounded bg-soft" /></div></div><div className="mt-4 h-20 rounded-2xl bg-soft" /></div>)}</div>
        : <div className="py-6 text-center text-xs text-muted">You have reached the beginning of the feed</div>}
    </div>
  );
}
