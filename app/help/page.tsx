'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, Mail, MessageCircle, CalendarCheck, ChevronDown, BookOpen, PlayCircle } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Card, Modal, Field, Input, Select, SearchBox } from '@/components/ui';
import { V } from '@/lib/validate';

const FAQ = [
  ['How do I add a new employee?', 'Go to My Team and click Add staff. Enter the mobile number to verify and add instantly (₹100 per verification) or fill the form manually.'],
  ['How is salary calculated?', 'Earned salary = monthly CTC × paid days ÷ 30. PF is 12% of basic (capped at ₹15,000), professional tax and TDS are deducted as per rules.'],
  ['How do I pay salaries?', 'Finalize payroll, then click Pay via Budgetree. Money goes from your wallet to verified bank accounts. Payments over ₹10,000 need an OTP.'],
  ['What does bank verification cost?', 'Penny-drop verification is ₹10 per account and confirms the account holder name before salary is sent.'],
  ['Can staff apply leave from the app?', 'Yes. Requests show under Requests and Leave Management for approval.'],
  ['How do I reset demo data?', 'Open the profile menu at the top right and pick Reset demo data.'],
];
export default function Help() {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<number | null>(0);
  const [demo, setDemo] = useState(false);
  const [f, setF] = useState({ name: '', phone: '', email: '', date: '', slot: '11:00 AM' });
  const [err, setErr] = useState<Record<string, string>>({});
  const book = () => {
    const e: Record<string, string> = {};
    const n = V.name(f.name); if (n) e.name = n;
    const m = V.mobile(f.phone); if (m) e.phone = m;
    const em = V.email(f.email); if (em) e.email = em;
    if (!f.date) e.date = 'Pick a date'; else if (new Date(f.date) <= new Date('2026-12-01')) e.date = 'Pick a future date'; else if ([0, 6].includes(new Date(f.date).getDay())) e.date = 'Demos run Monday to Friday';
    setErr(e); if (Object.keys(e).length) return;
    toast.success('Demo booked', { description: `${new Date(f.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} at ${f.slot}. Invite sent to ${f.email}` }); setDemo(false);
  };
  const list = FAQ.filter(([a, b]) => (a + b).toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <PageHeader title="Help & Support" sub="Guides, FAQs and a real person when you need one" />
      <div className="mb-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[[Phone, 'Call us', '+91 91939 11100', () => (window.location.href = 'tel:+919193911100')], [Mail, 'Email', 'sales@budgetree.in', () => (window.location.href = 'mailto:sales@budgetree.in?subject=Budgetree HR support')], [MessageCircle, 'WhatsApp', 'Chat with support', () => window.open('https://wa.me/919193911100', '_blank')], [CalendarCheck, 'Book a demo', '30 min walkthrough', () => setDemo(true)]].map(([I, t, d, fn]: any, i) => (
          <motion.button key={t} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} whileHover={{ y: -3 }} onClick={fn} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4 text-left shadow-card">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100 text-brand-700"><I className="h-5 w-5" /></span><div><b className="text-[14px]">{t}</b><div className="text-xs text-muted">{d}</div></div>
          </motion.button>))}
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Card title="Frequently asked questions" right={<SearchBox value={q} onChange={setQ} placeholder="Search help" className="w-56" />}>
          {list.length === 0 && <div className="py-6 text-center text-sm text-muted">No answers match "{q}"</div>}
          {list.map(([a, b], i) => (
            <div key={a} className="border-b border-line2 last:border-0">
              <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between py-3.5 text-left text-[13px] font-semibold">{a}<ChevronDown className={`h-4 w-4 transition ${open === i ? 'rotate-180' : ''}`} /></button>
              <AnimatePresence>{open === i && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden"><div className="pb-4 text-[13px] text-body">{b}</div></motion.div>}</AnimatePresence>
            </div>))}
        </Card>
        <Card title="Guides">{[['Getting started in 10 minutes', BookOpen], ['Running your first payroll', PlayCircle], ['Setting up attendance rules', PlayCircle], ['Statutory compliance basics', BookOpen]].map(([t, I]: any) => <button key={t} onClick={() => toast('Guide opens in a new tab in the live product')} className="flex w-full items-center gap-3 border-b border-line2 py-3 text-left text-[13px] font-semibold last:border-0 hover:text-brand-700"><I className="h-4 w-4 text-brand-700" />{t}</button>)}</Card>
      </div>
      <Modal open={demo} onClose={() => setDemo(false)} width={500} title="Book a demo" sub="A product specialist will walk you through Budgetree HR">
        <div className="grid gap-4 p-6 sm:grid-cols-2">
          <Field label="Full name" req error={err.name}><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value.slice(0, 50) })} /></Field>
          <Field label="Mobile" req error={err.phone}><Input value={f.phone} inputMode="numeric" onChange={(e) => setF({ ...f, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} placeholder="10-digit mobile" /></Field>
          <div className="sm:col-span-2"><Field label="Work email" req error={err.email}><Input value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field></div>
          <Field label="Date" req error={err.date}><Input type="date" min="2026-12-02" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
          <Field label="Time slot"><Select value={f.slot} onChange={(v) => setF({ ...f, slot: v })} options={['11:00 AM', '12:30 PM', '03:00 PM', '05:00 PM']} /></Field>
          <div className="flex justify-end gap-2.5 sm:col-span-2"><Button kind="secondary" onClick={() => setDemo(false)}>Cancel</Button><Button onClick={book}>Book demo</Button></div>
        </div>
      </Modal>
    </div>
  );
}
