'use client';
import { Glyph } from './glyph';
import { ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, X } from 'lucide-react';
import { cn } from './ui';
import { useApp } from '@/lib/store';
import { useSession } from '@/lib/session';

export const A = {
  ink: '#0B2A20', forest: '#0B3B2E', lime: '#C6F432', cream: '#F6F4EE', coral: '#FF7A59',
};

export function useMe() {
  const id = useSession((s) => s.emp);
  const people = useApp((s) => s.people);
  return people.find((p) => p.id === id) || people[2];
}

export function AppHeader({ title, sub, back, right, dark }: { title: ReactNode; sub?: ReactNode; back?: boolean | string; right?: ReactNode; dark?: boolean }) {
  const router = useRouter();
  return (
    <div className={cn('sticky top-0 z-20 flex items-center gap-3 px-5 pb-3 pt-4 backdrop-blur-xl', dark ? 'bg-deep/95 text-white' : 'bg-canvas/90 text-ink')}>
      {back && (
        <button onClick={() => (typeof back === 'string' ? router.push(back) : router.back())} aria-label="Back" className={cn('flex h-10 w-10 items-center justify-center rounded-full transition active:scale-90', dark ? 'bg-white/10' : 'bg-white shadow-sm ring-1 ring-black/5')}>
          <ChevronLeft className="h-5 w-5" />
        </button>
      )}
      <div className="min-w-0 flex-1">
        <div className="truncate text-[19px] font-extrabold tracking-tight">{title}</div>
        {sub && <div className={cn('truncate text-xs', dark ? 'text-white/60' : 'text-muted')}>{sub}</div>}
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
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" onClick={onClose} />
          <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 380, damping: 38 }}
            drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.4 }} onDragEnd={(_, i) => i.offset.y > 120 && onClose()}
            className={cn('relative w-full overflow-hidden rounded-t-[30px] bg-white', tall ? 'h-[90%]' : 'max-h-[88%]')}>
            <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-black/10" />
            {title && <div className="flex items-center justify-between px-5 pb-2 pt-3"><div className="text-[17px] font-extrabold text-ink">{title}</div><button onClick={onClose} aria-label="Close" className="rounded-full bg-soft p-2"><X className="h-4 w-4" /></button></div>}
            <div className={cn('overflow-y-auto px-5 pb-8', tall ? 'h-[calc(100%-64px)]' : 'max-h-[calc(88vh-64px)]')}>{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Seg({ items, value, onChange, id = 'seg', dark }: { items: string[]; value: string; onChange: (v: string) => void; id?: string; dark?: boolean }) {
  return (
    <div className={cn('flex rounded-full p-1', dark ? 'bg-white/10' : 'bg-white ring-1 ring-black/5')}>
      {items.map((it) => (
        <button key={it} onClick={() => onChange(it)} className={cn('relative flex-1 rounded-full px-3 py-2 text-[13px] font-bold transition', value === it ? (dark ? 'text-[#1B1507]' : 'text-canvas') : dark ? 'text-white/70' : 'text-muted')}>
          {value === it && <motion.span layoutId={id} className={cn('absolute inset-0 rounded-full', dark ? 'bg-gold' : 'bg-ink')} transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
          <span className="relative">{it}</span>
        </button>
      ))}
    </div>
  );
}

export function ACard({ children, className, onClick, delay = 0 }: { children: ReactNode; className?: string; onClick?: () => void; delay?: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.4, ease: [0.22, 1, 0.36, 1] }} whileTap={onClick ? { scale: 0.98 } : undefined}
      onClick={onClick} className={cn('rounded-[24px] p-4 shadow-[0_1px_2px_rgba(11,42,32,.04)] ring-1 ring-black/[.04]', !/(^|\s)bg-/.test(className || '') && 'bg-white', onClick && 'cursor-pointer', className)}>
      {children}
    </motion.div>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return <div className="mb-2.5 mt-6 flex items-center justify-between px-1"><h3 className="text-[15px] font-extrabold tracking-tight text-ink">{children}</h3>{action}</div>;
}

export function ABtn({ children, onClick, kind = 'dark', className, disabled, type = 'button', icon: Icon }: { children: ReactNode; onClick?: () => void; kind?: 'dark' | 'lime' | 'light' | 'coral'; className?: string; disabled?: boolean; type?: 'button' | 'submit'; icon?: any }) {
  const k = { dark: 'bg-ink text-canvas', lime: 'bg-gold text-ink', light: 'bg-white text-ink ring-1 ring-black/10', coral: 'bg-coral text-white' }[kind];
  return (
    <motion.button whileTap={{ scale: 0.96 }} type={type} disabled={disabled} onClick={onClick} className={cn('inline-flex h-12 items-center justify-center gap-2 rounded-full px-5 text-[14px] font-bold transition disabled:opacity-40', k, className)}>
      {Icon && <Icon className="h-[18px] w-[18px]" />}{children}
    </motion.button>
  );
}

export const aInput = 'h-12 w-full rounded-2xl border border-black/10 bg-soft px-4 text-[14px] text-ink outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-gold/30 placeholder:text-muted';

export function AField({ label, error, children, hint }: { label: string; error?: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[12px] font-bold uppercase tracking-wide text-muted">{label}</span>
      <div className={cn(error && '[&_input]:border-red-400 [&_textarea]:border-red-400 [&_select]:border-red-400')}>{children}</div>
      <AnimatePresence>{error ? <motion.span initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0, x: [0, -4, 4, 0] }} exit={{ opacity: 0 }} className="mt-1.5 block text-xs font-semibold text-red-600">{error}</motion.span> : hint ? <span className="mt-1.5 block text-xs text-muted">{hint}</span> : null}</AnimatePresence>
    </label>
  );
}

export function Empty2({ emoji, title, sub }: { emoji: string; title: string; sub?: string }) {
  return <div className="py-10 text-center"><motion.div animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 3 }} className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-soft text-muted"><Glyph e={emoji} className="h-7 w-7" /></motion.div><div className="mt-3 font-bold text-ink">{title}</div>{sub && <div className="mt-1 text-sm text-muted">{sub}</div>}</div>;
}
