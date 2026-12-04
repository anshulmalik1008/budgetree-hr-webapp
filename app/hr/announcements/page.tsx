'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Megaphone, Send, Clock, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Card, Button, Badge, Field, Input, Select, Toggle } from '@/components/ui';
import { useApp } from '@/lib/store';

export default function Announcements() {
  const s = useApp();
  const [t, setT] = useState('');
  const [m, setM] = useState('');
  const [aud, setAud] = useState('All staff (14)');
  const [push, setPush] = useState(true);
  const [ack, setAck] = useState(false);
  const [touched, setTouched] = useState(false);
  const e = { t: t.trim().length < 5 ? 'Title must be at least 5 characters' : null, m: m.trim().length < 20 ? 'Message must be at least 20 characters' : null };
  const send = (when: string) => {
    setTouched(true);
    if (e.t || e.m) return toast.error('Please fix the highlighted fields');
    s.set({ announcements: [{ title: t.trim(), by: 'Anshul Malik', date: when === 'now' ? '01 Dec 2026' : 'Scheduled · 02 Dec, 10:00 AM', body: m.trim(), reads: when === 'now' ? '0 / 14 read' : 'Scheduled' }, ...s.announcements] });
    toast.success(when === 'now' ? `Announcement sent to ${aud}${push ? ' via push & WhatsApp' : ''}` : 'Announcement scheduled for tomorrow 10:00 AM');
    setT(''); setM(''); setTouched(false);
  };
  return (
    <div>
      <PageHeader title="Announcements" sub="Share updates with the whole company or selected teams" />
      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-4">
          <AnimatePresence>
            {s.announcements.map((a, i) => (
              <motion.div layout key={a.title + a.date} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 30 }} transition={{ delay: i * 0.04 }} className="rounded-2xl border border-line bg-white p-5 shadow-card">
                <div className="flex gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700"><Megaphone className="h-5 w-5" /></span>
                  <div className="flex-1"><div className="text-[15px] font-bold">{a.title}</div><div className="text-xs text-muted">{a.by} · {a.date}</div></div>
                  <button aria-label="Delete" onClick={() => { s.set({ announcements: s.announcements.filter((x) => x !== a) }); toast('Announcement deleted'); }} className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                </div>
                <p className="mt-3 text-[13px] leading-relaxed text-body">{a.body}</p>
                <div className="mt-3 flex gap-2"><Badge tone="neu">All staff</Badge><Badge>{a.reads}</Badge></div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <Card title="New announcement" className="h-fit xl:sticky xl:top-24">
          <div className="space-y-4">
            <Field label="Title" req error={touched ? e.t : null}><Input value={t} onChange={(x) => setT(x.target.value.slice(0, 80))} placeholder="e.g. Team offsite on 19 Dec" /></Field>
            <Field label="Message" req error={touched ? e.m : null} hint={`${m.length}/600`}><textarea value={m} onChange={(x) => setM(x.target.value.slice(0, 600))} rows={5} className="w-full rounded-[10px] border border-line p-3 text-[13px] outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100" placeholder="Write your announcement" /></Field>
            <Field label="Audience"><Select value={aud} onChange={setAud} options={['All staff (14)', 'Noida HQ (12)', 'Bengaluru (2)', 'Engineering (3)', 'Managers (4)']} /></Field>
            <div className="flex items-center justify-between text-[13px] font-semibold">Send push & WhatsApp <Toggle on={push} onChange={setPush} /></div>
            <div className="flex items-center justify-between text-[13px] font-semibold">Require acknowledgement <Toggle on={ack} onChange={setAck} /></div>
            <div className="flex gap-2.5"><Button kind="secondary" icon={Clock} className="flex-1" onClick={() => send('later')}>Schedule</Button><Button icon={Send} className="flex-1" onClick={() => send('now')}>Send now</Button></div>
          </div>
        </Card>
      </div>
    </div>
  );
}
