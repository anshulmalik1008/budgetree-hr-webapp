'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { ScrollText, CheckCircle2, Clock, Plus, Send, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Stat, Badge, Modal, Field, Input, Select, Check, Avatar, Progress, Drawer } from '@/components/ui';
import { useApp } from '@/lib/store';
import { useEngage, uid } from '@/lib/engage';

export default function Policies() {
  const e = useEngage(); const people = useApp((s) => s.people).filter((p) => p.status !== 'Inactive');
  const [add, setAdd] = useState<any>(null); const [err, setErr] = useState<Record<string, string>>({}); const [view, setView] = useState<string | null>(null);
  const v = e.policies.find((p) => p.id === view);
  const pct = (a: string[]) => Math.round((a.length / people.length) * 100);
  return (
    <div>
      <PageHeader title="Policies" sub="Publish policies and track who has read and accepted them" actions={<Button icon={Plus} onClick={() => { setErr({}); setAdd({ title: '', cat: 'Leave', body: '', required: true }); }}>Publish policy</Button>} />
      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat i={0} label="Policies" num={e.policies.length} sub="Live" icon={ScrollText} />
        <Stat i={1} label="Need acceptance" num={e.policies.filter((p) => p.required).length} sub="Signed in the app" icon={CheckCircle2} tone="info" />
        <Stat i={2} label="Avg acceptance" num={Math.round(e.policies.reduce((a, p) => a + pct(p.ack), 0) / e.policies.length)} suffix="%" sub="Across policies" icon={CheckCircle2} tone="vio" />
        <Stat i={3} label="Pending people" num={new Set(e.policies.filter((p) => p.required).flatMap((p) => people.filter((x) => !p.ack.includes(x.name)).map((x) => x.name))).size} sub="Have not accepted" icon={Clock} tone="warn" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">{e.policies.map((p, i) => (
        <motion.div key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="rounded-3xl border border-line/80 bg-white p-5 shadow-card">
          <div className="flex items-start gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-soft text-gold"><ScrollText className="h-5 w-5" /></span><div className="min-w-0 flex-1"><div className="font-bold text-ink">{p.title}</div><div className="text-xs text-muted">{p.cat} · {p.version} · {p.date}</div></div>{p.required ? <Badge tone="info">Acceptance required</Badge> : <Badge tone="neu">Read only</Badge>}</div>
          <p className="mt-3 line-clamp-2 text-[13px] text-body">{p.body}</p>
          <div className="mt-4 flex items-center gap-3"><div className="flex-1"><div className="mb-1 flex justify-between text-xs"><span className="text-muted">Accepted</span><b>{p.ack.length}/{people.length}</b></div><Progress value={pct(p.ack)} /></div>
            <Button size="sm" kind="secondary" icon={Eye} onClick={() => setView(p.id)}>Details</Button></div>
        </motion.div>))}</div>
      <Drawer open={!!v} onClose={() => setView(null)} title={v?.title || ''} sub={v ? `${v.version} · published ${v.date}` : ''} width={520}>
        {v && <div className="space-y-4 p-6"><p className="rounded-2xl bg-soft p-4 text-[13px] leading-relaxed text-body">{v.body}</p>
          <div className="flex items-center justify-between"><b className="text-sm">Not accepted yet ({people.filter((x) => !v.ack.includes(x.name)).length})</b><Button size="sm" icon={Send} onClick={() => toast.success('Reminder sent on the app and email')}>Remind all</Button></div>
          {people.filter((x) => !v.ack.includes(x.name)).map((x) => <div key={x.id} className="flex items-center gap-2.5"><Avatar name={x.name} size={28} /><span className="text-[13px]">{x.name}</span></div>)}
          <b className="block pt-2 text-sm">Accepted ({v.ack.length})</b><div className="flex flex-wrap gap-1.5">{v.ack.map((n) => <span key={n} className="flex items-center gap-1 rounded-full bg-brand-50 py-0.5 pl-0.5 pr-2 text-xs font-semibold text-brand-800"><Avatar name={n} size={20} />{n}</span>)}</div></div>}
      </Drawer>
      <Modal open={!!add} onClose={() => setAdd(null)} width={560} title="Publish policy">
        {add && <div className="space-y-4 p-6"><div className="grid gap-4 sm:grid-cols-[1fr_160px]"><Field label="Title" req error={err.title}><Input value={add.title} onChange={(ev) => setAdd({ ...add, title: ev.target.value.slice(0, 60) })} /></Field><Field label="Category"><Select value={add.cat} onChange={(v2) => setAdd({ ...add, cat: v2 })} options={['Leave', 'Finance', 'Conduct', 'Work', 'IT & security', 'Benefits']} /></Field></div>
          <Field label="Policy text" req error={err.body} hint={`${add.body.length}/3000`}><textarea rows={7} value={add.body} onChange={(ev) => setAdd({ ...add, body: ev.target.value.slice(0, 3000) })} className="w-full rounded-xl border border-line bg-white p-3 text-[13px] outline-none focus:border-brand-500" /></Field>
          <label className="flex items-center gap-2 text-[13px]"><Check on={add.required} onChange={(v2) => setAdd({ ...add, required: v2 })} />Employees must accept it in the app</label>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setAdd(null)}>Cancel</Button><Button onClick={() => { const x: Record<string, string> = {}; if (add.title.trim().length < 5) x.title = 'Title must be at least 5 characters'; else if (e.policies.some((p) => p.title.toLowerCase() === add.title.trim().toLowerCase())) x.title = 'A policy with this title exists'; if (add.body.trim().length < 50) x.body = 'Policy text must be at least 50 characters'; setErr(x); if (Object.keys(x).length) return; e.set({ policies: [{ id: uid('PO'), title: add.title.trim(), cat: add.cat, version: 'v1', date: '04 Dec 2026', body: add.body.trim(), ack: [], required: add.required }, ...e.policies] }); toast.success('Policy published', { description: 'Everyone is notified on the app' }); setAdd(null); }}>Publish</Button></div></div>}
      </Modal>
    </div>
  );
}
