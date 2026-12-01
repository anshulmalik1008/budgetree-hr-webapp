'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Cake, PartyPopper, Gift, MessageCircleHeart, Heart } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Avatar, Card, Badge, Modal, Field, Input, Chips, Toggle } from '@/components/ui';
import { useApp, useUI } from '@/lib/store';
import { inr } from '@/lib/data';

const EVENTS = [
  { who: 'Riya Sen', kind: 'Birthday', when: 'Today', date: '01 Dec' },
  { who: 'Arjun Mehta', kind: 'Work anniversary', when: 'Tomorrow', date: '02 Dec', years: 3 },
  { who: 'Meera Iyer', kind: 'Birthday', when: 'In 4 days', date: '05 Dec' },
  { who: 'Kabir Sethi', kind: 'Work anniversary', when: 'In 9 days', date: '10 Dec', years: 5 },
  { who: 'Sara Khan', kind: 'Birthday', when: 'In 17 days', date: '18 Dec' },
  { who: 'Dev Sharma', kind: 'Work anniversary', when: 'In 22 days', date: '23 Dec', years: 1 },
];
export default function Celebrations() {
  const s = useApp(); const { openPayment } = useUI();
  const [wish, setWish] = useState<any>(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [sent, setSent] = useState<Record<string, string>>({});
  const [auto, setAuto] = useState(true);
  const [amt, setAmt] = useState('₹1,000');
  const go = (e: any, gift: boolean) => {
    if (msg.trim().length < 5) return setErr('Write a wish of at least 5 characters');
    setErr(''); const a = Number(amt.replace(/\D/g, '')); setWish(null);
    const done = () => { setSent({ ...sent, [e.who]: gift ? 'Wish + gift sent' : 'Wish sent' }); confetti({ particleCount: 150, spread: 90, origin: { y: 0.5 } }); toast.success(`${gift ? 'Gift and wish' : 'Wish'} sent to ${e.who}`); setMsg(''); };
    if (!gift) return done();
    openPayment({ title: `${e.kind} gift for ${e.who}`, subtitle: 'SuperGift multi-brand card · redeem on 500+ brands', amount: a, purpose: `${e.kind} gift - ${e.who}`, source: 'either', lines: [{ label: 'Gift card', value: inr(a) }, { label: 'Delivery', value: 'Instant on SiriPay app and WhatsApp' }], onSuccess: done });
  };
  return (
    <div>
      <PageHeader title="Celebrations" sub="Birthdays and work anniversaries this month" />
      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <div className="grid gap-4 md:grid-cols-2">
          {EVENTS.map((e, i) => (
            <motion.div key={e.who} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className={`relative overflow-hidden rounded-2xl border p-5 shadow-card ${e.when === 'Today' ? 'border-transparent bg-brand text-white' : 'border-line bg-white'}`}>
              {e.when === 'Today' && <motion.div className="absolute right-4 top-4" animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 2.4 }}><PartyPopper className="h-8 w-8 text-amber-300" /></motion.div>}
              <div className="flex items-center gap-3"><Avatar name={e.who} size={48} ring /><div><b className="text-[15px]">{e.who}</b><div className={`text-xs ${e.when === 'Today' ? 'text-brand-100' : 'text-muted'}`}>{e.kind}{e.years ? ` · ${e.years} year${e.years > 1 ? 's' : ''}` : ''} · {e.date}</div></div></div>
              <div className="mt-3"><Badge tone={e.when === 'Today' ? 'warn' : 'info'}>{e.when}</Badge></div>
              <div className="mt-4">{sent[e.who] ? <div className={`flex items-center gap-1.5 text-[13px] font-semibold ${e.when === 'Today' ? 'text-white' : 'text-brand-700'}`}><Heart className="h-4 w-4 fill-current" />{sent[e.who]}</div> : <Button size="sm" kind={e.when === 'Today' ? 'secondary' : 'primary'} icon={e.kind === 'Birthday' ? Cake : Gift} onClick={() => { setWish(e); setMsg(e.kind === 'Birthday' ? `Happy birthday ${e.who.split(' ')[0]}! Have a great year ahead.` : `Congratulations on ${e.years} year${(e.years || 0) > 1 ? 's' : ''} with Budgetree, ${e.who.split(' ')[0]}!`); }}>Wish{e.when === 'Today' ? ' now' : ''}</Button>}</div>
            </motion.div>))}
        </div>
        <Card title="Automation">
          <div className="flex items-center justify-between py-2 text-[13px] font-semibold">Auto-send wishes on the app<Toggle on={auto} onChange={(v) => { setAuto(v); toast.success(v ? 'Auto wishes on' : 'Auto wishes off'); }} /></div>
          <div className="mt-3 text-[13px] font-semibold">Default gift amount</div><div className="mt-2"><Chips items={['₹500', '₹1,000', '₹2,000', '₹5,000']} value={amt} onChange={setAmt} /></div>
          <div className="mt-5 rounded-xl bg-soft p-4 text-xs text-body"><MessageCircleHeart className="mb-1 h-5 w-5 text-brand-700" />Wishes are posted on the company feed and sent on WhatsApp. Gifts are SuperGift cards from Budgetree.</div>
        </Card>
      </div>
      <Modal open={!!wish} onClose={() => setWish(null)} width={480} title={`Wish ${wish?.who || ''}`} sub={wish?.kind}>
        {wish && <div className="space-y-4 p-6">
          <Field label="Message" req error={err}><Input value={msg} onChange={(e) => setMsg(e.target.value.slice(0, 160))} /></Field>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => go(wish, false)}>Send wish only</Button><Button icon={Gift} onClick={() => go(wish, true)}>Wish + {amt} gift</Button></div>
        </div>}
      </Modal>
    </div>
  );
}
