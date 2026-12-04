'use client';
import { Glyph } from './glyph';
import { BrandLogo, BrandMark } from './brand';
import { ReactNode, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Clock, Plus, Wallet, LayoutGrid, Wifi, BatteryFull, Signal, ArrowLeft, Mail, Smartphone, ShieldCheck, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { PaymentGate, AddFunds } from './payments';
import { Captcha, OtpInput, useCountdown, maskEmail } from './auth';
import { ABtn, AField, aInput } from './app-ui';
import { useSession, makeOtp, PUBLIC_DOMAINS } from '@/lib/session';
import { useApp } from '@/lib/store';
import { cn } from './ui';
import { useEngage } from '@/lib/engage';
import { blocked } from '@/lib/features';
import { Lock, Sun, Moon, Monitor, Check as CheckIcon } from 'lucide-react';
import { useTheme, Mode } from '@/lib/theme';

const TABS = [
  { href: '/app', icon: Home, label: 'Home' },
  { href: '/app/time', icon: Clock, label: 'Time' },
  { href: '/app/recognize', icon: Plus, label: 'Recognize', fab: true },
  { href: '/app/wallet', icon: Wallet, label: 'Wallet' },
  { href: '/app/menu', icon: LayoutGrid, label: 'More' },
];

function BottomNav() {
  const path = usePathname();
  const active = (h: string) => (h === '/app' ? path === '/app' : path.startsWith(h));
  const feat = useEngage((e) => e.featEmp);
  const tabs = TABS.filter((t) => feat[t.href] !== false);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-4">
      <nav className="pointer-events-auto mx-auto flex items-center justify-between rounded-[28px] bg-deep px-2 py-2 shadow-[0_12px_30px_rgba(0,0,0,.35)] ring-1 ring-white/10">
        {tabs.map((t) => t.fab ? (
          <Link key={t.href} href={t.href} aria-label={t.label} className="-mt-8">
            <motion.span whileTap={{ scale: 0.88 }}  className="flex h-14 w-14 items-center justify-center rounded-full bg-gold text-ink shadow-[0_8px_24px_rgba(226,190,112,.45)] ring-[6px] ring-canvas"><t.icon className="h-6 w-6" strokeWidth={2.6} /></motion.span>
          </Link>
        ) : (
          <Link key={t.href} href={t.href} className="relative flex w-16 flex-col items-center gap-0.5 py-1.5">
            {active(t.href) && <motion.span layoutId="tab-dot" className="absolute inset-0 rounded-[20px] bg-white/10" transition={{ type: 'spring', stiffness: 500, damping: 36 }} />}
            <t.icon className={cn('relative h-5 w-5', active(t.href) ? 'text-gold' : 'text-white/55')} />
            <span className={cn('relative text-[10px] font-bold', active(t.href) ? 'text-white' : 'text-white/50')}>{t.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}

function EmpLogin() {
  const people = useApp((s) => s.people);
  const empLogin = useSession((s) => s.empLogin);
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState<'Email' | 'Mobile'>('Mobile');
  const [id, setId] = useState('');
  const [cap, setCap] = useState(''); const [capIn, setCapIn] = useState(''); const [seed, setSeed] = useState(0);
  const [otp, setOtp] = useState(''); const [sent, setSent] = useState(''); const [who, setWho] = useState<string>('');
  const [err, setErr] = useState<Record<string, string>>({}); const [busy, setBusy] = useState(false);
  const cd = useCountdown();
  const find = () => {
    const v = id.trim().toLowerCase();
    if (mode === 'Email') {
      if (!v) return { e: 'Work email is required' };
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return { e: 'Enter a valid email address' };
      if (PUBLIC_DOMAINS.includes(v.split('@')[1])) return { e: 'Use your work email, personal email is not allowed' };
      const p = people.find((x) => x.email.toLowerCase() === v); if (!p) return { e: 'No employee found with this work email' }; return { p };
    }
    const d = v.replace(/\D/g, '');
    if (d.length !== 10) return { e: 'Enter your 10-digit mobile number' };
    if (!/^[6-9]/.test(d)) return { e: 'Mobile number must start with 6, 7, 8 or 9' };
    const p = people.find((x) => x.phone.replace(/\D/g, '').endsWith(d)); if (!p) return { e: 'This number is not registered with your company' }; return { p };
  };
  const send = (resend = false) => {
    const r = find(); const e: Record<string, string> = {};
    if (r.e) e.id = r.e; else if (r.p!.status === 'Inactive') e.id = 'Your account is deactivated. Contact HR.';
    if (!resend) { if (!capIn.trim()) e.cap = 'Enter the code shown'; else if (capIn.trim().toUpperCase() !== cap) e.cap = 'Code does not match'; }
    setErr(e); if (Object.keys(e).length) { if (e.cap) { setSeed(seed + 1); setCapIn(''); } return; }
    setBusy(true);
    setTimeout(() => { const c = makeOtp(); setSent(c); setWho(r.p!.id); setOtp(''); setBusy(false); setStep(2); cd.start(30); toast.success(mode === 'Email' ? `OTP sent to ${maskEmail(r.p!.email)}` : `OTP sent by SMS to ******${id.replace(/\D/g, '').slice(-4)}`, { description: `Demo code: ${c}`, duration: 12000 }); }, 800);
  };
  const verify = () => {
    if (otp.length < 6) return setErr({ otp: 'Enter the 6-digit code' });
    if (otp !== sent) { setOtp(''); return setErr({ otp: 'Incorrect code, please try again' }); }
    const p = people.find((x) => x.id === who)!; empLogin(p.id, p.email); toast.success(`Hi ${p.name.split(' ')[0]}!`);
  };
  return (
    <div className="flex h-full flex-col overflow-y-auto bg-deep text-white">
      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div key="w" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -30 }} className="flex flex-1 flex-col p-7">
            <div className="relative mt-6 flex flex-1 items-center justify-center">
              {['🏆', '🎁', '⚡', '🎉', '⌚', '❤️'].map((e, i) => (
                <motion.div key={e} className="absolute flex h-16 w-16 items-center justify-center rounded-3xl bg-white/10 text-3xl ring-1 ring-white/15" style={{ left: `${[8, 62, 30, 70, 4, 44][i]}%`, top: `${[6, 2, 30, 46, 52, 66][i]}%` }}
                  animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 4 + i * 0.4, delay: i * 0.2 }}><Glyph e={e} className="h-7 w-7 text-gold" /></motion.div>
              ))}
            </div>
            <div className="mb-5 flex items-center gap-2"><BrandMark size={34} /><BrandLogo white className="h-5" /></div>
            <div className="text-[34px] font-extrabold leading-[1.05] tracking-tight">Work feels better<br />when it <span className="text-gold">counts.</span></div>
            <p className="mt-3 text-sm text-white/70">Punch in, get paid, earn points, cheer your team. All in one app.</p>
            <ABtn kind="lime" className="mt-7 w-full" onClick={() => setStep(1)} icon={ArrowRight}>Get started</ABtn>
            {process.env.NEXT_PUBLIC_APP_ONLY !== '1' && <a href="/" className="mt-4 text-center text-xs font-semibold text-white/50">Admin? Sign in to the portal</a>}
          </motion.div>
        )}
        {step === 1 && (
          <motion.form key="l" onSubmit={(e) => { e.preventDefault(); send(); }} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="flex flex-1 flex-col">
            <div className="p-6 pb-8"><button type="button" onClick={() => setStep(0)} aria-label="Back" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10"><ArrowLeft className="h-5 w-5" /></button>
              <div className="mt-6 text-[28px] font-extrabold tracking-tight">Sign in</div><div className="text-sm text-white/60">Use the mobile number registered with your company</div></div>
            <div className="flex-1 space-y-5 rounded-t-[32px] bg-soft p-6 text-ink">
              
              <AField label={mode === 'Email' ? 'Work email' : 'Mobile number'} error={err.id}>
                {mode === 'Email' ? <input className={aInput} type="email" value={id} onChange={(e) => setId(e.target.value)} placeholder="riya@budgetree.in" autoComplete="email" />
                  : <div className="flex gap-2"><span className={cn(aInput, 'flex w-16 items-center justify-center')}>+91</span><input className={aInput} inputMode="numeric" value={id} onChange={(e) => setId(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="98114 68582" /></div>}
              </AField>
              <AField label="Security check" error={err.cap} hint="Not case sensitive">
                <div className="flex items-center gap-2"><Captcha seed={seed} onChange={setCap} /><input className={cn(aInput, 'w-24 uppercase tracking-widest')} value={capIn} onChange={(e) => setCapIn(e.target.value.slice(0, 5))} placeholder="Code" aria-label="Captcha answer" /></div>
              </AField>
              <ABtn type="submit" className="w-full" disabled={busy}>{busy ? 'Sending…' : 'Send OTP'}</ABtn>
              <button type="button" onClick={() => { setId('9811468582'); setErr({}); }} className="w-full rounded-2xl border border-dashed border-black/15 p-3 text-left text-xs"><b>Demo employee:</b> 98114 68582 (Riya Sen) · tap to fill</button>
            </div>
          </motion.form>
        )}
        {step === 2 && (
          <motion.form key="o" onSubmit={(e) => { e.preventDefault(); verify(); }} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} className="flex flex-1 flex-col">
            <div className="p-6 pb-8"><button type="button" onClick={() => { setStep(1); setSeed(seed + 1); setCapIn(''); }} aria-label="Back" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10"><ArrowLeft className="h-5 w-5" /></button>
              <div className="mt-6 text-[28px] font-extrabold tracking-tight">Enter code</div><div className="text-sm text-white/60">Sent to {mode === 'Email' ? maskEmail(id.trim().toLowerCase()) : `+91 ******${id.slice(-4)}`}</div></div>
            <div className="flex-1 space-y-5 rounded-t-[32px] bg-soft p-6 text-ink">
              <div className="[&_input]:h-12 [&_input]:w-10"><OtpInput value={otp} onChange={(v) => { setOtp(v); setErr({}); }} error={!!err.otp} /></div>
              {err.otp && <div className="text-xs font-semibold text-red-600">{err.otp}</div>}
              <ABtn type="submit" className="w-full" icon={ShieldCheck}>Verify</ABtn>
              <div className="text-center text-[13px] text-muted">{cd.left > 0 ? `Resend in 0:${String(cd.left).padStart(2, '0')}` : <button type="button" onClick={() => send(true)} className="font-bold text-brand-600">Resend code</button>}</div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

function ThemeChooser() {
  const setApp = useTheme((t) => t.setApp);
  const [pick, setPick] = useState<Mode>('system');
  const opts: { m: Mode; t: string; d: string; I: any; prev: string }[] = [
    { m: 'light', t: 'Light', d: 'Bright and clean', I: Sun, prev: 'bg-[#F4F5F2]' },
    { m: 'dark', t: 'Dark', d: 'Easy on the eyes at night', I: Moon, prev: 'bg-[#0B0E0D]' },
    { m: 'system', t: 'System default', d: 'Follows your phone setting', I: Monitor, prev: 'bg-gradient-to-r from-[#F4F5F2] from-50% to-[#0B0E0D] to-50%' },
  ];
  return (
    <div className="flex h-full flex-col bg-canvas p-6">
      <div className="mt-8 flex items-center gap-2.5"><BrandMark size={44} /><BrandLogo className="h-6" /></div>
      <div className="mt-6 text-[26px] font-extrabold leading-tight tracking-tight text-ink">Choose your look</div>
      <div className="mt-1 text-sm text-muted">You can change this any time from your profile.</div>
      <div className="mt-6 space-y-3">{opts.map(({ m, t, d, I, prev }, i) => (
        <motion.button key={m} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} onClick={() => setPick(m)} className={cn('flex w-full items-center gap-4 rounded-[22px] border p-3 text-left transition', pick === m ? 'border-brand-500 bg-surface ring-2 ring-brand-500/20' : 'border-line bg-surface')}>
          <span className={cn('h-14 w-14 shrink-0 rounded-2xl ring-1 ring-black/10', prev)} />
          <div className="flex-1"><div className="flex items-center gap-1.5 text-[15px] font-extrabold text-ink"><I className="h-4 w-4" />{t}</div><div className="text-xs text-muted">{d}</div></div>
          <span className={cn('flex h-6 w-6 items-center justify-center rounded-full border', pick === m ? 'border-brand-600 bg-brand-600 text-white' : 'border-line')}>{pick === m && <CheckIcon className="h-3.5 w-3.5" strokeWidth={3} />}</span>
        </motion.button>))}</div>
      <div className="flex-1" />
      <ABtn className="w-full" onClick={() => setApp(pick)}>Continue</ABtn>
    </div>
  );
}

function AppOff() {
  return (<div className="flex min-h-[70vh] flex-col items-center justify-center px-8 text-center"><div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gold-soft text-gold"><Lock className="h-7 w-7" /></div><div className="mt-4 text-lg font-extrabold text-ink">Not available</div><div className="mt-1 text-sm text-muted">Your company has not enabled this feature yet.</div><a href="/app" className="mt-5 rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-canvas">Go home</a></div>);
}

function StatusBar() {
  const [t, setT] = useState('');
  useEffect(() => { const f = () => setT(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false })); f(); const i = setInterval(f, 30000); return () => clearInterval(i); }, []);
  return (
    <div className="relative z-50 hidden h-9 shrink-0 items-center justify-between bg-transparent px-7 text-[12px] font-bold text-ink md:flex">
      <span>{t}</span><span className="absolute left-1/2 top-2 h-6 w-24 -translate-x-1/2 rounded-full bg-[#0c1512]" /><span className="flex items-center gap-1"><Signal className="h-3.5 w-3.5" /><Wifi className="h-3.5 w-3.5" /><BatteryFull className="h-4 w-4" /></span>
    </div>
  );
}

export function EmployeeAppShell({ children }: { children: ReactNode }) {
  const emp = useSession((s) => s.emp);
  const path = usePathname();
  const feat = useEngage((e) => e.featEmp);
  const off = path !== '/app' && blocked(feat, path);
  const appTheme = useTheme((t) => t.app);
  const router = useRouter();
  useEffect(() => { document.getElementById('app-scroll')?.scrollTo({ top: 0 }); }, [path]);
  useEffect(() => { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => {}); }, []);
  return (
    <div className="min-h-screen bg-[var(--outer)] md:flex md:items-center md:justify-center md:gap-16 md:p-6" style={{ backgroundImage: 'radial-gradient(#0B3B2E14 1px, transparent 1px)', backgroundSize: '22px 22px' }}>
      <div className={cn('hidden max-w-sm', process.env.NEXT_PUBLIC_APP_ONLY !== '1' && 'lg:block')}>
        <div className="inline-flex items-center gap-2 rounded-full bg-deep px-3 py-1 text-xs font-bold text-gold">Employee app</div>
        <h1 className="mt-5 text-[44px] font-extrabold leading-[1.02] tracking-tight text-ink">Your HR,<br />in your pocket.</h1>
        <p className="mt-4 text-[15px] text-body">Attendance, payslips, leave, rewards, recognition and your team - designed for the phone. This is a live preview of the Android and iOS app.</p>
        <div className="mt-6 flex items-center gap-4">
          <svg viewBox="0 0 29 29" className="h-24 w-24 rounded-xl bg-white p-2" shapeRendering="crispEdges">{Array.from({ length: 29 * 29 }).map((_, i) => { const x = i % 29, y = Math.floor(i / 29); const f = (a: number, b: number) => x >= a && x < a + 7 && y >= b && y < b + 7 && (x === a || x === a + 6 || y === b || y === b + 6 || (x > a + 1 && x < a + 5 && y > b + 1 && y < b + 5)); const on = f(0, 0) || f(22, 0) || f(0, 22) || (!(x < 8 && y < 8) && !(x > 20 && y < 8) && !(x < 8 && y > 20) && ((x * 7 + y * 13 + x * y) % 3 === 0)); return on ? <rect key={i} x={x} y={y} width="1" height="1" fill="#0B2A20" /> : null; })}</svg>
          <div className="text-sm text-body"><b className="text-ink">Scan to install</b><br />Android and iOS<br /><button onClick={() => router.push('/')} className="mt-2 font-bold text-brand-600">Admin portal →</button></div>
        </div>
      </div>
      <div className="phone-frame relative flex h-[100dvh] w-full flex-col overflow-hidden bg-canvas md:h-[860px] md:max-h-[calc(100vh-48px)] md:w-[400px] md:rounded-[54px] md:border-[11px] md:border-[#0c1512] md:shadow-[0_40px_80px_rgba(11,42,32,.35)]">
        {appTheme === null ? <ThemeChooser /> : emp ? (
          <>
            <StatusBar />
            <div id="app-scroll" className="no-scrollbar relative flex-1 overflow-y-auto pb-28">
              <div>{off ? <AppOff /> : children}</div>
            </div>
            <BottomNav />
          </>
        ) : <EmpLogin />}
        <PaymentGate /><AddFunds />
      </div>
    </div>
  );
}
