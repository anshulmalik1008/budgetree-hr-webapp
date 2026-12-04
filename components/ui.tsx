'use client';
import { clsx } from 'clsx';
import { motion, AnimatePresence, animate, useInView } from 'framer-motion';
import { ChevronDown, Search, X, Loader2 } from 'lucide-react';
import { ReactNode, useEffect, useRef, useState } from 'react';
import { initials } from '@/lib/data';

export const cn = clsx;

// ---------- Button ----------
type BtnKind = 'primary' | 'secondary' | 'ghost' | 'danger' | 'link';
export function Button({ kind = 'primary', size = 'md', icon: Icon, children, className, loading, ...rest }: {
  kind?: BtnKind; size?: 'sm' | 'md'; icon?: any; children?: ReactNode; className?: string; loading?: boolean;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const base = 'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-200 active:scale-[.97] disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap';
  const sz = size === 'sm' ? 'h-8 px-3 text-xs' : 'h-10 px-4 text-[13px]';
  const k = {
    primary: 'bg-brand-700 text-white shadow-[0_6px_16px_rgba(4,120,87,.25)] hover:bg-brand-800 hover:-translate-y-[1px]',
    secondary: 'bg-white text-ink border border-line hover:border-brand-300 hover:bg-brand-50',
    ghost: 'bg-brand-50 text-brand-800 hover:bg-brand-100',
    danger: 'bg-red-600 text-white hover:bg-red-700',
    link: 'text-brand-700 hover:underline px-0 h-auto',
  }[kind];
  return (
    <button className={cn(base, kind !== 'link' && sz, k, className)} {...rest}>
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : Icon ? <Icon className="h-4 w-4" /> : null}
      {children}
    </button>
  );
}

// ---------- Card ----------
export function Card({ children, className, title, sub, right, pad = true, delay = 0 }: {
  children?: ReactNode; className?: string; title?: ReactNode; sub?: ReactNode; right?: ReactNode; pad?: boolean; delay?: number;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      className={cn('min-w-0 rounded-3xl border border-line/80 bg-white shadow-card', pad && 'p-4 sm:p-5 md:p-6', className)}
    >
      {(title || right) && (
        <div className={cn('flex items-start gap-3', pad ? 'mb-4' : 'p-5 pb-0 mb-4')}>
          <div className="min-w-0 flex-1">
            {title && <h3 className="text-base font-bold text-ink">{title}</h3>}
            {sub && <p className="mt-0.5 text-xs text-muted">{sub}</p>}
          </div>
          {right && <div className="flex items-center gap-2">{right}</div>}
        </div>
      )}
      {children}
    </motion.section>
  );
}

// ---------- Badge ----------
export type Tone = 'ok' | 'warn' | 'bad' | 'neu' | 'info' | 'vio';
const TONE: Record<Tone, string> = {
  ok: 'bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-200', warn: 'bg-gold-soft text-gold ring-1 ring-inset ring-gold/30', bad: 'bg-red-50 text-red-600 ring-1 ring-inset ring-red-200',
  neu: 'bg-soft text-body ring-1 ring-inset ring-line', info: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200', vio: 'bg-gold-soft text-gold ring-1 ring-inset ring-gold/30',
};
const DOT: Record<Tone, string> = { ok: 'bg-brand-500', warn: 'bg-gold', bad: 'bg-red-500', neu: 'bg-muted', info: 'bg-slate-500', vio: 'bg-gold' };
export function Badge({ children, tone = 'ok', className }: { children: ReactNode; tone?: Tone; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-[3px] text-[11px] font-semibold whitespace-nowrap', TONE[tone], className)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', DOT[tone])} />
      {children}
    </span>
  );
}
export const toneOf = (s: string): Tone =>
  /verified|approved|active|success|credited|paid|done|completed|generated|delivered|on track|present|matched|signed|cleared|in\b/i.test(s) ? 'ok'
    : /pending|late|probation|warn|at risk|review|scheduled|half|over limit|in progress|skipped/i.test(s) ? 'warn'
      : /failed|rejected|absent|off track|not punched|no punch|high|return due|missing/i.test(s) ? 'bad'
        : /processing|info|new|upcoming|in stock|open|calculating/i.test(s) ? 'info' : 'neu';

