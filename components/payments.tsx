'use client';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Wallet, Smartphone, CreditCard, Landmark, ShieldCheck, CheckCircle2, AlertTriangle, Lock, Zap, Crown, Check as CheckIcon, Copy, Receipt } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useApp, useUI } from '@/lib/store';
import { inr } from '@/lib/data';
import { processPayment } from '@/lib/api';
import { Button, Modal, cn, Input } from './ui';
import { toast } from 'sonner';

const METHODS = [
  { id: 'wallet', name: 'Budgetree Payouts wallet', sub: 'Instant · no fee', icon: Wallet },
  { id: 'upi', name: 'UPI', sub: 'GPay, PhonePe, Paytm, BHIM', icon: Smartphone },
  { id: 'card', name: 'Credit / debit card', sub: 'Visa, Mastercard, RuPay', icon: CreditCard },
  { id: 'nb', name: 'Net banking', sub: 'All major banks', icon: Landmark },
];

function burst() {
  const c = ['#047857', '#0DA678', '#BFE8D3', '#FBBF24'];
  confetti({ particleCount: 90, spread: 70, origin: { y: 0.55 }, colors: c, zIndex: 9999 });
  setTimeout(() => confetti({ particleCount: 50, spread: 100, origin: { y: 0.5 }, colors: c, zIndex: 9999 }), 220);
}

function Processing({ label }: { label: string }) {
  const steps = ['Authorising request', 'Debiting securely', 'Confirming with bank'];
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((x) => Math.min(x + 1, 2)), 600); return () => clearInterval(t); }, []);
  return (
    <div className="flex flex-col items-center px-8 py-10 text-center">
      <div className="relative mb-6 h-20 w-20">
        <motion.div className="absolute inset-0 rounded-full border-4 border-brand-100" />
        <motion.div className="absolute inset-0 rounded-full border-4 border-transparent border-t-brand-600" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }} />
        <div className="absolute inset-0 flex items-center justify-center"><Lock className="h-7 w-7 text-brand-700" /></div>
      </div>
      <h3 className="text-lg font-bold">{label}</h3>
      <div className="mt-5 w-full max-w-xs space-y-2.5 text-left">
        {steps.map((s, k) => (
          <motion.div key={s} initial={{ opacity: 0, x: -8 }} animate={{ opacity: k <= i ? 1 : 0.35, x: 0 }} transition={{ delay: k * 0.1 }} className="flex items-center gap-2.5 text-[13px]">
            <span className={cn('flex h-5 w-5 items-center justify-center rounded-full', k < i ? 'bg-brand-600 text-white' : k === i ? 'bg-brand-100 text-brand-700' : 'bg-line2 text-muted')}>
              {k < i ? <CheckIcon className="h-3 w-3" /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
            </span>{s}
          </motion.div>
        ))}
      </div>
      <p className="mt-6 text-xs text-muted">Please don&apos;t close this window</p>
    </div>
  );
}

function Success({ title, amount, id, utr, onDone, after }: { title: string; amount: number; id: string; utr?: string; onDone: () => void; after?: string }) {
  useEffect(() => { burst(); }, []);
  return (
    <div className="flex flex-col items-center px-8 pb-7 pt-9 text-center">
      <motion.div initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }} className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-brand shadow-glow">
        <CheckCircle2 className="h-11 w-11 text-white" />
      </motion.div>
      <h3 className="text-xl font-bold">Payment successful</h3>
      <p className="mt-1 text-[13px] text-muted">{title}</p>
      <div className="mt-4 text-3xl font-bold text-brand-800">{inr(amount, true)}</div>
      <div className="mt-6 w-full space-y-2 rounded-xl bg-soft p-4 text-left text-[13px]">
        <div className="flex justify-between"><span className="text-muted">Transaction ID</span><button onClick={() => { navigator.clipboard?.writeText(id); toast.success('Copied'); }} className="flex items-center gap-1 font-semibold">{id}<Copy className="h-3 w-3" /></button></div>
        {utr && <div className="flex justify-between"><span className="text-muted">UTR</span><span className="font-semibold">{utr}</span></div>}
        <div className="flex justify-between"><span className="text-muted">Date</span><span className="font-semibold">{new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span></div>
        {after && <div className="flex justify-between"><span className="text-muted">Wallet balance now</span><span className="font-semibold">{after}</span></div>}
      </div>
      <div className="mt-6 flex w-full gap-2.5">
        <Button kind="secondary" className="flex-1" icon={Receipt} onClick={() => toast.success('Receipt sent to aditi@budgetree.in')}>Email receipt</Button>
        <Button className="flex-1" onClick={onDone}>Done</Button>
      </div>
    </div>
  );
}

