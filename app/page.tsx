'use client';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, ShieldCheck, ArrowRight, ArrowLeft, Smartphone, Lock, CheckCircle2, Award, Wallet, Users, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { Captcha, OtpInput, useCountdown, maskEmail } from '@/components/auth';
import { Button, Field, Input, Check, Avatar } from '@/components/ui';
import { useSession, ADMIN_ACCOUNTS, workEmailError, makeOtp } from '@/lib/session';
import { ThemeToggle } from '@/components/theme-toggle';
import { BrandLogo, BrandMark } from '@/components/brand';

function Login() {
  const router = useRouter(); const qs = useSearchParams();
  useEffect(() => { if (process.env.NEXT_PUBLIC_APP_ONLY === '1') router.replace('/app'); }, [router]);
  const login = useSession((s) => s.login);
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState('');
  const [cap, setCap] = useState(''); const [capIn, setCapIn] = useState(''); const [seed, setSeed] = useState(0);
  const [otp, setOtp] = useState(''); const [sent, setSent] = useState('');
  const [trust, setTrust] = useState(true);
  const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false); const [tries, setTries] = useState(0);
  const cd = useCountdown();
  const sendOtp = (resend = false) => {
    const e: Record<string, string> = {};
    const em = email.trim().toLowerCase();
    const w = workEmailError(em); if (w) e.email = w; else if (!ADMIN_ACCOUNTS[em]) e.email = 'No admin account found for this email. Ask your company admin to invite you.';
    if (!resend) { if (!capIn.trim()) e.cap = 'Enter the characters shown'; else if (capIn.trim().toUpperCase() !== cap) e.cap = 'Captcha does not match, try again'; }
    setErr(e); if (Object.keys(e).length) { if (e.cap) { setSeed(seed + 1); setCapIn(''); } return; }
    setBusy(true);
    setTimeout(() => {
      const code = makeOtp(); setSent(code); setOtp(''); setTries(0); setBusy(false); setStep(2); cd.start(30);
      toast.success(`OTP sent to ${maskEmail(em)}`, { description: `Demo inbox: your code is ${code}`, duration: 12000 });
    }, 900);
  };
  const verify = () => {
    if (otp.length < 6) return setErr({ otp: 'Enter the 6-digit code' });
    if (tries >= 4) return setErr({ otp: 'Too many attempts. Request a new OTP.' });
    if (otp !== sent) { setTries(tries + 1); setOtp(''); return setErr({ otp: `Incorrect code. ${4 - tries} attempt${4 - tries === 1 ? '' : 's'} left` }); }
    setBusy(true);
    setTimeout(() => {
      const em = email.trim().toLowerCase(); login(em);
      const acc = ADMIN_ACCOUNTS[em]; toast.success(`Welcome back, ${acc.name.split(' ')[0]}`);
      const next = qs.get('next'); router.replace(next && next.startsWith('/' + acc.portal) ? next : '/' + acc.portal);
    }, 700);
  };
  return (
    <div className="grid min-h-screen grid-cols-1 bg-white lg:grid-cols-[1.1fr_1fr]">
      {/* Brand side */}
      <div className="relative hidden overflow-hidden hero-dark p-12 text-white lg:flex lg:flex-col min-[1800px]:p-16 min-[1800px]:[zoom:1.15] min-[2300px]:[zoom:1.4]">
        <div className="absolute inset-0 opacity-60" style={{ background: 'radial-gradient(60% 50% at 20% 10%, #0DA67866, transparent), radial-gradient(50% 40% at 90% 80%, #34B38544, transparent)' }} />
        <div className="relative flex items-center gap-3">
          <BrandMark size={44} className="ring-1 ring-white/15" /><BrandLogo white className="h-6" /><span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-bold text-emerald-300">Engage</span>
        </div>
        <div className="relative mt-auto max-w-lg">
          <h1 className="text-[44px] font-extrabold leading-[1.05] tracking-tight">People, payroll and culture.<br /><span className="text-emerald-300">One calm workspace.</span></h1>
          <p className="mt-4 text-[15px] text-emerald-100/80">Attendance, payroll, rewards, recognition and engagement - for HR teams and leadership.</p>
        </div>
        <div className="relative mt-10 grid max-w-lg grid-cols-2 gap-3">
          {[
            [Wallet, 'text-emerald-300', 'Payroll paid', '₹20,51,794 · 37 staff'],
            [Users, 'text-sky-300', '94% present today', 'Selfie + GPS verified'],
            [Award, 'text-amber-300', 'Kabir got Customer hero', '+250 points from Anshul'],
            [Sparkles, 'text-rose-300', 'eNPS 52', '+6 this quarter'],
          ].map(([I, c, t, d]: any, i) => (
            <motion.div key={t} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.12 }} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[.06] p-3.5 backdrop-blur">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10"><I className={`h-5 w-5 ${c}`} /></span>
              <div className="min-w-0"><b className="block truncate text-sm">{t}</b><div className="truncate text-xs text-emerald-100/70">{d}</div></div>
            </motion.div>
          ))}
        </div>
        <div className="relative mt-6 flex items-center gap-4 text-xs text-emerald-100/70"><span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4" />ISO/IEC 27001:2022</span><span>FACE member</span><span>DPIIT recognised</span></div>
      </div>
      {/* Form side */}
      <div className="relative flex min-w-0 items-center justify-center px-5 py-6 sm:p-12"><div className="absolute right-4 top-4 sm:right-6 sm:top-6"><ThemeToggle /></div>
        <div className="w-full max-w-[420px] min-[1800px]:[zoom:1.15] min-[2300px]:[zoom:1.4]">
          <div className="mb-8 lg:hidden"><div className="flex items-center gap-2"><BrandMark size={36} /><BrandLogo className="h-5" /><span className="rounded-md bg-brand-50 px-1.5 py-0.5 text-[10px] font-bold text-brand-700">Engage</span></div><p className="mt-3 text-[13px] text-muted">People, payroll and culture in one calm workspace.</p></div>
          <div className="mb-6 flex items-center gap-2 text-[11px] font-semibold">{['Email and check', 'Verify code'].map((t, i) => <div key={t} className="flex flex-1 items-center gap-2"><span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${step > i ? 'bg-brand-700 text-white' : 'bg-soft text-muted'}`}>{step > i + 1 ? <CheckCircle2 className="h-3.5 w-3.5" /> : i + 1}</span><span className={step > i ? 'text-ink' : 'text-muted'}>{t}</span>{i === 0 && <span className={`h-0.5 flex-1 rounded ${step > 1 ? 'bg-brand-600' : 'bg-line'}`} />}</div>)}</div>
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-800"><Lock className="h-3.5 w-3.5" />Admin portal</div>
                <h2 className="mt-4 text-[26px] font-bold tracking-tight sm:text-[28px]">Sign in to your workspace</h2>
                <p className="mt-1 text-sm text-muted">HR and management accounts open their own portal automatically.</p>
                <form className="mt-7 space-y-5" onSubmit={(e) => { e.preventDefault(); sendOtp(); }}>
                  <Field label="Work email" req error={err.email}>
                    <div className="relative"><Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /><Input autoFocus type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@budgetree.in" className="pl-9" autoComplete="email" /></div>
                  </Field>
                  <Field label="Security check" req error={err.cap} hint="Not case sensitive">
                    <div className="flex items-center gap-2"><Captcha seed={seed} onChange={setCap} /><Input value={capIn} onChange={(e) => setCapIn(e.target.value.slice(0, 5))} placeholder="Code" className="!w-auto min-w-0 flex-1 text-center uppercase tracking-[0.3em] placeholder:tracking-normal" aria-label="Captcha answer" /></div>
                  </Field>
                  <Button type="submit" loading={busy} className="h-11 w-full" icon={ArrowRight}>Send OTP to email</Button>
                </form>
                <div className="mt-6 rounded-2xl border border-dashed border-line p-4">
                  <div className="text-[11px] font-bold uppercase tracking-wide text-muted">Demo accounts</div>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {[['hr@budgetree.in', 'Anshul Malik', 'HR Admin'], ['ceo@budgetree.in', 'CEO', 'Management']].map(([em, n, r]) => (
                      <button key={em} onClick={() => { setEmail(em); setErr({}); }} className={`flex items-center gap-2 rounded-xl border p-2 text-left transition hover:border-brand-400 ${email === em ? 'border-brand-500 bg-brand-50' : 'border-line'}`}>
                        <Avatar name={n} size={30} /><div className="min-w-0"><div className="truncate text-xs font-bold">{r}</div><div className="truncate text-[11px] text-muted">{em}</div></div>
                      </button>
                    ))}
                  </div>
                </div>
                <a href="/app" className="mt-5 flex items-center justify-between rounded-2xl bg-soft p-4 text-sm font-semibold transition hover:bg-brand-50">
                  <span className="flex items-center gap-3"><Smartphone className="h-5 w-5 text-brand-700" />I am an employee - open the app</span><ArrowRight className="h-4 w-4" />
                </a>
              </motion.div>
            ) : (
              <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <button onClick={() => { setStep(1); setErr({}); setSeed(seed + 1); setCapIn(''); }} className="flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" />Change email</button>
                <h2 className="mt-5 text-[26px] font-bold tracking-tight sm:text-[28px]">Check your inbox</h2>
                <p className="mt-1 text-sm text-muted">We sent a 6-digit code to <b className="text-ink">{maskEmail(email.trim().toLowerCase())}</b>. It expires in 10 minutes.</p>
                <form className="mt-7 space-y-5" onSubmit={(e) => { e.preventDefault(); verify(); }}>
                  <div><OtpInput value={otp} onChange={(v) => { setOtp(v); setErr({}); }} error={!!err.otp} />{err.otp && <div className="mt-2 text-xs font-semibold text-red-600">{err.otp}</div>}</div>
                  <label className="flex cursor-pointer items-center gap-2 text-[13px] text-body"><Check on={trust} onChange={setTrust} />Trust this device for 30 days</label>
                  <Button type="submit" loading={busy} className="h-11 w-full" icon={CheckCircle2}>Verify and sign in</Button>
                  <div className="text-center text-[13px] text-muted">Didn&apos;t get it? {cd.left > 0 ? <span>Resend in 0:{String(cd.left).padStart(2, '0')}</span> : <button type="button" onClick={() => sendOtp(true)} className="font-semibold text-brand-700">Resend OTP</button>}</div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="mt-10 space-y-2 text-center text-[11px] text-muted"><div>Trouble signing in? Write to <a href="mailto:support@budgetree.in" className="font-semibold text-brand-700">support@budgetree.in</a></div><div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1"><span className="flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5" />ISO/IEC 27001:2022</span><span>FACE member</span><span>DPIIT recognised</span></div><div>Protected by email OTP and captcha · Budgetree Technology Pvt. Ltd.</div></div>
        </div>
      </div>
    </div>
  );
}
export default function Page() { return <Suspense><Login /></Suspense>; }