// ---------- Avatar ----------
const AV = [['bg-brand-100', 'text-brand-700'], ['bg-blue-50', 'text-blue-700'], ['bg-amber-50', 'text-amber-700'], ['bg-teal-50', 'text-teal-700'], ['bg-red-50', 'text-red-600']];
const AV_NAMES = new Set(['aditi-verma', 'aman-verma', 'ananya-singh', 'arjun-mehta', 'dev-sharma', 'farah-qureshi', 'farhan-ali', 'gaurav-saini', 'ishita-rao', 'kabir-sethi', 'karan-malhotra', 'kavya-menon', 'manish-tiwari', 'meera-iyer', 'neha-gupta', 'nikhil-rao', 'nisha-kapoor', 'pooja-nair', 'priya-das', 'rahul-arora', 'ritesh-kumar', 'riya-sen', 'rohan-gupta', 'sara-khan', 'siddharth-rao', 'tanya-bose', 'vikram-joshi']);
export const avatarSrc = (name: string) => { const s = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); return AV_NAMES.has(s) ? `/avatars/${s}.svg` : null; };
export function Avatar({ name, size = 32, className, ring }: { name: string; size?: number; className?: string; ring?: boolean }) {
  const h = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % 5;
  const src = avatarSrc(name);
  const [bad, setBad] = useState(false);
  if (src && !bad) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={name} width={size} height={size} onError={() => setBad(true)} style={{ width: size, height: size }} className={cn('shrink-0 rounded-full object-cover', ring && 'ring-2 ring-white', className)} />;
  }
  return (
    <span style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }} className={cn('inline-flex shrink-0 items-center justify-center rounded-full font-bold', AV[h][0], AV[h][1], ring && 'ring-2 ring-white', className)}>
      {initials(name)}
    </span>
  );
}
export function Person({ name, sub, link }: { name: string; sub?: string; link?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <Avatar name={name} />
      <div className="min-w-0">
        <div className={cn('truncate text-[13px] font-semibold', link ? 'text-brand-700' : 'text-ink')}>{name}</div>
        {sub && <div className="truncate text-[11px] text-muted">{sub}</div>}
      </div>
    </div>
  );
}

// ---------- Toggle / Checkbox ----------
export function Toggle({ on, onChange, label }: { on: boolean; onChange?: (v: boolean) => void; label?: string }) {
  return (
    <button aria-label={label} role="switch" aria-checked={on} onClick={() => onChange?.(!on)}
      className={cn('relative h-[22px] w-10 shrink-0 rounded-full transition-colors duration-300', on ? 'bg-brand-700' : 'bg-line')}>
      <motion.span layout transition={{ type: 'spring', stiffness: 600, damping: 32 }}
        className={cn('absolute top-[3px] h-4 w-4 rounded-full bg-white shadow', on ? 'right-[3px]' : 'left-[3px]')} />
    </button>
  );
}
export function Check({ on, onChange }: { on: boolean; onChange?: (v: boolean) => void }) {
  return (
    <button onClick={(e) => { e.stopPropagation(); onChange?.(!on); }}
      className={cn('flex h-4 w-4 shrink-0 items-center justify-center rounded border transition', on ? 'border-brand-700 bg-brand-700' : 'border-[#C9D6CE] bg-white hover:border-brand-500')}>
      {on && <svg viewBox="0 0 24 24" className="h-3 w-3 text-white" fill="none" stroke="currentColor" strokeWidth={4}><path d="M20 6 9 17l-5-5" /></svg>}
    </button>
  );
}

