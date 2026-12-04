'use client';
import { Glyph, Tile, MoodIcon, IconPick } from '@/components/glyph';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { celebrate } from '@/lib/celebrate';
import { toast } from 'sonner';
import { cn } from '@/components/ui';
import { AppHeader, ACard, ABtn, Seg, useMe } from '@/components/app-ui';
import { useEngage } from '@/lib/engage';
const Q = [{ q: 'In which year did Budgetree start?', o: ['2016', '2019', '2021', '2023'], a: 1 }, { q: 'Which brand runs Budgetree cards and portals?', o: ['SiriPay', 'PayZap', 'GiftLy', 'CashKart'], a: 0 }, { q: 'How many gift card brands do we offer?', o: ['50+', '120+', '300+', '500+'], a: 3 }, { q: 'Which is NOT one of our core values?', o: ['Own it', 'Move fast', 'Win alone', 'Customer first'], a: 2 }];
const SEG = [10, 50, 20, 100, 5, 30];
export default function Games() {
  const me = useMe(); const e = useEngage(); const [tab, setTab] = useState('Quiz');
  const [i, setI] = useState(0); const [pick, setPick] = useState<number | null>(null); const [score, setScore] = useState(0); const [rot, setRot] = useState(0); const [spinning, setSpinning] = useState(false);
  const credit = (p: number) => e.set({ points: { ...e.points, [me.name]: (e.points[me.name] || 0) + p } });
  const answer = (k: number) => { if (pick !== null) return; setPick(k); const ok = k === Q[i].a; if (ok) setScore((s) => s + 1); setTimeout(() => { if (i + 1 < Q.length) { setI(i + 1); setPick(null); } else { const pts = (score + (ok ? 1 : 0)) * 20; credit(pts); e.set({ quizDone: true }); celebrate(); toast.success(`Quiz done! +${pts} points`); } }, 900); };
  const spin = () => { if (e.lastSpin === '04 Dec') return toast.error('You already spun today. Come back tomorrow!'); setSpinning(true); const k = Math.floor(Math.random() * SEG.length); const target = 360 * 5 + (360 - k * 60 - 30); setRot(target); setTimeout(() => { setSpinning(false); credit(SEG[k]); e.set({ lastSpin: '04 Dec' }); celebrate(); toast.success(`You won ${SEG[k]} points!`); }, 3200); };
  return (<div><AppHeader title="Games zone" back="/app/menu" /><div className="px-4"><Seg id="gm" items={['Quiz', 'Spin the wheel']} value={tab} onChange={setTab} />
    {tab === 'Quiz' && (e.quizDone ? <ACard className="mt-4 text-center"><Glyph e="🧠" className="mx-auto h-12 w-12 text-gold" /><div className="mt-2 font-bold">Quiz completed</div><div className="text-xs text-muted">A new quiz drops every Monday</div></ACard> : <div className="mt-4">
      <div className="mb-2 flex justify-between text-xs font-bold text-muted"><span>Question {i + 1} of {Q.length}</span><span>20 pts each</span></div>
      <ACard><div className="text-[17px] font-bold">{Q[i].q}</div><div className="mt-4 space-y-2">{Q[i].o.map((o, k) => <motion.button key={o} whileTap={{ scale: 0.97 }} onClick={() => answer(k)} className={cn('w-full rounded-2xl p-3.5 text-left text-[14px] font-bold transition', pick === null ? 'bg-soft' : k === Q[i].a ? 'bg-brand-50 text-brand-700' : pick === k ? 'bg-red-100 text-red-700' : 'bg-soft opacity-50')}>{o}</motion.button>)}</div></ACard></div>)}
    {tab === 'Spin the wheel' && <div className="mt-6 flex flex-col items-center"><div className="relative"><div className="absolute left-1/2 top-[-10px] z-10 h-0 w-0 -translate-x-1/2 border-x-[12px] border-t-[20px] border-x-transparent border-t-gold" />
      <motion.div animate={{ rotate: rot }} transition={{ duration: 3, ease: [0.17, 0.67, 0.2, 1] }} className="relative h-64 w-64 rounded-full shadow-xl ring-8 ring-white" style={{ background: 'conic-gradient(#065F46 0 60deg,#C99A3E 60deg 120deg,#0F766E 120deg 180deg,#334155 180deg 240deg,#10B981 240deg 300deg,#8A6A2B 300deg 360deg)' }}>{SEG.map((s, k) => <span key={k} className="absolute left-1/2 top-1/2 text-sm font-bold text-white" style={{ transform: `rotate(${k * 60 + 30}deg) translateY(-96px) rotate(${-(k * 60 + 30)}deg)`, marginLeft: -10, marginTop: -10 }}>{s}</span>)}</motion.div></div>
      <ABtn className="mt-8 w-48" disabled={spinning} onClick={spin}>{spinning ? 'Spinning…' : e.lastSpin === '04 Dec' ? 'Come back tomorrow' : 'Spin'}</ABtn><div className="mt-2 text-xs text-muted">One free spin every day</div></div>}
  </div></div>);
}
