'use client';
/* eslint-disable @next/next/no-img-element */
import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Camera, Crosshair, Radio, Check, ShieldCheck } from 'lucide-react';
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
  const [geo, setGeo] = useState(false);
  return (
    <>
      <Card className="mb-5" title={<span className="flex items-center gap-2"><Camera className="h-4 w-4 text-brand-600" />Selfie & GPS punches today</span>} sub={`${rows.length} from the employee app · geofence ${e.geo.radius} m around ${e.geo.name}`} right={editable && <Button size="sm" kind="secondary" icon={Crosshair} onClick={() => setGeo(true)}>Office geofence</Button>}>
        {rows.length === 0 ? <div className="rounded-2xl bg-soft p-4 text-[13px] text-muted">No app punches yet today. Employees must punch in with a selfie inside the office geofence before they can use the app.</div> : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{rows.map(({ id, p, d }) => (
            <motion.div key={id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3 rounded-2xl border border-line p-3">
              <button onClick={() => d!.in && setView({ name: p!.name, ...d!.in })} className="shrink-0">{d!.in ? <img src={d!.in.photo} alt={`${p!.name} selfie`} className="h-16 w-16 rounded-xl object-cover ring-2 ring-brand-500" /> : <Avatar name={p!.name} size={64} />}</button>
              <div className="min-w-0 flex-1"><div className="truncate text-[13px] font-bold">{p!.name}</div>
                <div className="mt-0.5 text-xs text-body">In {d!.in?.t || '-'}{d!.out ? ` · Out ${d!.out.t}` : ''}</div>
                <div className="mt-1 flex items-center gap-1 truncate text-[11px] text-muted"><MapPin className="h-3 w-3 shrink-0" />{d!.in?.place}</div>
                <div className="mt-1.5"><Badge tone={(d!.in?.dist ?? 9e9) <= e.geo.radius ? 'ok' : 'warn'}>{(d!.in?.dist ?? 9e9) <= e.geo.radius ? 'Inside geofence' : 'Testing mode'}</Badge></div></div>
            </motion.div>))}</div>
        )}
      </Card>
      <Modal open={!!view} onClose={() => setView(null)} width={420} title={view?.name || ''} sub={view ? `Punch in ${view.t}` : ''}>
        {view && <div className="space-y-3 p-6"><img src={view.photo} alt="Selfie" className="w-full rounded-2xl" /><div className="flex items-center gap-2 text-[13px]"><MapPin className="h-4 w-4 text-brand-600" />{view.place}</div><div className="text-xs text-muted">{view.lat}, {view.lng} · accuracy ±{view.acc} m</div>
          <a href={`https://maps.google.com/?q=${view.lat},${view.lng}`} target="_blank" rel="noreferrer" className="inline-flex text-[13px] font-semibold text-brand-700">Open in Google Maps →</a></div>}
      </Modal>
      <GeoModal open={geo} onClose={() => setGeo(false)} />
    </>
  );
}

function GeoModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const e = useEngage();
  const [f, setF] = useState({ name: e.geo.name, lat: String(e.geo.lat), lng: String(e.geo.lng), radius: String(e.geo.radius), anywhere: e.geo.anywhere });
  const [err, setErr] = useState<Record<string, string>>({}); const [busy, setBusy] = useState(false);
  const here = async () => { setBusy(true); try { const p = await getPosition(); setF({ ...f, lat: p.coords.latitude.toFixed(6), lng: p.coords.longitude.toFixed(6) }); toast.success('Office set to your current location', { description: `Accuracy ±${Math.round(p.coords.accuracy)} m` }); } catch { toast.error('Could not read your location. Allow location in the browser.'); } finally { setBusy(false); } };
  const save = () => {
    const x: Record<string, string> = {}; const lat = Number(f.lat), lng = Number(f.lng), r = Number(f.radius);
    if (f.name.trim().length < 3) x.name = 'Office name is required';
    if (isNaN(lat) || lat < -90 || lat > 90 || f.lat === '') x.lat = 'Latitude must be between -90 and 90';
    if (isNaN(lng) || lng < -180 || lng > 180 || f.lng === '') x.lng = 'Longitude must be between -180 and 180';
    if (!r || r < 50 || r > 2000) x.radius = 'Radius must be 50 - 2,000 m';
    setErr(x); if (Object.keys(x).length) return;
    e.set({ geo: { name: f.name.trim(), lat, lng, radius: r, anywhere: f.anywhere } }); audit('Updated office geofence', `${f.name.trim()} · ${r} m${f.anywhere ? ' · testing mode on' : ''}`);
    toast.success('Geofence saved', { description: 'Applies to the next punch in the app' }); onClose();
  };
  return (
    <Modal open={open} onClose={onClose} width={500} title="Office geofence" sub="Employees can punch in only inside this area">
      <div className="space-y-4 p-6">
        <Field label="Office name" req error={err.name}><Input value={f.name} onChange={(ev) => setF({ ...f, name: ev.target.value.slice(0, 50) })} /></Field>
        <div className="grid gap-4 sm:grid-cols-2"><Field label="Latitude" req error={err.lat}><Input value={f.lat} onChange={(ev) => setF({ ...f, lat: ev.target.value })} /></Field><Field label="Longitude" req error={err.lng}><Input value={f.lng} onChange={(ev) => setF({ ...f, lng: ev.target.value })} /></Field></div>
        <Button kind="secondary" icon={Crosshair} loading={busy} onClick={here}>Use my current location</Button>
        <Field label="Radius (metres)" req error={err.radius}><div className="flex items-center gap-3"><input type="range" min={50} max={1000} step={10} value={Number(f.radius) || 50} onChange={(ev) => setF({ ...f, radius: ev.target.value })} className="flex-1 accent-emerald-600" /><Input value={f.radius} onChange={(ev) => setF({ ...f, radius: ev.target.value.replace(/\D/g, '').slice(0, 4) })} className="w-24" /></div></Field>
        <div className={cn('flex items-center justify-between rounded-2xl border p-3', f.anywhere ? 'border-gold/40 bg-gold-soft' : 'border-line')}><div><div className="flex items-center gap-1.5 text-[13px] font-semibold"><Radio className="h-4 w-4" />Testing mode - allow from anywhere</div><div className="text-xs text-muted">Turn on only for demos. Selfie is still required.</div></div><Toggle on={f.anywhere} onChange={(v) => setF({ ...f, anywhere: v })} /></div>
        <div className="flex items-start gap-2 rounded-xl bg-soft p-3 text-xs text-body"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />Current: {e.geo.name} · {e.geo.lat}, {e.geo.lng} · {fmtDist(e.geo.radius)}</div>
        <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={onClose}>Cancel</Button><Button icon={Check} onClick={save}>Save geofence</Button></div>
      </div>
    </Modal>
  );
}

/** Live HR notifications from the app (punches and requests). */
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