// ---------- Inputs ----------
export function Field({ label, req, children, hint, error }: { label: string; req?: boolean; children: ReactNode; hint?: string; error?: string | null }) {
  return (
    <label className={cn('block', error && '[&_input]:border-red-400 [&_input]:bg-red-50/40 [&_select]:border-red-400')}>
      <span className="mb-1.5 block text-xs font-medium text-body">{label}{req && <span className="text-red-600"> *</span>}</span>
      {children}
      <AnimatePresence initial={false}>
        {error ? (
          <motion.span key="e" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto', x: [0, -4, 4, -2, 0] }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }} className="mt-1 flex items-center gap-1 text-[11px] font-medium text-red-600">
            <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2.5}><circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" /></svg>{error}
          </motion.span>
        ) : hint ? <span className="mt-1 block text-[11px] text-muted">{hint}</span> : null}
      </AnimatePresence>
    </label>
  );
}
export const inputCls = 'h-10 w-full rounded-xl border border-line bg-white px-3 text-[13px] text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100 placeholder:text-muted';
export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(inputCls, props.className)} />;
}
export function Select({ value, onChange, options, className, label }: { value: string; onChange?: (v: string) => void; options: string[]; className?: string; label?: string }) {
  return (
    <div className={cn('relative', className)}>
      <select aria-label={label} value={value} onChange={(e) => onChange?.(e.target.value)} className={cn(inputCls, 'appearance-none pr-9 cursor-pointer')}>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-muted" />
    </div>
  );
}
export function SearchBox({ value, onChange, placeholder = 'Search staff', className }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string }) {
  return (
    <div className={cn('relative', className)}>
      <Search className="absolute left-3 top-3 h-4 w-4 text-muted" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={cn(inputCls, 'pl-9')} />
      {value && <button onClick={() => onChange('')} className="absolute right-2.5 top-2.5 rounded p-0.5 text-muted hover:bg-line2"><X className="h-4 w-4" /></button>}
    </div>
  );
}

// ---------- Tabs ----------
export function PillTabs({ tabs, value, onChange, id = 'pill' }: { tabs: string[]; value: string; onChange: (t: string) => void; id?: string }) {
  return (
    <div className="no-scrollbar flex gap-1.5 overflow-x-auto rounded-2xl border border-line bg-white p-1.5 shadow-card">
      {tabs.map((t) => (
        <button key={t} onClick={() => onChange(t)} className={cn('relative whitespace-nowrap rounded-[10px] px-3.5 py-2 text-[13px] font-semibold transition-colors', value === t ? 'text-white' : 'text-body hover:text-ink hover:bg-soft')}>
          {value === t && <motion.span layoutId={id} className="absolute inset-0 rounded-[10px] bg-brand shadow-glow" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
          <span className="relative">{t}</span>
        </button>
      ))}
    </div>
  );
}
export function LineTabs({ tabs, value, onChange, counts = {}, id = 'line' }: { tabs: string[]; value: string; onChange: (t: string) => void; counts?: Record<string, number>; id?: string }) {
  return (
    <div className="no-scrollbar flex gap-6 overflow-x-auto border-b border-line">
      {tabs.map((t) => (
        <button key={t} onClick={() => onChange(t)} className={cn('relative flex items-center gap-2 whitespace-nowrap pb-3 pt-1 text-[13px] font-semibold transition-colors', value === t ? 'text-brand-700' : 'text-muted hover:text-body')}>
          {t}
          {counts[t] ? <span className="rounded-full bg-red-50 px-1.5 py-px text-[10px] font-bold text-red-600">{counts[t]}</span> : null}
          {value === t && <motion.span layoutId={id} className="absolute -bottom-px left-0 right-0 h-[3px] rounded-full bg-brand-700" />}
        </button>
      ))}
    </div>
  );
}
export function Chips({ items, value, onChange }: { items: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((t) => (
        <button key={t} onClick={() => onChange(t)} className={cn('rounded-full border px-3.5 py-1.5 text-xs font-semibold transition', value === t ? 'border-brand-700 bg-brand-100 text-brand-700' : 'border-line bg-white text-body hover:border-brand-300')}>
          {t}
        </button>
      ))}
    </div>
  );
}

// ---------- Count up ----------
export function CountUp({ value, prefix = '', suffix = '', decimals = 0 }: { value: number; prefix?: string; suffix?: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView || !ref.current) return;
    const c = animate(0, value, {
      duration: 1.1, ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => { if (ref.current) ref.current.textContent = prefix + v.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix; },
    });
    return () => c.stop();
  }, [inView, value, prefix, suffix, decimals]);
  return <span ref={ref}>{prefix}0{suffix}</span>;
}

