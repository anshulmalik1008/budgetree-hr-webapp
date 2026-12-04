/* eslint-disable @next/next/no-img-element */
import { cn } from './ui';
/** Budgetree wordmark. Monochrome inside the product (ink on light, white on dark); `color` uses the original blue for documents. */
export function BrandLogo({ className, color, white }: { className?: string; color?: boolean; white?: boolean }) {
  if (color) return <img src="/brand/budgetree-logo.png" alt="Budgetree" className={cn('h-6 w-auto', className)} />;
  if (white) return <img src="/brand/budgetree-logo-white.png" alt="Budgetree" className={cn('h-6 w-auto', className)} />;
  return (<>
    <img src="/brand/budgetree-logo-ink.png" alt="Budgetree" className={cn('h-6 w-auto dark:hidden', className)} />
    <img src="/brand/budgetree-logo-white.png" alt="Budgetree" className={cn('hidden h-6 w-auto dark:block', className)} />
  </>);
}
export function BrandMark({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <span className={cn('relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[30%] bg-[#0B0E0D]', className)} style={{ width: size, height: size, background: 'radial-gradient(70% 70% at 85% 8%, rgba(16,185,129,.35), transparent 60%), #0B0E0D' }}>
      <svg viewBox="0 0 120 130" style={{ height: size * 0.52 }}><rect x="12" y="2" width="20" height="84" fill="#F0F4F2" /><circle cx="56" cy="86" r="34" fill="none" stroke="#F0F4F2" strokeWidth="20" /><circle cx="106" cy="118" r="9" fill="#E2BE70" /></svg>
    </span>
  );
}