export function PaymentGate() {
  const { payment, closePayment, openAddFunds } = useUI();
  const wallet = useApp((s) => s.wallet);
  const debit = useApp((s) => s.debit);
  const [step, setStep] = useState<'review' | 'processing' | 'success'>('review');
  const [method, setMethod] = useState('wallet');
  const [otp, setOtp] = useState('');
  const [res, setRes] = useState<{ id: string; utr?: string }>({ id: '' });
  const [agree, setAgree] = useState(true);

  useEffect(() => { if (payment) { setStep('review'); setOtp(''); setAgree(true); setMethod(payment.source === 'gateway' ? 'upi' : 'wallet'); } }, [payment]);
  if (!payment) return null;
  const p = payment;
  const methods = p.source === 'gateway' ? METHODS.filter((m) => m.id !== 'wallet') : p.source === 'either' ? METHODS : METHODS.filter((m) => m.id === 'wallet');
  const short = method === 'wallet' && wallet < p.amount;
  const needOtp = p.otp ?? p.amount >= 10000;
  const canPay = !short && agree && (!needOtp || otp.length === 6);

  const pay = async () => {
    setStep('processing');
    const r = await processPayment({ amount: p.amount, purpose: p.purpose, method });
    const label = METHODS.find((m) => m.id === method)?.name || 'Wallet';
    let id = r.id;
    if (method === 'wallet') id = debit(p.amount, p.purpose, 'Wallet', r.utr);
    else useApp.getState().set({ txns: [{ id: r.id, title: p.purpose, amount: -p.amount, date: new Date().toLocaleString('en-IN'), method: label, status: 'Success', utr: r.utr }, ...useApp.getState().txns] });
    setRes({ id, utr: r.utr });
    p.onSuccess?.(id);
    setStep('success');
  };

  return (
    <Modal open={!!payment} onClose={() => step !== 'processing' && closePayment()} width={step === 'review' ? 520 : 440}
      title={step === 'review' ? p.title : undefined} sub={step === 'review' ? p.subtitle : undefined}>
      <AnimatePresence mode="wait">
        {step === 'review' && (
          <motion.div key="r" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="px-6 pb-6 pt-4">
            <div className="relative overflow-hidden rounded-2xl bg-brand p-5 text-white">
              <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/10" />
              <div className="absolute -bottom-12 right-14 h-28 w-28 rounded-full bg-white/5" />
              <div className="text-xs font-medium text-brand-100">Amount payable</div>
              <div className="mt-1 text-3xl font-bold">{inr(p.amount, true)}</div>
              <div className="mt-1 text-xs text-brand-100">{p.purpose}</div>
            </div>
            {p.lines && p.lines.length > 0 && (
              <div className="mt-4 divide-y divide-line2 rounded-xl border border-line">
                {p.lines.map((l) => <div key={l.label} className="flex justify-between px-4 py-2.5 text-[13px]"><span className="text-muted">{l.label}</span><span className="font-semibold text-ink">{l.value}</span></div>)}
              </div>
            )}
            <div className="mt-4 space-y-2">
              <div className="text-xs font-semibold text-body">Pay using</div>
              {methods.map((m) => (
                <button key={m.id} onClick={() => setMethod(m.id)} className={cn('flex w-full items-center gap-3 rounded-xl border p-3 text-left transition', method === m.id ? 'border-brand-600 bg-brand-50 ring-4 ring-brand-100' : 'border-line hover:border-brand-300')}>
                  <span className={cn('flex h-9 w-9 items-center justify-center rounded-lg', method === m.id ? 'bg-brand text-white' : 'bg-soft text-body')}><m.icon className="h-4 w-4" /></span>
                  <div className="flex-1"><div className="text-[13px] font-semibold">{m.name}</div><div className="text-[11px] text-muted">{m.id === 'wallet' ? `Balance ${inr(wallet, true)}` : m.sub}</div></div>
                  <span className={cn('h-4 w-4 rounded-full border-2', method === m.id ? 'border-brand-600 bg-brand-600 shadow-[inset_0_0_0_2px_white]' : 'border-line')} />
                </button>
              ))}
            </div>
            {short && (
              <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 flex items-start gap-3 rounded-xl bg-amber-50 p-3.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 text-amber-700" />
                <div className="flex-1 text-[13px]"><div className="font-bold text-amber-800">Insufficient wallet balance</div><div className="text-body">Add {inr(p.amount - wallet)} more to complete this payment.</div></div>
                <Button size="sm" onClick={() => openAddFunds(Math.ceil((p.amount - wallet) / 1000) * 1000)}>Add funds</Button>
              </motion.div>
            )}
            {method === 'wallet' && !short && (
              <div className="mt-3 flex justify-between rounded-xl bg-soft px-4 py-2.5 text-[13px]"><span className="text-muted">Balance after payment</span><span className="font-bold">{inr(wallet - p.amount, true)}</span></div>
            )}
            {needOtp && !short && (
              <div className="mt-4">
                <div className="mb-1.5 text-xs font-medium text-body">Enter 6-digit OTP sent to +91 98XXX XX210 <span className="text-muted">(any 6 digits in demo)</span></div>
                <Input value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="• • • • • •" className="text-center tracking-[0.6em] font-bold" inputMode="numeric" />
              </div>
            )}
            <label className="mt-4 flex cursor-pointer items-start gap-2 text-xs text-muted">
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 accent-brand-700" />
              I authorise Budgetree Technology Pvt. Ltd. to process this payment. Payments are secured with 256-bit encryption.
            </label>
            <div className="mt-5 flex gap-2.5">
              <Button kind="secondary" className="flex-1" onClick={closePayment}>Cancel</Button>
              <Button className="flex-[2]" icon={ShieldCheck} disabled={!canPay} onClick={pay}>{p.cta || `Pay ${inr(p.amount, true)}`}</Button>
            </div>
          </motion.div>
        )}
        {step === 'processing' && <motion.div key="p" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><Processing label="Processing payment" /></motion.div>}
        {step === 'success' && (
          <motion.div key="s" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Success title={p.purpose} amount={p.amount} id={res.id} utr={res.utr} onDone={closePayment} after={method === 'wallet' ? inr(useApp.getState().wallet, true) : undefined} />
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  );
}

export function AddFunds() {
  const { addFunds, closeAddFunds } = useUI();
  const credit = useApp((s) => s.credit);
  const wallet = useApp((s) => s.wallet);
  const [amt, setAmt] = useState(100000);
  const [method, setMethod] = useState('upi');
  const [step, setStep] = useState<'form' | 'processing' | 'success'>('form');
  const [id, setId] = useState('');
  useEffect(() => { if (addFunds) { setStep('form'); setAmt(addFunds.suggested && addFunds.suggested > 0 ? addFunds.suggested : 100000); } }, [addFunds]);
  if (!addFunds) return null;
  const go = async () => {
    setStep('processing');
    await processPayment({ amount: amt, purpose: 'Add funds', method });
    setId(credit(amt, 'Funds added to wallet', METHODS.find((m) => m.id === method)?.name || method));
    setStep('success');
  };
  return (
    <Modal open={!!addFunds} onClose={() => step !== 'processing' && closeAddFunds()} width={step === 'form' ? 500 : 440}
      title={step === 'form' ? 'Add funds to Payouts wallet' : undefined} sub={step === 'form' ? `Current balance ${inr(wallet, true)}` : undefined}>
      <AnimatePresence mode="wait">
        {step === 'form' && (
          <motion.div key="f" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="px-6 pb-6 pt-4">
            <div className="text-xs font-medium text-body">Amount</div>
            <div className="mt-1.5 flex items-center rounded-xl border-2 border-brand-200 bg-brand-50 px-4 focus-within:border-brand-600">
              <span className="text-2xl font-bold text-brand-800">₹</span>
              <input value={amt ? amt.toLocaleString('en-IN') : ''} onChange={(e) => setAmt(Number(e.target.value.replace(/\D/g, '')) || 0)} className="h-14 w-full bg-transparent px-2 text-2xl font-bold text-brand-800 outline-none" inputMode="numeric" />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {[25000, 50000, 100000, 250000, 500000].map((v) => (
                <button key={v} onClick={() => setAmt(v)} className={cn('rounded-full border px-3 py-1.5 text-xs font-semibold transition', amt === v ? 'border-brand-700 bg-brand-100 text-brand-700' : 'border-line hover:border-brand-300')}>+ {inr(v)}</button>
              ))}
            </div>
            <div className="mt-5 space-y-2">
              {METHODS.filter((m) => m.id !== 'wallet').map((m) => (
                <button key={m.id} onClick={() => setMethod(m.id)} className={cn('flex w-full items-center gap-3 rounded-xl border p-3 text-left transition', method === m.id ? 'border-brand-600 bg-brand-50 ring-4 ring-brand-100' : 'border-line hover:border-brand-300')}>
                  <span className={cn('flex h-9 w-9 items-center justify-center rounded-lg', method === m.id ? 'bg-brand text-white' : 'bg-soft text-body')}><m.icon className="h-4 w-4" /></span>
                  <div className="flex-1"><div className="text-[13px] font-semibold">{m.name}</div><div className="text-[11px] text-muted">{m.sub}</div></div>
                </button>
              ))}
            </div>
            <div className="mt-4 rounded-xl bg-soft p-3 text-xs text-muted">For amounts above ₹5 lakh you can also transfer by NEFT/RTGS to virtual account <b className="text-ink">BTREE0019382</b> · IFSC <b className="text-ink">YESB0CMSNOC</b>.</div>
            <div className="mt-5 flex gap-2.5">
              <Button kind="secondary" className="flex-1" onClick={closeAddFunds}>Cancel</Button>
              <Button className="flex-[2]" icon={Zap} disabled={amt < 100} onClick={go}>Add {inr(amt)}</Button>
            </div>
          </motion.div>
        )}
        {step === 'processing' && <motion.div key="p"><Processing label="Adding funds" /></motion.div>}
        {step === 'success' && (
          <motion.div key="s"><Success title="Funds added to Budgetree Payouts wallet" amount={amt} id={id} onDone={closeAddFunds} after={inr(useApp.getState().wallet, true)} /></motion.div>
        )}
      </AnimatePresence>
    </Modal>
  );
}

const PLANS = [
  { name: 'Growth', price: 49, feats: ['Attendance & leave', 'Payroll & payslips', 'Selfie attendance', 'Up to 2 biometric devices'] },
  { name: 'Growth Plus', price: 78, feats: ['Everything in Growth', 'AI face recognition & liveness', 'QR & kiosk attendance', 'Custom roles & API keys', 'Priority support'], best: true },
  { name: 'Enterprise', price: 0, feats: ['Everything in Growth Plus', 'Multi-entity payroll', 'SSO & audit exports', 'Dedicated success manager'] },
];

export function UpgradeModal() {
  const { upgrade, closeUpgrade, openPayment } = useUI();
  const plan = useApp((s) => s.plan);
  const set = useApp((s) => s.set);
  if (!upgrade) return null;
  const buy = () => {
    const seats = plan.seats;
    const months = 12;
    const base = (78 - 49) * seats * months;
    const gst = Math.round(base * 0.18);
    closeUpgrade();
    openPayment({
      title: 'Upgrade to Growth Plus', subtitle: `Unlocks ${upgrade.feature} and more`, amount: base + gst, purpose: 'Plan upgrade - Growth Plus', source: 'either',
      lines: [{ label: 'Price difference', value: `₹29 × ${seats} seats × 12 months` }, { label: 'Subtotal', value: inr(base) }, { label: 'GST 18%', value: inr(gst) }],
      onSuccess: () => { set({ plan: { ...plan, name: 'Growth Plus' } }); toast.success('Upgraded to Growth Plus - premium features unlocked'); },
    });
  };
  return (
    <Modal open={!!upgrade} onClose={closeUpgrade} width={820} title={<span className="flex items-center gap-2"><Crown className="h-5 w-5 text-amber-500" />Unlock {upgrade.feature}</span>} sub={upgrade.desc || 'This feature is available on the Growth Plus plan.'}>
      <div className="grid gap-4 p-6 md:grid-cols-3">
        {PLANS.map((pl, i) => (
          <motion.div key={pl.name} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            className={cn('relative rounded-2xl border p-5', pl.best ? 'border-brand-600 bg-brand-50 ring-4 ring-brand-100' : 'border-line')}>
            {pl.best && <span className="absolute -top-3 left-5 rounded-full bg-brand px-3 py-1 text-[10px] font-bold text-white">RECOMMENDED</span>}
            <div className="text-[15px] font-bold">{pl.name}</div>
            <div className="mt-2 text-2xl font-bold">{pl.price ? `₹${pl.price}` : 'Custom'}<span className="text-xs font-medium text-muted">{pl.price ? ' / employee / month' : ''}</span></div>
            <ul className="mt-4 space-y-2">{pl.feats.map((f) => <li key={f} className="flex gap-2 text-[13px] text-body"><CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />{f}</li>)}</ul>
            <div className="mt-5">
              {plan.name === pl.name ? <Button kind="secondary" className="w-full" disabled>Current plan</Button>
                : pl.name === 'Growth Plus' ? <Button className="w-full" icon={Zap} onClick={buy}>Upgrade now</Button>
                  : pl.name === 'Enterprise' ? <Button kind="secondary" className="w-full" onClick={() => { closeUpgrade(); toast.success('Our team will call you within 24 hours'); }}>Talk to sales</Button>
                    : <Button kind="secondary" className="w-full" disabled>Included</Button>}
            </div>
          </motion.div>
        ))}
      </div>
    </Modal>
  );
}

// helper used by premium features
export function usePremium() {
  const plan = useApp((s) => s.plan);
  const { openUpgrade } = useUI();
  return (feature: string, desc?: string) => {
    if (plan.name === 'Growth') { openUpgrade(feature, desc); return false; }
    return true;
  };
}
