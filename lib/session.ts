'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Portal = 'hr' | 'mgmt';
export const ADMIN_ACCOUNTS: Record<string, { portal: Portal; name: string; title: string }> = {
  'hr@budgetree.in': { portal: 'hr', name: 'Anshul Malik', title: 'HR Admin' },
  'jainat@budgetree.in': { portal: 'mgmt', name: 'Jainat', title: 'Management' },
};
export const PUBLIC_DOMAINS = ['gmail.com', 'yahoo.com', 'yahoo.in', 'hotmail.com', 'outlook.com', 'rediffmail.com', 'icloud.com', 'live.com', 'proton.me', 'protonmail.com'];

type S = {
  portal: Portal | null; email: string; emp: string | null; empEmail: string;
  login: (email: string) => void; logout: () => void; empLogin: (id: string, email: string) => void; empLogout: () => void;
};
export const useSession = create<S>()(persist((set) => ({
  portal: null, email: '', emp: null, empEmail: '',
  login: (email) => set({ portal: ADMIN_ACCOUNTS[email]?.portal || null, email }),
  logout: () => set({ portal: null, email: '' }),
  empLogin: (id, email) => set({ emp: id, empEmail: email }),
  empLogout: () => set({ emp: null, empEmail: '' }),
}), { name: 'budgetree-session-v1' }));

export const workEmailError = (v: string) => {
  const e = v.trim().toLowerCase();
  if (!e) return 'Work email is required';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) return 'Enter a valid email address';
  if (PUBLIC_DOMAINS.includes(e.split('@')[1])) return 'Use your work email, personal email is not allowed';
  if (!e.endsWith('@budgetree.in')) return 'This domain is not registered with Budgetree HR';
  return null;
};
export const makeOtp = () => String(Math.floor(100000 + Math.random() * 900000));
