'use client';
import Link from 'next/link';
/* eslint-disable @next/next/no-img-element */
import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Camera, MapPinned } from 'lucide-react';
import { toast } from 'sonner';
import { Card, Badge, Button, Field, Input, Toggle, Modal, Avatar, cn } from '@/components/ui';
import { useEngage } from '@/lib/engage';
import { useApp } from '@/lib/store';
import { todayKey, fmtDist, getPosition } from '@/lib/geo';
import { audit } from '@/lib/audit';

/** Today's punches made from the employee app, with selfie and GPS proof. */
export function AppPunches({ editable = true }: { editable?: boolean }) {
  const e = useEngage(); const people = useApp((s) => s.people);
  const day = todayKey();
  const rows = Object.entries(e.punches).map(([id, d]) => ({ id, p: people.find((x) => x.id === id), d: d[day] })).filter((r) => r.d && r.p);
  const [view, setView] = useState<{ name: string; photo: string; place: string; t: string; lat: number; lng: number; acc: number } | null>(null);
  return (
    <>
      <Card className="mb-5" title={<span className="flex items-center gap-2"><Camera className="h-4 w-4 text-brand-600" />Selfie & GPS punches today</span>} sub={`${rows.length} from the employee app · ${e.geoSites.filter((g) => g.active).length} active office geofences`} right={<Link href="/hr/geofence"><Button size="sm" kind="secondary" icon={MapPinned}>Manage geofences</Button></Link>}>
        {rows.length === 0 ? <div className="rounded-2xl bg-soft p-4 text-[13px] text-muted">No app punches yet today. Employees must punch in with a selfie inside the office geofence before they can use the app.</div> : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{rows.map(({ id, p, d }) => (
            <motion.div key={id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3 rounded-2xl border border-line p-3">
              <button onClick={() => d!.in && setView({ name: p!.name, ...d!.in })} className="shrink-0">{d!.in ? <img src={d!.in.photo} alt={`${p!.name} selfie`} className="h-16 w-16 rounded-xl object-cover ring-2 ring-brand-500" /> : <Avatar name={p!.name} size={64} />}</button>
              <div className="min-w-0 flex-1"><div className="truncate text-[13px] font-bold">{p!.name}</div>
                <div className="mt-0.5 text-xs text-body">In {d!.in?.t || '-'}{d!.out ? ` · Out ${d!.out.t}` : ''}</div>
                <div className="mt-1 flex items-center gap-1 truncate text-[11px] text-muted"><MapPin className="h-3 w-3 shrink-0" />{d!.in?.place}</div>
                <div className="mt-1.5"><Badge tone={!/ from /.test(d!.in?.place || ' from ') ? 'ok' : 'warn'}>{!/ from /.test(d!.in?.place || ' from ') ? 'Inside geofence' : 'Testing mode'}</Badge></div></div>
            </motion.div>))}</div>
        )}
      </Card>
      <Modal open={!!view} onClose={() => setView(null)} width={420} title={view?.name || ''} sub={view ? `Punch in ${view.t}` : ''}>
        {view && <div className="space-y-3 p-6"><img src={view.photo} alt="Selfie" className="w-full rounded-2xl" /><div className="flex items-center gap-2 text-[13px]"><MapPin className="h-4 w-4 text-brand-600" />{view.place}</div><div className="text-xs text-muted">{view.lat}, {view.lng} · accuracy ±{view.acc} m</div>
          <a href={`https://maps.google.com/?q=${view.lat},${view.lng}`} target="_blank" rel="noreferrer" className="inline-flex text-[13px] font-semibold text-brand-700">Open in Google Maps →</a></div>}
      </Modal>
    </>
  );
}

export function LiveNotes() {
  const e = useEngage();
  if (!e.hrNotes.length) return null;
  return (
    <Card className="mb-5" title="Live from the employee app" right={<Button size="sm" kind="secondary" onClick={() => e.set({ hrNotes: e.hrNotes.map((n) => ({ ...n, read: true })) })}>Mark all read</Button>}>
      <div className="divide-y divide-line2">{e.hrNotes.slice(0, 20).map((n) => (
        <div key={n.id} className="flex items-center gap-3 py-2.5">{n.photo ? <img src={n.photo} alt="" className="h-9 w-9 rounded-full object-cover" /> : <Avatar name={n.who} size={36} />}<div className="min-w-0 flex-1"><div className={cn('text-[13px]', n.read ? 'text-body' : 'font-bold text-ink')}>{n.text}</div><div className="truncate text-xs text-muted">{n.sub}</div></div><span className="text-xs text-muted">{n.at}</span>{!n.read && <span className="h-2 w-2 rounded-full bg-brand-500" />}</div>))}</div>
    </Card>
  );
}
