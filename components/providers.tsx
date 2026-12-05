'use client';
import { Toaster } from 'sonner';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useTheme, apply, resolve } from '@/lib/theme';
import { AppShell } from './shell';
import { PaymentGate, AddFunds, UpgradeModal } from './payments';
import { startSync } from '@/lib/sync';

export function Providers({ children }: { children: React.ReactNode }) {
  const inApp = usePathname().startsWith('/app');
  const t = useTheme();
  useEffect(() => { startSync(); }, []);
  const mode = inApp ? (t.app || 'light') : t.admin;
  const [sys, setSys] = useState(false);
  useEffect(() => { const mq = window.matchMedia('(prefers-color-scheme: dark)'); setSys(mq.matches); const h = (e: MediaQueryListEvent) => setSys(e.matches); mq.addEventListener('change', h); return () => mq.removeEventListener('change', h); }, []);
  const dark = mode === 'dark' || (mode === 'system' && sys);
  useEffect(() => { apply(dark); }, [dark]);
  const theme = dark ? 'dark' : 'light';
  return (
    <>
      <AppShell>{children}</AppShell>
      {!inApp && <><PaymentGate /><AddFunds /><UpgradeModal /></>}
      <Toaster theme={theme} position={inApp ? 'top-center' : 'bottom-right'} richColors closeButton toastOptions={{ style: { fontFamily: 'Inter Variable, Inter, sans-serif', borderRadius: 16 } }} />
    </>
  );
}
