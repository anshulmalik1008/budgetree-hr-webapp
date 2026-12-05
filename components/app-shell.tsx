'use client';
/* eslint-disable @next/next/no-img-element */
import { ReactNode, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, CalendarCheck, Wallet, Gift, LayoutGrid, Wifi, BatteryFull, Signal, ArrowLeft, Smartphone, ShieldCheck, ArrowRight, Lock, ScanFace, MapPin, Clock, CalendarX2, LogOut, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { PaymentGate, AddFunds } from './payments';
import { Captcha, OtpInput, useCountdown } from './auth';
import { ABtn, AField, aInput, Sheet } from './app-ui';
import { BrandMark } from './brand';
import { PunchFlow } from './punch';
import { useSession, makeOtp } from '@/lib/session';
import { useApp } from '@/lib/store';
import { cn, Avatar } from './ui';
import { useEngage } from '@/lib/engage';
import { blocked } from '@/lib/features';
import { missing } from '@/lib/plans';
import { resetCloud } from '@/lib/sync';
import { UpgradeWall } from './engage/subscription';
import { todayKey, shiftWindow, fmtDist, sitesFor } from '@/lib/geo';
import { HOLIDAYS, demoPerson } from '@/lib/data';
import { celebrate } from '@/lib/celebrate';

const TABS = [
  { href: '/app', icon: Home, label: 'Home' },
  { href: '/app/time', icon: CalendarCheck, label: 'Attendance' },
  { href: '/app/wallet', icon: Wallet, label: 'Pay' },
  { href: '/app/shop', icon: Gift, label: 'Rewards' },
  { href: '/app/menu', icon: LayoutGrid, label: 'More' },
];

function BottomNav() {
  const path = usePathname();
  const active = (h: string) => (h === '/app' ? path === '/app' : path.startsWith(h));
  const feat = useEngage((e) => e.featEmp);
  const tabs = TABS.filter((t) => t.href === '/app' || t.href === '/app/menu' || feat[t.href] !== false);
  return (
    <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(env(safe-area-inset-bottom),10px)] md:absolute">
      <div className="pointer-events-auto mx-auto flex max-w-[460px] items-stretch justify-around rounded-[24px] border border-line/80 bg-white/92 p-1.5 shadow-[0_12px_32px_-12px_rgba(12,40,30,.35)] backdrop-blur-xl">
        {tabs.map((t) => { const on = active(t.href); return (
          <Link key={t.href} href={t.href} aria-label={t.label} className="relative flex flex-1 flex-col items-center gap-0.5 rounded-[18px] py-1.5">
            {on && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-[18px] bg-brand-50" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
            <t.icon className={cn('relative h-[21px] w-[21px] transition', on ? 'text-brand-700' : 'text-muted')} strokeWidth={on ? 2.3 : 1.8} />
            <span className={cn('relative text-[10.5px] font-semibold', on ? 'text-brand-700' : 'text-muted')}>{t.label}</span>
          </Link>); })}
      </div>
    </nav>
  );
}

/* ---------------- Login: registered mobile number + captcha + OTP ---------------- */
function EmpLogin() {
  const people = useApp((s) => s.people);
  const empLogin = useSession((s) => s.empLogin);
  const [step, setStep] = useState<1 | 2>(1);
  const [id, setId] = useState('');
  const [cap, setCap] = useState(''); const [capIn, setCapIn] = useState(''); const [seed, setSeed] = useState(0);
  const [otp, setOtp] = useState(''); const [sent, setSent] = useState(''); const [who, setWho] = useState('');
  const [err, setErr] = useState<Record<string, string>>({}); const [busy, setBusy] = useState(false);
  const cd = useCountdown();
  const send = (resend = false) => {
    const e: Record<string, string> = {}; const d = id.replace(/\D/g, '');
    const p = people.find((x) => x.phone.replace(/\D/g, '').endsWith(d));
    if (d.length !== 10) e.id = 'Enter your 10-digit mobile number';
    else if (!/^[6-9]/.test(d)) e.id = 'Mobile number must start with 6, 7, 8 or 9';
    else if (p && p.status === 'Inactive') e.id = 'Your account is deactivated. Contact HR.';
    if (!resend) { if (!capIn.trim()) e.cap = 'Enter the code shown'; else if (capIn.trim().toUpperCase() !== cap) e.cap = 'Code does not match, try the new one'; }
    setErr(e); if (Object.keys(e).length) { if (e.cap) { setSeed(seed + 1); setCapIn(''); } return; }
    setBusy(true);
    setTimeout(() => { let pid = p?.id; if (!p) { const np = demoPerson(d, people.map((x) => x.name)); useApp.getState().addPerson(np); pid = np.id; } const c = makeOtp(); setSent(c); setWho(pid!); setOtp(''); setBusy(false); setStep(2); cd.start(30); toast.success(`OTP sent to +91 ******${d.slice(-4)}`, { description: `Demo code: ${c}`, duration: 12000 }); }, 700);
  };
  const verify = () => {
    if (otp.length < 6) return setErr({ otp: 'Enter the 6-digit code' });
    if (otp !== sent) { setOtp(''); return setErr({ otp: 'Incorrect code, please try again' }); }
    const p = people.find((x) => x.id === who)!; empLogin(p.id, p.email); toast.success(`Welcome, ${p.name.split(' ')[0]}`);
  };
  return (
    <div className="flex h-full flex-col overflow-y-auto overflow-x-hidden bg-canvas">
      <div className="hero-dark relative px-6 pb-14 pt-10 text-white">
        <div className="flex items-center gap-2.5"><BrandMark size={40} className="ring-1 ring-white/15" /><div className="leading-tight"><div className="text-[20px] font-bold tracking-tight">Engage</div><div className="text-[10.5px] text-white/55">by Budgetree</div></div></div>
        <div className="mt-7 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/80">Step {step} of 2 · {step === 1 ? 'Mobile number' : 'Verify OTP'}</div>
        <div className="mt-3 text-[28px] font-bold leading-tight tracking-tight">{step === 1 ? 'Sign in to your workplace' : 'Enter the code'}</div>
        <div className="mt-1 text-sm text-white/65">{step === 1 ? 'Use the mobile number registered with HR' : `Sent by SMS to +91 ******${id.replace(/\D/g, '').slice(-4)}`}</div>
      </div>
      <div className="relative z-10 -mt-8 flex-1 rounded-t-3xl bg-canvas px-5 pt-7">
        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.form key="m" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} onSubmit={(ev) => { ev.preventDefault(); send(); }} className="space-y-5">
              <AField label="Mobile number" error={err.id}>
                <div className="flex h-12 w-full items-center overflow-hidden rounded-xl border border-line bg-white transition focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-100"><span className="flex h-full shrink-0 items-center border-r border-line px-3.5 text-[14px] font-semibold text-body">+91</span><input autoFocus className="h-full min-w-0 flex-1 bg-transparent px-3.5 text-[15px] tracking-wide text-ink outline-none placeholder:text-muted" inputMode="numeric" autoComplete="tel" value={id} onChange={(ev) => setId(ev.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="98114 68582" /></div>
              </AField>
              <AField label="Security check" error={err.cap} hint="Not case sensitive">
                <div className="flex items-center gap-2"><Captcha seed={seed} onChange={setCap} /><input className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-white px-3 text-center text-[14px] font-semibold uppercase tracking-[.3em] text-ink outline-none transition placeholder:tracking-normal placeholder:text-muted focus:border-brand-500 focus:ring-4 focus:ring-brand-100" value={capIn} onChange={(ev) => setCapIn(ev.target.value.slice(0, 5))} placeholder="Code" aria-label="Captcha answer" /></div>
              </AField>
              <ABtn type="submit" className="w-full" disabled={busy} icon={ArrowRight}>{busy ? 'Sending…' : 'Get OTP'}</ABtn>
              <div className="rounded-xl border border-dashed border-line p-3 text-xs text-body"><b className="text-ink">Demo:</b> sign in with any 10-digit mobile number. A new number creates a new test employee. <button type="button" onClick={() => { setId('9811468582'); setErr({}); }} className="font-semibold text-brand-700">Use Riya Sen (98114 68582)</button></div>
              <ResetDemo />
              {process.env.NEXT_PUBLIC_APP_ONLY !== '1' && <a href="/" className="block pt-2 text-center text-xs font-semibold text-muted">HR or management? Open the admin portal</a>}
            </motion.form>
          ) : (
            <motion.form key="o" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} onSubmit={(ev) => { ev.preventDefault(); verify(); }} className="space-y-5">
              <button type="button" onClick={() => { setStep(1); setSeed(seed + 1); setCapIn(''); setErr({}); }} className="flex items-center gap-1.5 text-[13px] font-semibold text-muted"><ArrowLeft className="h-4 w-4" />Change number</button>
              <div className="[&_input]:h-12 [&_input]:w-[46px]"><OtpInput value={otp} onChange={(v) => { setOtp(v); setErr({}); }} error={!!err.otp} /></div>
              {err.otp && <div className="text-xs font-semibold text-red-600">{err.otp}</div>}
              <ABtn type="submit" className="w-full" icon={ShieldCheck}>Verify and continue</ABtn>
              <div className="text-center text-[13px] text-muted">{cd.left > 0 ? `Resend in 0:${String(cd.left).padStart(2, '0')}` : <button type="button" onClick={() => send(true)} className="font-semibold text-brand-700">Resend OTP</button>}</div>
            </motion.form>
          )}
        </AnimatePresence>
        <div className="space-y-1.5 py-6 text-center text-[11px] text-muted"><div className="flex items-center justify-center gap-1.5"><Lock className="h-3 w-3" />Protected with OTP and captcha · your number is never shared</div><div>Can&apos;t sign in? Ask your HR to check your registered number.</div></div>
      </div>
    </div>
  );
}

