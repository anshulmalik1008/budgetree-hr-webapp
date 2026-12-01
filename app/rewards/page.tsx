'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Trophy, Coins, Gift, Award, Plus, Crown } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Stat, Avatar, Card, Modal, Field, Input, Select, Chips, Badge } from '@/components/ui';
import { useApp, useUI } from '@/lib/store';
import { inr } from '@/lib/data';

const BADGES = ['Star performer', 'Team player', 'Customer hero', 'Innovator', 'Above & beyond'];
export default function Rewards() {
  const s = useApp(); const { openPayment } = useUI();
  const [pts, setPts] = useState<Record<string, number>>({ 'Kabir Sethi': 4200, 'Riya Sen': 3650, 'Arjun Mehta': 3100, 'Sara Khan': 2800, 'Nisha Kapoor': 2400, 'Dev Sharma': 1900, 'Meera Iyer': 1500 });
  const [wall, setWall] = useState([{ to: 'Kabir Sethi', from: 'Anshul Malik', badge: 'Customer hero', pts: 500, msg: 'Zero failed payouts during Diwali rush' }, { to: 'Riya Sen', from: 'Nisha Kapoor', badge: 'Team player', pts: 300, msg: 'Covered two shifts for the team' }]);
  const [give, setGive] = useState(false);
  const [f, setF] = useState({ to: s.people[1].name, badge: BADGES[0], pts: '500', msg: '' });
  const [err, setErr] = useState<Record<string, string>>({});
  const [budget, setBudget] = useState(25000);
  const board = Object.entries(pts).sort((a, b) => b[1] - a[1]);
  const send = () => {
    const e: Record<string, string> = {}; const p = Number(f.pts);
    if (!p || p < 50 || p > 5000) e.pts = 'Points must be 50 - 5,000';
    else if (p / 10 > budget) e.pts = `Not enough budget (${inr(budget)} left)`;
    if (f.msg.trim().length < 10) e.msg = 'Message must be at least 10 characters';
    setErr(e); if (Object.keys(e).length) return;
    setPts({ ...pts, [f.to]: (pts[f.to] || 0) + p }); setBudget(budget - p / 10);
    setWall([{ to: f.to, from: 'Anshul Malik', badge: f.badge, pts: p, msg: f.msg.trim() }, ...wall]);
    confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 }, colors: ['#047857', '#0DA678', '#FBBF24'] });
    toast.success(`${p} points sent to ${f.to}`); setGive(false); setF({ ...f, msg: '' });
  };
  const topUp = (amt: number) => openPayment({ title: 'Top up rewards budget', subtitle: '1 point = ₹0.10 · redeemable on the SiriPay redemption portal', amount: amt, purpose: 'Rewards budget top-up', source: 'either', lines: [{ label: 'Budget', value: inr(amt) }, { label: 'Points', value: (amt * 10).toLocaleString('en-IN') }], onSuccess: () => { setBudget((b) => b + amt); toast.success(`${inr(amt)} added to rewards budget`); } });
  return (
    <div>
      <PageHeader title="Rewards & Recognition" sub="Points, badges and the team wall - redeem on 500+ gift card brands" actions={<><Button kind="secondary" icon={Coins} onClick={() => topUp(10000)}>Top up budget</Button><Button icon={Award} onClick={() => setGive(true)}>Give reward</Button></>} />
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat i={0} label="Budget left" num={budget} prefix="₹" sub="Dec 2026" icon={Coins} />
        <Stat i={1} label="Points given" num={Object.values(pts).reduce((a, b) => a + b, 0)} sub="This year" icon={Trophy} tone="info" />
        <Stat i={2} label="Redeemed" num={8420} prefix="₹" sub="Gift cards & vouchers" icon={Gift} tone="vio" />
        <Stat i={3} label="Recognitions" num={wall.length + 46} sub="This quarter" icon={Award} tone="warn" />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_1.4fr]">
        <Card title="Leaderboard" sub="Points this year">
          {board.map(([n, p], i) => (
            <motion.div layout key={n} className="flex items-center gap-3 border-b border-line2 py-2.5 last:border-0">
              <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${i === 0 ? 'bg-amber-400 text-white' : i === 1 ? 'bg-slate-300' : i === 2 ? 'bg-orange-300' : 'bg-soft text-muted'}`}>{i === 0 ? <Crown className="h-3.5 w-3.5" /> : i + 1}</span>
              <Avatar name={n} size={34} /><span className="flex-1 text-[13px] font-semibold">{n}</span><b className="text-brand-700">{p.toLocaleString('en-IN')}</b>
            </motion.div>))}
        </Card>
        <Card title="Recognition wall" right={<Button size="sm" kind="ghost" icon={Plus} onClick={() => setGive(true)}>Recognise</Button>}>
          <div className="grid gap-3 sm:grid-cols-2">
            {wall.map((w, i) => (
              <motion.div key={i + w.msg} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="rounded-xl border border-line bg-gradient-to-br from-brand-50 to-white p-4">
                <div className="flex items-center gap-2"><Avatar name={w.to} size={36} /><div><b className="text-[13px]">{w.to}</b><div className="text-[11px] text-muted">from {w.from}</div></div></div>
                <div className="mt-2 flex gap-1.5"><Badge tone="vio">{w.badge}</Badge><Badge tone="warn">+{w.pts} pts</Badge></div>
                <div className="mt-2 text-[13px] text-body">“{w.msg}”</div>
              </motion.div>))}
          </div>
        </Card>
      </div>
      <Modal open={give} onClose={() => setGive(false)} width={500} title="Give a reward" sub="Points land in the employee's SiriPay wallet">
        <div className="space-y-4 p-6">
          <Field label="Employee" req><Select value={f.to} onChange={(v) => setF({ ...f, to: v })} options={s.people.filter((p) => p.status !== 'Inactive').map((p) => p.name)} /></Field>
          <Field label="Badge"><Chips items={BADGES} value={f.badge} onChange={(v) => setF({ ...f, badge: v })} /></Field>
          <Field label="Points" req error={err.pts} hint={Number(f.pts) ? `= ${inr(Number(f.pts) / 10)}` : undefined}><Input value={f.pts} onChange={(e) => setF({ ...f, pts: e.target.value.replace(/\D/g, '').slice(0, 4) })} /></Field>
          <Field label="Message" req error={err.msg}><Input value={f.msg} onChange={(e) => setF({ ...f, msg: e.target.value.slice(0, 140) })} placeholder="What did they do great?" /></Field>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setGive(false)}>Cancel</Button><Button onClick={send}>Send reward</Button></div>
        </div>
      </Modal>
    </div>
  );
}
