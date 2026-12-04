'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Target, MessageSquare, TrendingUp, Play, Send } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Stat, Badge, Person as PersonCell, LineTabs, Card, Modal, Field, Input, Select, Progress } from '@/components/ui';
import { DataTable } from '@/components/table';
import { Bars } from '@/components/charts';
import { useApp } from '@/lib/store';

const SEEDR = (names: string[]) => names.map((n, i) => ({ id: n, name: n, self: i % 4 !== 3, mgr: i % 3 === 0, rating: i % 3 === 0 ? [4.6, 4.2, 3.8, 4.9, 3.5][i % 5] : 0 }));
export default function Performance() {
  const s = useApp();
  const [tab, setTab] = useState('Review cycle');
  const [cycle, setCycle] = useState<'Running' | 'Draft'>('Running');
  const [rows, setRows] = useState(SEEDR(s.people.filter((p) => p.status !== 'Inactive').map((p) => p.name)));
  const [rate, setRate] = useState<any>(null);
  const [fb, setFb] = useState({ to: s.people[1].name, text: '' });
  const [fbErr, setFbErr] = useState('');
  const [feed, setFeed] = useState([{ from: 'Anshul Malik', to: 'Kabir Sethi', text: 'Handled the Diwali payout spike without a single failed transfer. Great ownership.', when: '2 days ago' }, { from: 'Nisha Kapoor', to: 'Riya Sen', text: 'Fantastic job onboarding 4 new joiners in one week.', when: '5 days ago' }]);
  const done = rows.filter((r) => r.mgr).length;
  return (
    <div>
      <PageHeader title="Performance" sub="H2 2026 review cycle, ratings and continuous feedback" tag={cycle} actions={cycle === 'Draft' ? <Button icon={Play} onClick={() => { setCycle('Running'); toast.success('Review cycle launched', { description: 'Self reviews requested from all staff' }); }}>Launch cycle</Button> : <Button kind="secondary" icon={Send} onClick={() => toast.success(`Reminders sent to ${rows.length - done} pending reviewers`)}>Send reminders</Button>} />
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat i={0} label="Reviews completed" num={done} sub={`of ${rows.length}`} icon={Star} />
        <Stat i={1} label="Self reviews" num={rows.filter((r) => r.self).length} sub="Submitted" icon={Target} tone="info" />
        <Stat i={2} label="Avg rating" num={done ? rows.filter((r) => r.mgr).reduce((a, r) => a + r.rating, 0) / done : 0} decimals={1} suffix=" / 5" sub="Manager ratings" icon={TrendingUp} tone="warn" />
        <Stat i={3} label="Feedback given" num={feed.length + 34} sub="This quarter" icon={MessageSquare} tone="vio" />
      </div>
      <LineTabs id="pf" tabs={['Review cycle', 'Rating distribution', 'Continuous feedback']} value={tab} onChange={setTab} />
      <div className="mt-4">
        {tab === 'Review cycle' && <DataTable rows={rows} cols={[
          { key: 'name', header: 'Employee', render: (r: any) => <PersonCell name={r.name} /> },
          { key: 'self', header: 'Self review', render: (r: any) => <Badge tone={r.self ? 'ok' : 'warn'}>{r.self ? 'Submitted' : 'Pending'}</Badge> },
          { key: 'mgr', header: 'Manager review', render: (r: any) => <Badge tone={r.mgr ? 'ok' : 'neu'}>{r.mgr ? 'Done' : 'Pending'}</Badge> },
          { key: 'rating', header: 'Rating', render: (r: any) => r.rating ? <span className="flex items-center gap-1 font-bold"><Star className="h-4 w-4 fill-amber-400 text-amber-400" />{r.rating.toFixed(1)}</span> : '-', sort: (r: any) => r.rating },
          { key: 'x', header: '', render: (r: any) => <Button size="sm" kind={r.mgr ? 'ghost' : 'secondary'} onClick={() => setRate({ ...r, stars: Math.round(r.rating) || 0, note: '' })}>{r.mgr ? 'Edit' : 'Rate'}</Button> },
        ]} />}
        {tab === 'Rating distribution' && <Card title="Rating distribution"><Bars data={[1, 2, 3, 4, 5].map((n) => ({ name: `${n} star`, v: rows.filter((r) => r.mgr && Math.round(r.rating) === n).length }))} /></Card>}
        {tab === 'Continuous feedback' && <div className="grid gap-5 lg:grid-cols-[1fr_1.3fr]">
          <Card title="Give feedback">
            <div className="space-y-4">
              <Field label="To" req><Select value={fb.to} onChange={(v) => setFb({ ...fb, to: v })} options={s.people.map((p) => p.name)} /></Field>
              <Field label="Feedback" req error={fbErr} hint={`${fb.text.length}/300`}><textarea value={fb.text} onChange={(e) => setFb({ ...fb, text: e.target.value.slice(0, 300) })} rows={4} className="w-full rounded-[10px] border border-line p-3 text-[13px] outline-none focus:border-brand-500" placeholder="Be specific about what went well" /></Field>
              <Button icon={Send} onClick={() => { if (fb.text.trim().length < 10) return setFbErr('Write at least 10 characters'); setFbErr(''); setFeed([{ from: 'Anshul Malik', to: fb.to, text: fb.text.trim(), when: 'Just now' }, ...feed]); setFb({ ...fb, text: '' }); toast.success(`Feedback sent to ${fb.to}`); }}>Send feedback</Button>
            </div>
          </Card>
          <Card title="Recent feedback">{feed.map((f, i) => <motion.div key={i + f.text} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="border-b border-line2 py-3 last:border-0"><div className="text-xs text-muted"><b className="text-ink">{f.from}</b> → <b className="text-ink">{f.to}</b> · {f.when}</div><div className="mt-1 text-[13px] text-body">{f.text}</div></motion.div>)}</Card>
        </div>}
      </div>
      <Modal open={!!rate} onClose={() => setRate(null)} width={460} title={`Rate ${rate?.name || ''}`} sub="H2 2026 manager review">
        {rate && <div className="space-y-4 p-6">
          <div className="flex justify-center gap-2">{[1, 2, 3, 4, 5].map((n) => <motion.button whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.9 }} key={n} onClick={() => setRate({ ...rate, stars: n })} aria-label={`${n} stars`}><Star className={`h-9 w-9 ${n <= rate.stars ? 'fill-amber-400 text-amber-400' : 'text-line'}`} /></motion.button>)}</div>
          <Field label="Comments" req error={rate.err}><Input value={rate.note} onChange={(e) => setRate({ ...rate, note: e.target.value })} placeholder="Key strengths and areas to grow" /></Field>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setRate(null)}>Cancel</Button><Button onClick={() => { if (!rate.stars) return setRate({ ...rate, err: 'Select a star rating' }); if (rate.note.trim().length < 10) return setRate({ ...rate, err: 'Comments must be at least 10 characters' }); setRows(rows.map((r) => (r.id === rate.id ? { ...r, mgr: true, rating: rate.stars } : r))); toast.success('Review submitted'); setRate(null); }}>Submit review</Button></div>
        </div>}
      </Modal>
    </div>
  );
}