/** Clears all demo data in this browser or phone and starts fresh. */
export function ResetDemo({ className }: { className?: string }) {
  const [ask, setAsk] = useState(false);
  const go = async () => { await resetCloud(); try { ['budgetree-hr-v1', 'budgetree-engage-v1', 'budgetree-session-v1'].forEach((k) => localStorage.removeItem(k)); } catch {} useApp.getState().reset(); useEngage.getState().reset(); useSession.getState().empLogout(); toast.success('Demo data reset', { description: 'Everything is back to the starting data' }); setTimeout(() => location.reload(), 400); };
  return ask ? <div className={cn('flex items-center gap-2 rounded-xl bg-red-50 p-2.5 text-xs text-red-700', className)}><span className="flex-1">Reset all demo data on this device?</span><button type="button" onClick={() => setAsk(false)} className="rounded-lg px-2.5 py-1.5 font-semibold text-body">Cancel</button><button type="button" onClick={go} className="rounded-lg bg-red-600 px-2.5 py-1.5 font-semibold text-white">Reset</button></div>
    : <button type="button" onClick={() => setAsk(true)} className={cn('w-full text-center text-[11px] font-semibold text-muted underline-offset-2 hover:underline', className)}>Reset demo data</button>;
}

/* ---------------- Attendance gate: no access in working hours until punched in ---------------- */
export function useAttendanceState(empId: string, shift: string, name: string) {
  const punches = useEngage((e) => e.punches); const reqs = useEngage((e) => e.empReqs);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const i = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(i); }, []);
  const day = todayKey(); const today = punches[empId]?.[day];
  const label = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
  const holiday = HOLIDAYS.find((h) => h[0] === label);
  const onLeave = name === 'Dev Sharma' || reqs.some((r) => r.who === name && r.kind === 'leave' && r.status === 'Approved' && r.detail.includes(label));
  const pendingLeave = reqs.some((r) => r.who === name && r.kind === 'leave' && r.status === 'Pending' && r.detail.includes(label));
  const { start, end } = shiftWindow(shift);
  const mins = now.getHours() * 60 + now.getMinutes();
  const working = now.getDay() !== 0 && !holiday && mins >= start - 60 && mins < end;
  return { today, onLeave, pendingLeave, holiday, working, start, end, locked: working && !onLeave && !today?.in };
}

