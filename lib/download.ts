'use client';
import { toast } from 'sonner';

const bridge = () => (typeof window !== 'undefined' ? (window as any).AndroidBridge : null);

export function downloadCSV(name: string, rows: (string | number)[][]) {
  const csv = rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
  if (bridge()) { bridge().save(name.endsWith('.csv') ? name : name + '.csv', csv); return; }
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name.endsWith('.csv') ? name : name + '.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  toast.success(`${a.download} downloaded`);
}

export function downloadText(name: string, text: string, type = 'text/plain') {
  if (bridge()) { bridge().save(name, text); return; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  toast.success(`${name} downloaded`);
}
