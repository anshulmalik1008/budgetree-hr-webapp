'use client';
import { Toaster } from 'sonner';
import { AppShell } from './shell';
import { PaymentGate, AddFunds, UpgradeModal } from './payments';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AppShell>{children}</AppShell>
      <PaymentGate />
      <AddFunds />
      <UpgradeModal />
      <Toaster position="bottom-right" richColors closeButton toastOptions={{ style: { fontFamily: 'Inter Variable, Inter, sans-serif', borderRadius: 14 } }} />
    </>
  );
}
