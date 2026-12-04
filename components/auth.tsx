'use client';
import { useEffect, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { cn } from './ui';

const CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export function Captcha({ onChange, seed }: { onChange: (code: string) => void; seed: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const code = Array.from({ length: 5 }, () => CHARS[Math.floor(Math.random() * CHARS.length)]).join('');
    onChange(code);
    try { if (process.env.NODE_ENV !== 'production' || localStorage.getItem('bt-e2e')) (window as any).__cap = code; } catch {}
    const c = ref.current; if (!c) return; const x = c.getContext('2d'); if (!x) return;
    const W = c.width, H = c.height;
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#ECFDF5'); g.addColorStop(1, '#F0F9FF');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) { x.strokeStyle = `hsla(${150 + Math.random() * 80},60%,45%,.45)`; x.lineWidth = 1 + Math.random(); x.beginPath(); x.moveTo(Math.random() * W, Math.random() * H); x.bezierCurveTo(Math.random() * W, Math.random() * H, Math.random() * W, Math.random() * H, Math.random() * W, Math.random() * H); x.stroke(); }
    for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(6,95,70,${Math.random() * 0.35})`; x.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
    code.split('').forEach((ch, i) => {
      x.save(); x.translate(18 + i * 26, H / 2 + 8); x.rotate((Math.random() - 0.5) * 0.6);
      x.font = `${700 + Math.floor(Math.random() * 2) * 100} ${24 + Math.random() * 6}px Inter Variable, Arial`;
      x.fillStyle = ['#065F46', '#1E3A8A', '#7C2D12', '#4C1D95', '#0F766E'][i % 5]; x.fillText(ch, 0, 0); x.restore();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, seed]);
  return (
    <div className="flex items-center gap-2">
      <canvas ref={ref} width={150} height={48} className="h-12 w-[150px] select-none rounded-xl ring-1 ring-line" aria-label="Captcha image" />
      <button type="button" onClick={() => setN(n + 1)} className="flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-white text-muted transition hover:rotate-180 hover:text-brand-700" aria-label="New captcha"><RefreshCw className="h-4 w-4" /></button>
    </div>
  );
}

export function OtpInput({ value, onChange, error, length = 6 }: { value: string; onChange: (v: string) => void; error?: boolean; length?: number }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const set = (i: number, d: string) => {
    const arr = value.padEnd(length, ' ').split('');
    arr[i] = d || ' ';
    onChange(arr.join('').replace(/\s+$/, ''));
  };
  return (
    <div className={cn('flex gap-2', error && 'animate-[shake_.4s]')}>
      {Array.from({ length }).map((_, i) => (
        <input key={i} ref={(el) => { refs.current[i] = el; }} value={value[i]?.trim() || ''} inputMode="numeric" maxLength={1} aria-label={`OTP digit ${i + 1}`}
          onChange={(e) => { const d = e.target.value.replace(/\D/g, '').slice(-1); set(i, d); if (d && i < length - 1) refs.current[i + 1]?.focus(); }}
          onKeyDown={(e) => { if (e.key === 'Backspace' && !value[i]?.trim() && i > 0) refs.current[i - 1]?.focus(); if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus(); if (e.key === 'ArrowRight' && i < length - 1) refs.current[i + 1]?.focus(); }}
          onPaste={(e) => { const p = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length); if (p) { e.preventDefault(); onChange(p); refs.current[Math.min(p.length, length - 1)]?.focus(); } }}
          className={cn('h-12 w-11 rounded-xl border bg-white text-center text-lg font-bold text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100', error ? 'border-red-400' : 'border-line')} />
      ))}
    </div>
  );
}

export function useCountdown() {
  const [left, setLeft] = useState(0);
  useEffect(() => { if (left <= 0) return; const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t); }, [left]);
  return { left, start: (s = 30) => setLeft(s) };
}

export const maskEmail = (e: string) => { const [u, d] = e.split('@'); return `${u[0]}${'*'.repeat(Math.max(2, u.length - 2))}${u.length > 1 ? u[u.length - 1] : ''}@${d}`; };
