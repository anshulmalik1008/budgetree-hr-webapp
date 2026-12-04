'use client';
import { useState } from 'react';
import { Send, BarChart2, Image as ImageIcon, X } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, cn } from '@/components/ui';
import { AppHeader, ACard, useMe, Seg } from '@/components/app-ui';
import { MiniFeed } from '@/components/app-feed';
import { useEngage } from '@/lib/engage';

export default function FeedPage() {
  const me = useMe(); const e = useEngage();
  const [f, setF] = useState('All'); const [mode, setMode] = useState<'post' | 'poll' | 'media'>('post'); const [t, setT] = useState(''); const [opts, setOpts] = useState(['', '']); const [err, setErr] = useState('');
  const list = e.feed.filter((x) => (!x.status || x.status === 'Live') && (f === 'All' || (f === 'Kudos' ? x.kind === 'recognition' : x.kind !== 'recognition')));
  const post = () => {
    if (t.trim().length < 3) return setErr('Write something first');
    if (mode === 'poll') { const o = opts.map((x) => x.trim()).filter(Boolean); if (o.length < 2) return setErr('Add at least 2 options'); e.post({ kind: 'poll', by: me.name, text: t.trim(), poll: o.map((x) => ({ t: x, votes: [] })) }); }
    else e.post({ kind: mode, by: me.name, text: t.trim().slice(0, 600), media: mode === 'media' ? 'team' : undefined });
    setT(''); setOpts(['', '']); setErr(''); toast.success('Posted');
  };
  return (
    <div><AppHeader title="Feed" back="/app/menu" />
      <div className="space-y-3 px-4">
        <ACard><div className="flex gap-2.5"><Avatar name={me.name} size={34} /><textarea rows={2} value={t} onChange={(ev) => { setT(ev.target.value); setErr(''); }} placeholder={mode === 'poll' ? 'Ask a question…' : 'Share something with the company'} className="flex-1 resize-none bg-transparent text-[14px] outline-none" /></div>
          {mode === 'poll' && <div className="mt-2 space-y-1.5">{opts.map((o, i) => <div key={i} className="flex gap-1.5"><input value={o} onChange={(ev) => setOpts(opts.map((x, k) => (k === i ? ev.target.value.slice(0, 50) : x)))} placeholder={`Option ${i + 1}`} className="h-10 flex-1 rounded-xl bg-soft px-3 text-[13px] outline-none" />{opts.length > 2 && <button aria-label="Remove option" onClick={() => setOpts(opts.filter((_, k) => k !== i))}><X className="h-4 w-4" /></button>}</div>)}{opts.length < 4 && <button onClick={() => setOpts([...opts, ''])} className="text-xs font-bold text-brand-600">+ Option</button>}</div>}
          {err && <div className="mt-1 text-xs font-semibold text-red-600">{err}</div>}
          <div className="mt-3 flex items-center gap-2"><button onClick={() => setMode(mode === 'media' ? 'post' : 'media')} className={cn('rounded-full p-2', mode === 'media' ? 'bg-sky-100 text-sky-700' : 'bg-soft')} aria-label="Photo"><ImageIcon className="h-4 w-4" /></button><button onClick={() => setMode(mode === 'poll' ? 'post' : 'poll')} className={cn('rounded-full p-2', mode === 'poll' ? 'bg-rose-100 text-rose-600' : 'bg-soft')} aria-label="Poll"><BarChart2 className="h-4 w-4" /></button><div className="flex-1" /><button onClick={post} className="flex items-center gap-1.5 rounded-full bg-brand-700 px-4 py-2 text-xs font-bold text-white"><Send className="h-3.5 w-3.5" />Post</button></div></ACard>
        <Seg id="ff" items={['All', 'Kudos', 'Posts']} value={f} onChange={setF} />
        {list.map((x) => <MiniFeed key={x.id} id={x.id} me={me.name} />)}
      </div>
    </div>
  );
}
