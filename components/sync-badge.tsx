'use client';
import { useEffect, useState } from 'react';
import { cn } from './ui';
import { syncStatus, onSyncStatus, SyncState } from '@/lib/sync';

const L: Record<SyncState, [string, string, string]> = {
  live: ['Live', 'bg-brand-500', 'Synced with HR, management and the app on all devices'],
  local: ['This device', 'bg-amber-400', 'Synced across tabs on this device. Turn on cloud sync to share across devices.'],
  error: ['Reconnecting', 'bg-red-500', 'Could not reach the sync server - retrying'],
  off: ['Offline', 'bg-slate-400', 'Sync is starting'],
};
export function SyncBadge({ className }: { className?: string }) {
  const [s, setS] = useState<SyncState>('off');
  useEffect(() => { setS(syncStatus()); return onSyncStatus(setS) as () => void; }, []);
  const [t, c, tip] = L[s];
  return <span title={tip} className={cn('inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-[11px] font-semibold text-body', className)}><span className={cn('h-2 w-2 rounded-full', c, s === 'live' && 'animate-pulse')} />{t}</span>;
}