function Gate({ me, onPunch }: { me: any; onPunch: () => void }) {
  const st = useAttendanceState(me.id, me.shift, me.name);
  const out = useSession((s) => s.empLogout); const e = useEngage();
  const [leave, setLeave] = useState(false); const [why, setWhy] = useState(''); const [type, setType] = useState('Sick'); const [err, setErr] = useState('');
  const hh = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const late = new Date().getHours() * 60 + new Date().getMinutes() > st.start + 15;
  return (
    <div className="flex h-full flex-col overflow-y-auto overflow-x-hidden bg-canvas">
      <div className="hero-dark px-6 pb-16 pt-8 text-white">
        <div className="flex items-center justify-between"><div className="flex items-center gap-2"><BrandMark size={34} className="ring-1 ring-white/15" /><span className="text-[17px] font-bold tracking-tight">Engage</span></div><button onClick={() => { out(); toast('Signed out'); }} aria-label="Sign out" className="rounded-xl bg-white/10 p-2"><LogOut className="h-4 w-4" /></button></div>
        <div className="mt-7 flex items-center gap-3"><Avatar name={me.name} size={48} className="ring-2 ring-white/20" /><div><div className="text-sm text-white/65">Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}</div><div className="text-[22px] font-bold">{me.name}</div></div></div>
      </div>
      <div className="-mt-10 flex-1 px-5">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl border border-line bg-white p-6 text-center shadow-pop">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-700"><ScanFace className="h-8 w-8" /></div>
          <div className="mt-4 text-[19px] font-bold text-ink">Mark your attendance to start</div>
          <div className="mt-1 text-[13px] text-body">The app opens after you punch in with a selfie from inside the office.</div>
          <div className="mt-4 grid grid-cols-2 gap-2 text-left text-xs">
            <div className="rounded-xl bg-soft p-3"><div className="flex items-center gap-1 text-muted"><Clock className="h-3.5 w-3.5" />Shift</div><b className="text-ink">{hh(st.start)} - {hh(st.end)}</b></div>
            <div className="rounded-xl bg-soft p-3"><div className="flex items-center gap-1 text-muted"><MapPin className="h-3.5 w-3.5" />Office</div><b className="block truncate text-ink">{sitesFor(me, e.geoSites)[0]?.name || 'Not set'}</b></div>
          </div>
          {late && <div className="mt-3 rounded-xl bg-gold-soft px-3 py-2 text-xs font-semibold text-gold">You are past the 15-minute grace time. This punch will be marked late.</div>}
          <ABtn className="mt-5 w-full" icon={ScanFace} onClick={onPunch}>Punch in now</ABtn>
          <div className="mt-2 text-[11px] text-muted">Needs camera and location · within {fmtDist(sitesFor(me, e.geoSites)[0]?.radius || 0)} of the office</div>
        </motion.div>
        <button onClick={() => { setErr(''); setLeave(true); }} disabled={st.pendingLeave} className="mt-4 flex w-full items-center gap-3 rounded-2xl border border-line bg-white p-4 text-left disabled:opacity-70">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-soft text-body"><CalendarX2 className="h-5 w-5" /></span>
          <div className="flex-1"><div className="text-[14px] font-semibold text-ink">{st.pendingLeave ? 'Leave request sent for today' : 'Not coming in today?'}</div><div className="text-xs text-muted">{st.pendingLeave ? 'The app unlocks once HR approves it' : 'Apply for leave and HR is notified instantly'}</div></div>
          {!st.pendingLeave && <ArrowRight className="h-4 w-4 text-muted" />}
        </button>
      </div>
      <Sheet open={leave} onClose={() => setLeave(false)} title="Apply leave for today">
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">{['Sick', 'Casual', 'Emergency', 'Work from home'].map((t) => <button key={t} onClick={() => setType(t)} className={cn('rounded-xl border px-3.5 py-2 text-[13px] font-semibold', type === t ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-line text-body')}>{t}</button>)}</div>
          <AField label="Reason" error={err}><input className={aInput} value={why} onChange={(ev) => setWhy(ev.target.value.slice(0, 120))} placeholder="e.g. Fever since last night" /></AField>
          <ABtn className="w-full" onClick={() => { if (why.trim().length < 5) return setErr('Add a short reason (5+ characters)'); const d = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }); e.addReq({ kind: 'leave', who: me.name, title: `${type} leave`, detail: `${d} · 1 day · ${why.trim()}`, days: 1 }); toast.success('Leave request sent to HR'); setLeave(false); }}>Send to HR</ABtn>
        </div>
      </Sheet>
    </div>
  );
}

