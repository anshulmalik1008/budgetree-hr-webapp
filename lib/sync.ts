'use client';
/**
 * Real-time sync between the HR portal, the management portal and the employee app.
 * 1. Same device: every open tab or window updates instantly (BroadcastChannel, no server needed).
 * 2. All devices: changes go to /api/sync and are picked up by every other device within seconds.
 *    The APK talks to the live website for this (NEXT_PUBLIC_SYNC_URL).
 */
import { useApp } from './store';
import { useEngage } from './engage';

type Store = { getState: () => any; setState: (s: any) => void; subscribe: (fn: (s: any, p: any) => void) => () => void };
const STORES: Record<'app' | 'engage', Store> = { app: useApp as unknown as Store, engage: useEngage as unknown as Store };
// Device-only settings that should not travel to other devices.
const LOCAL_ONLY = new Set(['cart', 'feedArchive']);
const BASE = (process.env.NEXT_PUBLIC_SYNC_URL || '').replace(/\/$/, '');
const ENDPOINT = `${BASE}/api/sync`;
const ID = Math.random().toString(36).slice(2);

export type SyncState = 'off' | 'local' | 'live' | 'error';
let status: SyncState = 'off'; const listeners = new Set<(s: SyncState) => void>();
const setStatus = (s: SyncState) => { if (s !== status) { status = s; listeners.forEach((f) => f(s)); } };
export const syncStatus = () => status;
export const onSyncStatus = (f: (s: SyncState) => void) => { listeners.add(f); return () => listeners.delete(f); };

let applying = false; let started = false;
const dataKeys = (st: any) => Object.keys(st).filter((k) => typeof st[k] !== 'function' && !LOCAL_ONLY.has(k));

function apply(changes: Record<string, unknown>) {
  const by: Record<string, Record<string, unknown>> = {};
  Object.entries(changes).forEach(([full, v]) => { const [s, k] = full.split('.'); if (STORES[s as 'app'] && !LOCAL_ONLY.has(k)) (by[s] ||= {})[k] = v; });
  applying = true;
  try { Object.entries(by).forEach(([s, patch]) => STORES[s as 'app'].setState(patch)); } finally { applying = false; }
}

export function startSync() {
  if (started || typeof window === 'undefined') return; started = true;
  setStatus('local');
  const bc = 'BroadcastChannel' in window ? new BroadcastChannel('engage-sync') : null;
  bc && (bc.onmessage = (ev) => { if (ev.data?.from !== ID && ev.data?.changes) apply(ev.data.changes); });

  // ---- cloud ----
  let clock = Number(localStorage.getItem('bt-sync-clock') || 0); let cloud = false; let pending: Record<string, unknown> = {}; let timer: any; let lastActive = Date.now();
  const flush = async () => {
    const changes = pending; pending = {}; if (!cloud || !Object.keys(changes).length) return;
    try { const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ changes }) }); const j = await r.json(); if (j.clock) { clock = Math.max(clock, j.clock); localStorage.setItem('bt-sync-clock', String(clock)); } setStatus(r.ok ? 'live' : 'error'); }
    catch { Object.assign(pending, changes); setStatus('error'); }
  };
  const queue = (changes: Record<string, unknown>) => { Object.assign(pending, changes); clearTimeout(timer); timer = setTimeout(flush, 350); };

  (Object.keys(STORES) as ('app' | 'engage')[]).forEach((name) => {
    STORES[name].subscribe((st, prev) => {
      if (applying) return;
      const changes: Record<string, unknown> = {};
      dataKeys(st).forEach((k) => { if (st[k] !== prev[k]) changes[`${name}.${k}`] = st[k]; });
      if (!Object.keys(changes).length) return;
      lastActive = Date.now();
      bc?.postMessage({ from: ID, changes });
      queue(changes);
    });
  });

  const pull = async () => {
    try {
      const r = await fetch(`${ENDPOINT}?since=${clock}`, { cache: 'no-store' });
      if (r.status === 503) { cloud = false; setStatus('local'); return false; }
      const j = await r.json(); if (!r.ok || j.error) { setStatus('error'); return true; }
      const seenReset = Number(localStorage.getItem('bt-sync-reset') || 0);
      if (j.resetAt && j.resetAt > seenReset) {
        localStorage.setItem('bt-sync-reset', String(j.resetAt));
        if (seenReset) { ['budgetree-hr-v1', 'budgetree-engage-v1'].forEach((k) => localStorage.removeItem(k)); localStorage.setItem('bt-sync-clock', '0'); location.reload(); return false; }
      }
      cloud = true; setStatus('live');
      if (j.changes && Object.keys(j.changes).length) apply(j.changes);
      if (j.clock) { clock = j.clock; localStorage.setItem('bt-sync-clock', String(clock)); }
      return true;
    } catch { setStatus(cloud ? 'error' : 'local'); return cloud; }
  };

  (async () => {
    const ok = await pull(); if (!ok) return;
    // First device to connect seeds the cloud with its data.
    if (clock === 0) { const all: Record<string, unknown> = {}; (Object.keys(STORES) as ('app' | 'engage')[]).forEach((n) => { const st = STORES[n].getState(); dataKeys(st).forEach((k) => (all[`${n}.${k}`] = st[k])); }); queue(all); }
    const loop = async () => {
      if (document.visibilityState === 'visible') await pull();
      const idle = Date.now() - lastActive > 60_000;
      setTimeout(loop, document.visibilityState !== 'visible' ? 15_000 : idle ? 6_000 : 2_500);
    };
    setTimeout(loop, 2_500);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { lastActive = Date.now(); pull(); } });
    window.addEventListener('focus', () => { lastActive = Date.now(); });
  })();
}

/** Clears the shared demo data everywhere (when cloud sync is on). */
export async function resetCloud() { try { await fetch(ENDPOINT, { method: 'DELETE' }); } catch {} }
