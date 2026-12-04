'use client';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Award, Check, X, RotateCcw, Trophy, Crown, Vote, Plus, Download, Star, Clock3 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Card, Stat, Badge, LineTabs, Avatar, Person as PersonCell, Modal, Field, Input, Select, Chips, Toggle } from '@/components/ui';
import { DataTable } from '@/components/table';
import { useEngage, uid } from '@/lib/engage';
import { useApp } from '@/lib/store';
import { downloadCSV } from '@/lib/download';
import { Composer, Feed, RecognizeModal } from './feed';

function Inner({ me, admin }: { me: string; admin: boolean }) {
  const qs = useSearchParams(); const e = useEngage(); const people = useApp((s) => s.people);
  const [tab, setTab] = useState(qs.get('tab') || 'Feed');
  const [give, setGive] = useState(qs.get('give') === '1');
  const [filter, setFilter] = useState('All');
  const [sel, setSel] = useState<string[]>([]);
  const [nom, setNom] = useState(false); const [nf, setNf] = useState({ campaign: e.campaigns.find((c) => c.status === 'Live')?.id || '', nominee: '', reason: '' }); const [nErr, setNErr] = useState<Record<string, string>>({});
  const [camp, setCamp] = useState(false); const [cf, setCf] = useState({ name: '', award: e.awards[0].name, ends: '', rule: 'Manager approval' }); const [cErr, setCErr] = useState<Record<string, string>>({});
  const recos = e.feed.filter((f) => f.kind === 'recognition');
  const pending = recos.filter((f) => f.status === 'Pending');
  const received: Record<string, number> = {}; recos.filter((f) => f.status === 'Live').forEach((f) => f.to?.forEach((n) => (received[n] = (received[n] || 0) + (f.points || 0))));
  const fame = Object.entries(e.points).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const tabs = ['Feed', ...(admin ? ['Approvals'] : []), 'History', 'Wall of fame', 'Nominations', 'Spotlight'];
  const bulk = (ok: boolean) => { if (!sel.length) return toast.error('Select at least one'); sel.forEach((id) => e.approveReco(id, ok)); toast.success(`${sel.length} recognition${sel.length > 1 ? 's' : ''} ${ok ? 'approved' : 'declined'}`, { description: ok ? 'Points credited' : 'Budget returned to the giver' }); setSel([]); };
  const saveNom = () => {
    const x: Record<string, string> = {};
    if (!nf.campaign) x.campaign = 'No live campaign';
    if (!nf.nominee) x.nominee = 'Pick a nominee';
    else if (nf.nominee === me) x.nominee = 'You cannot nominate yourself';
    else if (e.nominations.some((n) => n.campaign === nf.campaign && n.by === me)) x.nominee = 'You have already nominated someone in this campaign';
    if (nf.reason.trim().length < 20) x.reason = 'Explain in at least 20 characters';
    setNErr(x); if (Object.keys(x).length) return;
    e.set({ nominations: [{ id: uid('N'), campaign: nf.campaign, nominee: nf.nominee, by: me, reason: nf.reason.trim(), votes: [] }, ...e.nominations] });
    toast.success(`${nf.nominee} nominated`); setNom(false); setNf({ ...nf, nominee: '', reason: '' });
  };
  const saveCamp = () => {
    const x: Record<string, string> = {};
    if (cf.name.trim().length < 5) x.name = 'Name must be at least 5 characters';
    if (!cf.ends) x.ends = 'Pick an end date'; else if (new Date(cf.ends) <= new Date('2026-12-04')) x.ends = 'End date must be in the future';
    setCErr(x); if (Object.keys(x).length) return;
    e.set({ campaigns: [{ id: uid('CP'), name: cf.name.trim(), award: cf.award, ends: new Date(cf.ends).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }), status: 'Live', rule: cf.rule }, ...e.campaigns] });
    toast.success('Campaign launched', { description: 'Employees can nominate from the app' }); setCamp(false); setCf({ ...cf, name: '', ends: '' });
  };
  return (
    <div>
      <PageHeader title="Recognition" sub="Appreciate, nominate and celebrate great work" actions={<><Button kind="secondary" icon={Vote} onClick={() => setNom(true)}>Nominate</Button><Button icon={Award} onClick={() => setGive(true)}>Recognize</Button></>} />
      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat i={0} label="Recognitions" num={recos.length + 21} sub="This month" icon={Award} />
        <Stat i={1} label="Points given" num={recos.filter((f) => f.status === 'Live').reduce((a, f) => a + (f.points || 0) * (f.to?.length || 1), 0) + 8400} sub="This month" icon={Star} tone="info" />
        <Stat i={2} label="Awaiting approval" num={pending.length} sub="High-value awards" icon={Clock3} tone="warn" />
        <Stat i={3} label="Your budget" num={e.budgets[me] || 0} suffix=" pts" sub="Giving budget left" icon={Crown} tone="vio" />
      </div>
      <LineTabs id="rec" tabs={tabs} value={tab} onChange={setTab} counts={{ Approvals: pending.length }} />
      <div className="mt-5">
        {tab === 'Feed' && <div className="mx-auto max-w-2xl space-y-4"><Composer me={me} onRecognize={() => setGive(true)} /><Chips items={['All', 'Recognitions', 'Posts', 'Polls', 'Celebrations']} value={filter} onChange={setFilter} /><Feed me={me} admin={admin} filter={filter} /></div>}
        {tab === 'Approvals' && <div>
          <div className="mb-3 flex flex-wrap items-center gap-2"><span className="text-[13px] text-muted">{sel.length} selected</span><Button size="sm" icon={Check} onClick={() => bulk(true)}>Approve selected</Button><Button size="sm" kind="secondary" icon={X} onClick={() => bulk(false)}>Decline selected</Button>
            <div className="ml-auto flex items-center gap-2 text-xs font-semibold">Scheduled award reveal<Toggle on={e.awardReveal.on} onChange={(v) => { e.set({ awardReveal: { ...e.awardReveal, on: v } }); toast.success(v ? `Approved awards will be revealed on ${e.awardReveal.at}` : 'Awards go live as soon as approved'); }} /></div></div>
          <DataTable rows={pending} selectable selected={sel} onSelect={setSel} empty="Nothing waiting for approval" cols={[
            { key: 'by', header: 'From', render: (f: any) => <PersonCell name={f.by} /> }, { key: 'to', header: 'To', render: (f: any) => f.to.join(', ') },
            { key: 'award', header: 'Award', render: (f: any) => <b>{f.award}</b> }, { key: 'points', header: 'Points', render: (f: any) => f.points * f.to.length },
            { key: 'text', header: 'Message', render: (f: any) => <span className="line-clamp-2 max-w-xs text-xs">{f.text}</span> },
            { key: 'x', header: '', render: (f: any) => <div className="flex gap-1"><Button size="sm" onClick={() => { e.approveReco(f.id, true); toast.success('Approved and points credited'); }}>Approve</Button><Button size="sm" kind="secondary" onClick={() => { e.approveReco(f.id, false); toast('Declined - budget returned'); }}>Decline</Button></div> },
          ]} />
        </div>}
        {tab === 'History' && <div>
          <div className="mb-3 flex justify-end"><Button size="sm" kind="secondary" icon={Download} onClick={() => downloadCSV('recognition-history', [['ID', 'From', 'To', 'Award', 'Value', 'Points', 'Status', 'Time'], ...recos.map((f) => [f.id, f.by, (f.to || []).join('; '), f.award || '', f.value || '', f.points || 0, f.status || '', f.time])])}>Export</Button></div>
          <DataTable rows={recos} cols={[
            { key: 'time', header: 'When' }, { key: 'by', header: 'From', render: (f: any) => <PersonCell name={f.by} /> }, { key: 'to', header: 'To', render: (f: any) => f.to.join(', ') },
            { key: 'award', header: 'Award' }, { key: 'points', header: 'Points' }, { key: 'status', header: 'Status', render: (f: any) => <Badge tone={f.status === 'Live' ? 'ok' : f.status === 'Pending' ? 'warn' : 'bad'}>{f.status}</Badge> },
            ...(admin ? [{ key: 'x', header: '', render: (f: any) => f.status === 'Live' ? <Button size="sm" kind="secondary" icon={RotateCcw} onClick={() => { e.revokeReco(f.id); toast.success('Award revoked', { description: 'Points taken back and budget returned' }); }}>Revoke</Button> : null }] : []),
          ]} />
        </div>}
        {tab === 'Wall of fame' && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{fame.map(([n, p], i) => (
          <motion.div key={n} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }} className={`relative overflow-hidden rounded-3xl p-5 text-center ${i === 0 ? 'hero-gold text-white' : i < 3 ? 'hero-dark text-white' : 'border border-line bg-white'}`}>
            {i < 3 && <Trophy className="absolute right-3 top-3 h-5 w-5 opacity-70" />}
            <Avatar name={n} size={64} className="mx-auto ring-4 ring-white/40" /><div className="mt-3 font-extrabold">{n}</div><div className="text-xs opacity-80">#{i + 1} · {p.toLocaleString('en-IN')} points</div>
          </motion.div>))}</div>}
        {tab === 'Nominations' && <div className="grid gap-5 xl:grid-cols-[1fr_1.4fr]">
          <Card title="Campaigns" right={admin && <Button size="sm" icon={Plus} onClick={() => setCamp(true)}>New</Button>}>
            {e.campaigns.map((c) => <div key={c.id} className="flex items-center gap-3 border-b border-line2 py-3 last:border-0"><div className="min-w-0 flex-1"><div className="text-[13px] font-bold">{c.name}</div><div className="text-xs text-muted">{c.award} · ends {c.ends} · {c.rule}</div></div><Badge tone={c.status === 'Live' ? 'ok' : c.status === 'Draft' ? 'neu' : 'bad'}>{c.status}</Badge>
              {admin && c.status !== 'Closed' && <Button size="sm" kind="secondary" onClick={() => { e.set({ campaigns: e.campaigns.map((x) => (x.id === c.id ? { ...x, status: x.status === 'Draft' ? 'Live' : 'Closed' } : x)) }); toast.success(c.status === 'Draft' ? 'Campaign launched' : 'Campaign closed'); }}>{c.status === 'Draft' ? 'Launch' : 'Close'}</Button>}</div>)}
          </Card>
          <Card title="Nomination showcase" sub="Vote for the people who deserve it">
            {e.nominations.map((n) => { const voted = n.votes.includes(me); return (
              <div key={n.id} className="flex items-start gap-3 border-b border-line2 py-3 last:border-0"><Avatar name={n.nominee} size={40} />
                <div className="min-w-0 flex-1"><div className="text-[13px]"><b>{n.nominee}</b> <span className="text-muted">nominated by {n.by}</span></div><div className="text-xs text-body">{n.reason}</div><div className="mt-1 text-[11px] text-muted">{e.campaigns.find((c) => c.id === n.campaign)?.name}</div></div>
                <Button size="sm" kind={voted ? 'ghost' : 'secondary'} onClick={() => e.set({ nominations: e.nominations.map((x) => (x.id === n.id ? { ...x, votes: voted ? x.votes.filter((v) => v !== me) : [...x.votes, me] } : x)) })}>{voted ? 'Voted' : 'Vote'} · {n.votes.length}</Button>
                {admin && <Button size="sm" onClick={() => { const c = e.campaigns.find((x) => x.id === n.campaign); const aw = e.awards.find((a) => a.name === c?.award) || e.awards[4]; e.post({ kind: 'recognition', by: me, to: [n.nominee], award: aw.name, value: e.coreValues[0], points: aw.points, status: 'Live', text: `Winner of ${c?.name}: ${n.reason}` }); const st = useEngage.getState(); st.set({ points: { ...st.points, [n.nominee]: (st.points[n.nominee] || 0) + aw.points }, nominations: st.nominations.filter((x) => x.id !== n.id) }); toast.success(`${n.nominee} declared winner`, { description: `${aw.points} points credited` }); }}>Declare winner</Button>}
              </div>); })}
            {!e.nominations.length && <div className="py-6 text-center text-sm text-muted">No nominations yet</div>}
          </Card>
        </div>}
        {tab === 'Spotlight' && <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
          <div className="relative overflow-hidden rounded-[28px] hero-dark p-8 text-white">
            <div className="absolute -right-10 -top-10 h-56 w-56 rounded-full bg-emerald-400/20 blur-2xl" />
            <div className="text-xs font-bold uppercase tracking-widest text-gold">Employee spotlight · December</div>
            <div className="mt-5 flex items-center gap-5"><Avatar name={fame[0]?.[0] || 'Kabir Sethi'} size={96} className="ring-4 ring-gold" /><div><div className="text-3xl font-extrabold">{fame[0]?.[0]}</div><div className="text-sm text-emerald-100/80">{people.find((p) => p.name === fame[0]?.[0])?.role}</div><div className="mt-2 inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-bold">{fame[0]?.[1].toLocaleString('en-IN')} points this year</div></div></div>
            <p className="mt-6 max-w-lg text-sm text-emerald-50/90">Ran Diwali payout operations without a single failure and mentored two new joiners. The most recognised person at Budgetree this year.</p>
          </div>
          <Card title="Most recognised this month">{Object.entries(received).sort((a, b) => b[1] - a[1]).map(([n, p]) => <div key={n} className="flex items-center gap-3 border-b border-line2 py-2.5 last:border-0"><Avatar name={n} size={34} /><span className="flex-1 text-[13px] font-semibold">{n}</span><b className="text-brand-700">+{p}</b></div>)}</Card>
        </div>}
      </div>
      <RecognizeModal open={give} onClose={() => setGive(false)} me={me} />
      <Modal open={nom} onClose={() => setNom(false)} width={520} title="Nominate someone">
        <div className="space-y-4 p-6">
          <Field label="Campaign" req error={nErr.campaign}><Select value={e.campaigns.find((c) => c.id === nf.campaign)?.name || ''} onChange={(v) => setNf({ ...nf, campaign: e.campaigns.find((c) => c.name === v)?.id || '' })} options={e.campaigns.filter((c) => c.status === 'Live').map((c) => c.name)} /></Field>
          <Field label="Nominee" req error={nErr.nominee}><Select value={nf.nominee || 'Select'} onChange={(v) => setNf({ ...nf, nominee: v === 'Select' ? '' : v })} options={['Select', ...people.filter((p) => p.status !== 'Inactive').map((p) => p.name)]} /></Field>
          <Field label="Why do they deserve it?" req error={nErr.reason} hint={`${nf.reason.length}/400`}><textarea rows={4} value={nf.reason} onChange={(ev) => setNf({ ...nf, reason: ev.target.value.slice(0, 400) })} className="w-full rounded-xl border border-line p-3 text-[13px] outline-none focus:border-brand-500" /></Field>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setNom(false)}>Cancel</Button><Button onClick={saveNom}>Submit nomination</Button></div>
        </div>
      </Modal>
      <Modal open={camp} onClose={() => setCamp(false)} width={500} title="New reward campaign">
        <div className="space-y-4 p-6">
          <Field label="Campaign name" req error={cErr.name}><Input value={cf.name} onChange={(ev) => setCf({ ...cf, name: ev.target.value.slice(0, 60) })} placeholder="e.g. Q1 Innovation Awards" /></Field>
          <div className="grid gap-4 sm:grid-cols-2"><Field label="Award"><Select value={cf.award} onChange={(v) => setCf({ ...cf, award: v })} options={e.awards.map((a) => a.name)} /></Field><Field label="Ends on" req error={cErr.ends}><Input type="date" min="2026-12-05" value={cf.ends} onChange={(ev) => setCf({ ...cf, ends: ev.target.value })} /></Field></div>
          <Field label="Governance rule"><Chips items={['Manager approval', 'Jury panel', 'Peer votes', 'Auto-approve']} value={cf.rule} onChange={(v) => setCf({ ...cf, rule: v })} /></Field>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setCamp(false)}>Cancel</Button><Button onClick={saveCamp}>Launch</Button></div>
        </div>
      </Modal>
    </div>
  );
}
export function RecognitionPage({ me, admin }: { me: string; admin: boolean }) { return <Suspense><Inner me={me} admin={admin} /></Suspense>; }
