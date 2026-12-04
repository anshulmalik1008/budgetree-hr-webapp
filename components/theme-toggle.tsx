'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Moon, Sun, Monitor, Check } from 'lucide-react';
import { useTheme, Mode } from '@/lib/theme';
import { cn } from './ui';

export const MODES: { m: Mode; label: string; icon: any }[] = [{ m: 'light', label: 'Light', icon: Sun }, { m: 'dark', label: 'Dark', icon: Moon }, { m: 'system', label: 'System default', icon: Monitor }];

export function ThemeToggle({ className }: { className?: string }) {
  const inApp = usePathname().startsWith('/app');
  const t = useTheme(); const mode = (inApp ? t.app : t.admin) || 'system';
  const setMode = inApp ? t.setApp : t.setAdmin;
  const [open, setOpen] = useState(false); const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const h = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false); document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h); }, []);
  const Cur = MODES.find((x) => x.m === mode)!.icon;
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} aria-label="Appearance" title="Appearance" className={cn('flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-white text-body transition hover:text-ink', className)}>
        <AnimatePresence mode="wait" initial={false}><motion.span key={mode} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}><Cur className="h-[18px] w-[18px]" /></motion.span></AnimatePresence>
      </button>
      <AnimatePresence>{open && (
        <motion.div initial={{ opacity: 0, y: -4, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }} className="absolute right-0 top-12 z-50 w-48 rounded-2xl border border-line bg-white p-1.5 shadow-pop">
          <div className="px-2.5 pb-1 pt-1.5 text-[10px] font-bold uppercase tracking-wider text-muted">Appearance</div>
          {MODES.map(({ m, label, icon: I }) => <button key={m} onClick={() => { setMode(m); setOpen(false); }} className={cn('flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] transition hover:bg-soft', mode === m ? 'font-semibold text-ink' : 'text-body')}><I className="h-4 w-4" />{label}{mode === m && <Check className="ml-auto h-4 w-4 text-brand-600" />}</button>)}
        </motion.div>)}</AnimatePresence>
    </div>
  );
}