function AppOff() {
  return (<div className="flex min-h-[70vh] flex-col items-center justify-center px-8 text-center"><div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-line bg-white text-muted"><Lock className="h-6 w-6" /></div><div className="mt-4 text-lg font-bold text-ink">Not available</div><div className="mt-1 text-sm text-muted">Your company has not enabled this feature.</div><a href="/app" className="mt-5 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white">Go home</a></div>);
}

function StatusBar() {
  const [t, setT] = useState('');
  useEffect(() => { const f = () => setT(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false })); f(); const i = setInterval(f, 30000); return () => clearInterval(i); }, []);
  return (
    <div className="relative z-50 hidden h-9 shrink-0 items-center justify-between bg-canvas px-7 text-[12px] font-bold text-ink md:flex">
      <span>{t}</span><span className="absolute left-1/2 top-2 h-6 w-24 -translate-x-1/2 rounded-full bg-[#0c1512]" /><span className="flex items-center gap-1"><Signal className="h-3.5 w-3.5" /><Wifi className="h-3.5 w-3.5" /><BatteryFull className="h-4 w-4" /></span>
    </div>
  );
}

function Inner({ children }: { children: ReactNode }) {
  const path = usePathname();
  const people = useApp((s) => s.people); const empId = useSession((s) => s.emp);
  const me = people.find((p) => p.id === empId)!;
  const st = useAttendanceState(me.id, me.shift, me.name);
  const feat = useEngage((e) => e.featEmp);
  const [punching, setPunching] = useState(false);
  const off = path !== '/app' && blocked(feat, path);
  const sub = useEngage((e) => e.sub); const lock = missing(sub, path);
  return (
    <>
      <div id="app-scroll" className="no-scrollbar relative flex-1 overflow-y-auto pb-28">
        <div>{off ? <AppOff /> : lock ? <UpgradeWall need={lock} app /> : children}</div>
      </div>
      <BottomNav />
    </>
  );
}

