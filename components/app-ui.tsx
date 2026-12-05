'use client';
import { ReactNode, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, X } from 'lucide-react';
import { cn } from './ui';
import { useApp } from '@/lib/store';
import { useSession } from '@/lib/session';
import { Glyph } from './glyph';

/* Employee app design system - same tokens as the admin portals (emerald actions, gold for money and points). */

export function useMe() {
  const id = useSession((s) => s.emp);
  const people = useApp((s) => s.people);
  return people.find((p) => p.id === id) || people[2];
}

export function AppHeader({ title, sub, back, right }: { title: ReactNode; sub?: ReactNode; back?: boolean | string; right?: ReactNode; dark?: boolean }) {
  const router = useRouter();
  const [shadow, setShadow] = useState(false);
  useEffect(() => { const el = document.getElementById('app-scroll'); if (!el) return; const f = () => setShadow(el.scrollTop > 4); f(); el.addEventListener('scroll', f, { passive: true }); return () => el.removeEventListener('scroll', f); }, []);
  return (
    <div className={cn('sticky top-0 z-20 mb-3 flex min-h-[60px] items-center gap-3 bg-canvas/85 px-4 py-2.5 backdrop-blur-xl transition-shadow', shadow ? 'border-b border-line/70 shadow-[0_6px_20px_-12px_rgba(15,40,30,.25)]' : 'border-b border-transparent')}>
      {back && (
        <button onClick={() => (typeof back === 'string' ? router.push(back) : router.back())} aria-label="Back" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-white text-ink shadow-sm transition active:scale-90">
          <ChevronLeft className="h-5 w-5" />
        </button>
      )}
      <div className="min-w-0 flex-1">
        <div className={cn('truncate font-bold tracking-tight text-ink', back ? 'text-[18px]' : 'text-[22px]')}>{title}</div>
        {sub && <div className="truncate text-[12px] text-muted">{sub}</div>}
      </div>
      {right}
    </div>
  );
}

export function Sheet({ open, onClose, title, children, tall }: { open: boolean; onClose: () => void; title?: ReactNode; children: ReactNode; tall?: boolean }) {
  useEffect(() => {
    if (!open) return; const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[55] flex items-end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/45" onClick={onClose} />
          <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 420, damping: 40 }}
            drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.35 }} onDragEnd={(_, i) => i.offset.y > 120 && onClose()}
            className={cn('relative w-full overflow-hidden rounded-t-3xl border-t border-line bg-white', tall ? 'h-[90%]' : 'max-h-[88%]')}>
            <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-line" />
            {title && <div className="flex items-center justify-between px-5 pb-2 pt-3"><div className="text-[17px] font-bold text-ink">{title}</div><button onClick={onClose} aria-label="Close" className="rounded-xl border border-line p-1.5 text-muted"><X className="h-4 w-4" /></button></div>}
            <div className={cn('overflow-y-auto px-5 pb-8', tall ? 'h-[calc(100%-64px)]' : 'max-h-[calc(88vh-64px)]')}>{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Seg({ items, value, onChange, id = 'seg' }: { items: string[]; value: string; onChange: (v: string) => void; id?: string; dark?: boolean }) {
  return (
    <div className="flex rounded-xl border border-line bg-soft p-1">
      {items.map((it) => (
        <button key={it} onClick={() => onChange(it)} className={cn('relative flex-1 rounded-lg px-3 py-2 text-[13px] font-semibold transition', value === it ? 'text-ink' : 'text-muted')}>
          {value === it && <motion.span layoutId={id} className="absolute inset-0 rounded-lg bg-white shadow-[0_1px_3px_rgba(15,22,19,.12)] ring-1 ring-line" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
          <span className="relative">{it}</span>
        </button>
      ))}
    </div>
  );
}

export function ACard({ children, className, onClick, delay = 0 }: { children: ReactNode; className?: string; onClick?: () => void; delay?: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.3, ease: [0.22, 1, 0.36, 1] }} whileTap={onClick ? { scale: 0.985 } : undefined}
      onClick={onClick} className={cn('rounded-2xl border border-line/80 p-4 shadow-card', !/(^|\s)(bg-|hero-)/.test(className || '') && 'bg-white', onClick && 'cursor-pointer', className)}>
      {children}
    </motion.div>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return <div className="mb-2.5 mt-6 flex items-center justify-between px-0.5"><h3 className="text-[15px] font-bold tracking-tight text-ink">{children}</h3>{action}</div>;
}

export function ABtn({ children, onClick, kind = 'dark', className, disabled, type = 'button', icon: Icon }: { children: ReactNode; onClick?: () => void; kind?: 'dark' | 'lime' | 'light' | 'coral'; className?: string; disabled?: boolean; type?: 'button' | 'submit'; icon?: any }) {
  const k = { dark: 'bg-brand-700 text-white shadow-[0_6px_16px_rgba(4,120,87,.22)]', lime: 'bg-gold text-[#1B1507]', light: 'border border-line bg-white text-ink', coral: 'bg-red-600 text-white' }[kind];
  return (
    <motion.button whileTap={{ scale: 0.97 }} type={type} disabled={disabled} onClick={onClick} className={cn('inline-flex h-12 items-center justify-center gap-2 rounded-xl px-5 text-[14px] font-semibold transition disabled:opacity-40', k, className)}>
      {Icon && <Icon className="h-[18px] w-[18px]" />}{children}
    </motion.button>
  );
}

export const aInput = 'h-12 w-full rounded-xl border border-line bg-white px-4 text-[14px] text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100 placeholder:text-muted';

export function AField({ label, error, children, hint }: { label: string; error?: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-semibold text-ink">{label}</span>
      <div className={cn(error && '[&_input]:border-red-400 [&_textarea]:border-red-400 [&_select]:border-red-400')}>{children}</div>
      <AnimatePresence>{error ? <motion.span initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-1.5 block text-xs font-semibold text-red-600">{error}</motion.span> : hint ? <span className="mt-1.5 block text-xs text-muted">{hint}</span> : null}</AnimatePresence>
    </label>
  );
}

export function Empty2({ emoji, title, sub }: { emoji: string; title: string; sub?: string }) {
  return <div className="py-10 text-center"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-line bg-white text-muted"><Glyph e={emoji} className="h-6 w-6" /></div><div className="mt-3 font-semibold text-ink">{title}</div>{sub && <div className="mt-1 text-sm text-muted">{sub}</div>}</div>;
}

export function Pill({ children, tone = 'neu' }: { children: ReactNode; tone?: 'ok' | 'warn' | 'bad' | 'neu' }) {
  const t = { ok: 'bg-brand-50 text-brand-700 ring-brand-200', warn: 'bg-gold-soft text-gold ring-gold/30', bad: 'bg-red-50 text-red-600 ring-red-200', neu: 'bg-soft text-body ring-line' }[tone];
  return <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset', t)}>{children}</span>;
}