// ---------- Stat ----------
const STAT_TONE: Record<Tone, string> = { ok: 'bg-brand-50 text-brand-700', info: 'bg-soft text-body', warn: 'bg-gold-soft text-gold', bad: 'bg-red-50 text-red-600', vio: 'bg-soft text-body', neu: 'bg-soft text-body' };
export function Stat({ label, value, sub, icon: Icon, tone = 'ok', subTone, i = 0, num, prefix, suffix, decimals }: {
  label: string; value?: ReactNode; sub?: ReactNode; icon: any; tone?: Tone; subTone?: string; i?: number; num?: number; prefix?: string; suffix?: string; decimals?: number;
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -3 }} className="group min-w-0 rounded-3xl border border-line/80 bg-white p-4 sm:p-5 shadow-card transition-shadow hover:shadow-pop">
      <div className="flex items-center gap-2.5">
        <span className={cn('flex h-10 w-10 items-center justify-center rounded-2xl transition-transform group-hover:scale-110', STAT_TONE[tone])}><Icon className="h-[18px] w-[18px]" /></span>
        <span className="text-xs font-medium text-body">{label}</span>
      </div>
      <div className={cn('mt-3 text-2xl font-bold tracking-tight text-ink', (prefix === '₹' || /pts|points/.test(suffix || '')) && 'text-gold-grad')}>{num !== undefined ? <CountUp value={num} prefix={prefix} suffix={suffix} decimals={decimals} /> : value}</div>
      {sub && <div className={cn('mt-1 text-xs', subTone || 'text-muted')}>{sub}</div>}
    </motion.div>
  );
}

// ---------- Progress ----------
export function Progress({ value, className, tone = 'brand' }: { value: number; className?: string; tone?: 'brand' | 'amber' | 'red' }) {
  return (
    <div className={cn('h-2 w-full overflow-hidden rounded-full bg-line2', className)}>
      <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, Math.max(0, value))}%` }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        className={cn('h-full rounded-full', tone === 'brand' ? 'bg-brand' : tone === 'amber' ? 'bg-amber-500' : 'bg-red-500')} />
    </div>
  );
}

// ---------- Modal / Drawer ----------
export function Modal({ open, onClose, children, width = 560, title, sub }: { open: boolean; onClose: () => void; children: ReactNode; width?: number; title?: ReactNode; sub?: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 pt-[8vh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div className="fixed inset-0 bg-ink/45 backdrop-blur-[3px]" onClick={onClose} />
          <motion.div role="dialog" aria-modal="true" style={{ maxWidth: width }} className="relative w-full rounded-[20px] bg-white shadow-pop"
            initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.97 }} transition={{ type: 'spring', stiffness: 380, damping: 30 }}>
            {title && (
              <div className="flex items-start gap-3 border-b border-line2 px-6 pb-4 pt-5">
                <div className="flex-1">
                  <h2 className="text-lg font-bold text-ink">{title}</h2>
                  {sub && <p className="mt-0.5 text-[13px] text-muted">{sub}</p>}
                </div>
                <button onClick={onClose} aria-label="Close" className="rounded-lg bg-soft p-2 text-body transition hover:rotate-90 hover:bg-line2"><X className="h-4 w-4" /></button>
              </div>
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
export function Drawer({ open, onClose, children, title, sub, width = 460 }: { open: boolean; onClose: () => void; children: ReactNode; title: ReactNode; sub?: ReactNode; width?: number }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={onClose} />
          <motion.aside style={{ width }} className="absolute right-0 top-0 flex h-full max-w-full flex-col bg-white shadow-pop"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 320, damping: 34 }}>
            <div className="flex items-start gap-3 border-b border-line px-6 py-5">
              <div className="flex-1"><h2 className="text-lg font-bold">{title}</h2>{sub && <p className="text-[13px] text-muted">{sub}</p>}</div>
              <button onClick={onClose} aria-label="Close" className="rounded-lg bg-soft p-2 text-body hover:bg-line2"><X className="h-4 w-4" /></button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ---------- Empty ----------
export function Empty({ icon: Icon, title, sub, action }: { icon: any; title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center">
      <div className="mb-4 flex h-16 w-16 animate-floaty items-center justify-center rounded-2xl bg-brand-100 text-brand-700"><Icon className="h-8 w-8" /></div>
      <h4 className="text-[15px] font-bold">{title}</h4>
      {sub && <p className="mt-1 max-w-sm text-[13px] text-muted">{sub}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

// ---------- Section label ----------
export const Label = ({ children }: { children: ReactNode }) => <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-muted">{children}</div>;

// ---------- Hook ----------
export function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}
