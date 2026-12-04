'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Mode = 'light' | 'dark' | 'system';
type S = { admin: Mode; app: Mode | null; setAdmin: (m: Mode) => void; setApp: (m: Mode) => void };
/** Admin portals and the employee app both default to light; users can switch in settings. */
export const useTheme = create<S>()(persist((set) => ({
  admin: 'light', app: null,
  setAdmin: (m) => set({ admin: m }),
  setApp: (m) => set({ app: m }),
}), { name: 'budgetree-theme-v2' }));

export const resolve = (m: Mode | null) => (m === 'system' || !m ? (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : m);
export function apply(dark: boolean) {
  if (typeof document === 'undefined') return;
  const r = document.documentElement;
  if (r.classList.contains('dark') === dark) return;
  r.classList.add('theme-anim'); r.classList.toggle('dark', dark);
  setTimeout(() => r.classList.remove('theme-anim'), 400);
}
/** Inline script for <head>: sets the right class before first paint (no flash). */
export const NO_FLASH = "try{var s=JSON.parse(localStorage.getItem('budgetree-theme-v2')||'{}').state||{};var a=location.pathname.indexOf('/app')===0;var m=a?(s.app||'light'):(s.admin||'light');var d=m==='dark'||(m==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d)}catch(e){}";
