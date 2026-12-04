'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { UserCheck, CalendarPlus, Route, Award, GraduationCap, Gift, ClipboardList, LogOut, UserPlus, Sparkles, HeartPulse, Star } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Card, Stat, Badge, Select, Modal, Field, Input, Avatar, Person as PersonCell, cn } from '@/components/ui';
import { DataTable } from '@/components/table';
import { useApp } from '@/lib/store';
import { useEngage } from '@/lib/engage';

const STEPS = [
  { k: 'Preboarding & onboarding', d: 'Offer accepted, documents, welcome kit and swag points', icon: UserPlus, tag: 'Onboarding survey' },
  { k: 'Learning & growth', d: 'Mandatory courses and first certifications', icon: GraduationCap, tag: 'Training' },
  { k: 'First recognition', d: 'Appreciated by peers on the feed', icon: Award, tag: 'Recognition feed' },
  { k: 'Probation confirmation', d: 'Manager review and confirmation letter', icon: UserCheck, tag: 'Confirmation letter' },
  { k: 'Performance & motivation', d: 'Goals, reviews and incentives', icon: Star, tag: 'Incentives' },
  { k: 'Wellbeing & engagement', d: 'Mood check-ins, challenges, celebrations', icon: HeartPulse, tag: 'Pulse survey' },
  { k: 'Career milestones', d: 'Work anniversaries and long-service awards', icon: Gift, tag: 'Service award' },
  { k: 'Exit & alumni', d: 'Exit interview, F&F and alumni network', icon: LogOut, tag: 'Exit survey' },
];
export default function Lifecycle() {
  const s = useApp(); const e = useEngage();
  const [who, setWho] = useState('Riya Sen');
  const [ext, setExt] = useState<{ id: string; name: string; to: string; why: string } | null>(null); const [err, setErr] = useState<Record<string, string>>({});
  const prob = s.people.filter((p) => p.type === 'Probation' || p.status === 'Probation' || p.type === 'Intern');
  const p = s.people.find((x) => x.name === who)!;
  const recog = e.feed.some((f) => f.kind === 'recognition' && f.to?.includes(who) && f.status === 'Live');
  const conf = !(p.type === 'Probation' || p.status === 'Probation');
  const done = [true, true, recog, conf, true, e.moods.some((m) => m.by === who), ['Arjun Mehta', 'Kabir Sethi', 'Nisha Kapoor', 'Ishita Rao'].includes(who), p.status === 'Inactive'];
  return (
    <div>
      <PageHeader title="Lifecycle & journey" sub="From offer letter to alumni - every step in one view" />
      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat i={0} label="On probation / interns" num={prob.length} sub="Need confirmation" icon={UserCheck} tone="warn" />
        <Stat i={1} label="Confirmed this quarter" num={4} sub="Letters issued" icon={Award} />
        <Stat i={2} label="Anniversaries in Dec" num={3} sub="Auto awards on" icon={Gift} tone="info" />
        <Stat i={3} label="Exits in progress" num={s.people.filter((x) => x.status === 'Inactive').length} sub="F&F pending" icon={LogOut} tone="bad" />
      </div>
      <Card title="Probation & confirmations" pad={false} className="mb-6">
        <DataTable rows={prob} empty="No one is on probation" cols={[{ key: 'name', header: 'Employee', render: (x: any) => <PersonCell name={x.name} sub={`${x.role} · ${x.id}`} /> }, { key: 'doj', header: 'Joined' }, { key: 'manager', header: 'Manager' }, { key: 'type', header: 'Type', render: (x: any) => <Badge tone="warn">{x.type === 'Intern' ? 'Intern' : 'Probation'}</Badge> },
          { key: 'a', header: '', render: (x: any) => <div className="flex gap-1.5"><Button size="sm" kind="secondary" icon={CalendarPlus} onClick={() => { setErr({}); setExt({ id: x.id, name: x.name, to: '', why: '' }); }}>Extend</Button><Button size="sm" icon={UserCheck} onClick={() => { s.updatePerson(x.id, { type: 'Full Time', status: 'Active' }); toast.success(`${x.name} confirmed`, { description: 'Confirmation letter sent for e-sign' }); }}>Confirm</Button></div> }]} />
      </Card>
      <Card title="Employee journey" sub="Onboarding to retirement - engage at every step" right={<Select value={who} onChange={setWho} options={s.people.map((x) => x.name)} className="w-52" />}>
        <div className="mb-5 flex items-center gap-3 rounded-2xl bg-soft p-3"><Avatar name={who} size={44} /><div><b className="text-[14px]">{who}</b><div className="text-xs text-muted">{p.role} · joined {p.doj} · {p.type}</div></div><div className="ml-auto text-right"><div className="text-xl font-extrabold text-gold-grad">{done.filter(Boolean).length}/{STEPS.length}</div><div className="text-[11px] text-muted">milestones</div></div></div>
        <div className="relative">
          <div className="absolute left-[19px] top-2 bottom-2 w-px bg-line md:left-0 md:right-0 md:top-[19px] md:bottom-auto md:h-px md:w-auto" />
          <div className="grid gap-4 md:grid-cols-8">{STEPS.map((st, i) => (
            <motion.div key={st.k} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="relative flex gap-3 md:flex-col md:gap-2">
              <span className={cn('relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-4 ring-white', done[i] ? 'bg-brand-700 text-white' : 'bg-soft text-muted ring-1')}><st.icon className="h-[18px] w-[18px]" /></span>
              <div><div className={cn('text-[12px] font-bold', done[i] ? 'text-ink' : 'text-muted')}>{st.k}</div><div className="text-[11px] text-muted">{st.d}</div><span className={cn('mt-1.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold', done[i] ? 'bg-gold-soft text-gold' : 'bg-soft text-muted')}>{st.tag}</span></div>
            </motion.div>))}</div>
        </div>
        <div className="mt-5 flex items-center gap-2 rounded-2xl bg-brand-50 p-3 text-[13px] text-brand-800"><Sparkles className="h-4 w-4 shrink-0" />{!recog ? `${who.split(' ')[0]} has not been recognised yet. A quick recognition in the first months improves retention.` : !conf ? `${who.split(' ')[0]} is due for confirmation. Review and confirm above.` : `${who.split(' ')[0]} is on a healthy journey. Next milestone: work anniversary.`}</div>
      </Card>
      <Modal open={!!ext} onClose={() => setExt(null)} width={440} title={`Extend probation - ${ext?.name || ''}`}>
        {ext && <div className="space-y-4 p-6"><Field label="Extend until" req error={err.to}><Input type="date" min="2026-12-05" value={ext.to} onChange={(ev) => setExt({ ...ext, to: ev.target.value })} /></Field><Field label="Reason" req error={err.why}><Input value={ext.why} onChange={(ev) => setExt({ ...ext, why: ev.target.value.slice(0, 160) })} /></Field>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setExt(null)}>Cancel</Button><Button onClick={() => { const x: Record<string, string> = {}; if (!ext.to || new Date(ext.to) <= new Date('2026-12-04')) x.to = 'Pick a future date'; else if (new Date(ext.to) > new Date('2027-06-04')) x.to = 'Maximum extension is 6 months'; if (ext.why.trim().length < 10) x.why = 'Give a reason (10+ characters)'; setErr(x); if (Object.keys(x).length) return; toast.success(`Probation extended for ${ext.name}`, { description: 'Extension letter sent for e-sign' }); setExt(null); }}>Extend</Button></div></div>}
      </Modal>
      <ClipboardList className="hidden" /><Route className="hidden" />
    </div>
  );
}