export function EmployeeAppShell({ children }: { children: ReactNode }) {
  const emp = useSession((s) => s.emp);
  const people = useApp((s) => s.people);
  const path = usePathname(); const router = useRouter();
  const valid = useMemo(() => !!emp && people.some((p) => p.id === emp), [emp, people]);
  useEffect(() => { document.getElementById('app-scroll')?.scrollTo({ top: 0 }); }, [path]);
  useEffect(() => { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => {}); }, []);
  return (
    <div className="min-h-screen bg-[var(--outer)] md:flex md:items-center md:justify-center md:gap-16 md:p-6 min-[1800px]:[zoom:1.2] min-[2300px]:[zoom:1.5]">
      <div className={cn('hidden max-w-sm', process.env.NEXT_PUBLIC_APP_ONLY !== '1' && 'lg:block')}>
        <div className="flex items-center gap-2"><BrandMark size={36} /><span className="text-[22px] font-bold tracking-tight text-ink">Engage</span><span className="text-xs text-muted">by Budgetree</span></div>
        <h1 className="mt-5 text-[40px] font-bold leading-[1.05] tracking-tight text-ink">Your HR,<br />in your pocket.</h1>
        <p className="mt-4 text-[15px] text-body">Selfie + GPS attendance, payslips, leave, claims, rewards and your team. This is a live preview of the Android app.</p>
        <div className="mt-6 space-y-2 text-[13px] text-body">{['Punch in with camera and office geofence', 'Payslips, leave, claims and rewards in one place', 'Same data as the HR portal, live'].map((t) => <div key={t} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-brand-600" />{t}</div>)}</div>
        <button onClick={() => router.push('/')} className="mt-6 text-sm font-semibold text-brand-700">Admin portal →</button>
      </div>
      <div className="phone-frame relative flex h-[100dvh] w-full flex-col overflow-hidden bg-canvas md:h-[860px] md:max-h-[calc(100vh-48px)] md:w-[400px] md:rounded-[54px] md:border-[11px] md:border-[#0c1512] md:shadow-[0_40px_80px_rgba(11,42,32,.3)]">
        <StatusBar />
        {valid ? <Inner>{children}</Inner> : <EmpLogin />}
        <PaymentGate /><AddFunds />
      </div>
      <Smartphone className="hidden" />
    </div>
  );
}
