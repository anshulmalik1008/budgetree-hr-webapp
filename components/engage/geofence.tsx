'use client';
import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Plus, Pencil, Trash2, Crosshair, Search, Lock, ShieldCheck, Users, Building2, UserRound, AlertTriangle, FlaskConical, Navigation, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Card, Badge, Button, Field, Input, Toggle, Modal, Avatar, Stat, cn } from '@/components/ui';
import { useEngage } from '@/lib/engage';
import { useApp } from '@/lib/store';
import { GeoSite, sitesFor, fmtDist, getPosition, todayKey } from '@/lib/geo';
import { HR_DEPT } from '@/lib/hrteam';
import { audit } from '@/lib/audit';

/** OpenStreetMap preview with the geofence drawn on top (circle is approximate). */
export function MapPreview({ lat, lng, radius, className }: { lat: number; lng: number; radius: number; className?: string }) {
  const dLat = (radius * 1.6) / 111320; const dLng = (dLat * 2) / Math.max(Math.cos((lat * Math.PI) / 180), 0.2);
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - dLng},${lat - dLat},${lng + dLng},${lat + dLat}&layer=mapnik`;
  return (
    <div className={cn('relative aspect-[2/1] w-full overflow-hidden rounded-2xl border border-line bg-soft', className)}>
      <iframe title="Office location map" src={src} className="pointer-events-none absolute inset-0 h-full w-full border-0" loading="lazy" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 aspect-square h-[62%] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-brand-600 bg-brand-500/15" />
      <MapPin className="pointer-events-none absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-full fill-brand-700 text-white" />
      <span className="absolute bottom-2 left-2 rounded-lg bg-white/95 px-2 py-1 text-[11px] font-semibold text-ink shadow-sm">{fmtDist(radius)} radius</span>
    </div>
  );
}

type Form = { id?: string; name: string; address: string; lat: string; lng: string; radius: number; active: boolean; assign: GeoSite['assign']; depts: string[]; people: string[] };
const blank = (): Form => ({ name: '', address: '', lat: '', lng: '', radius: 200, active: true, assign: 'all', depts: [], people: [] });

function SiteModal({ open, onClose, initial, forHR }: { open: boolean; onClose: () => void; initial: Form; forHR: boolean }) {
  const e = useEngage(); const people = useApp((s) => s.people.filter((p) => p.status !== 'Inactive'));
  const [f, setF] = useState<Form>(initial); const [err, setErr] = useState<Record<string, string>>({});
  const [q, setQ] = useState(''); const [hits, setHits] = useState<{ n: string; lat: number; lng: number }[]>([]); const [busy, setBusy] = useState(''); const [pq, setPq] = useState('');
  const pool = forHR ? people.filter((p) => p.dept === HR_DEPT) : people;
  const depts = Array.from(new Set(pool.map((p) => p.dept)));
  const lat = parseFloat(f.lat), lng = parseFloat(f.lng); const valid = !isNaN(lat) && !isNaN(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
  const find = async () => {
    if (q.trim().length < 3) return setErr({ q: 'Type at least 3 letters of the address' });
    setBusy('search'); setErr({});
    try { const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=in&q=${encodeURIComponent(q.trim())}`); const j = await r.json(); setHits(j.map((x: any) => ({ n: x.display_name, lat: +x.lat, lng: +x.lon }))); if (!j.length) setErr({ q: 'No place found. Try a nearby landmark or use your current location.' }); }
    catch { setErr({ q: 'Search is unavailable right now. Use your current location or enter coordinates.' }); }
    setBusy('');
  };
  const here = async () => {
    setBusy('gps'); setErr({});
    try { const p = await getPosition(); setF((x) => ({ ...x, lat: p.coords.latitude.toFixed(6), lng: p.coords.longitude.toFixed(6) })); toast.success(`Location captured (±${Math.round(p.coords.accuracy)} m)`); }
    catch (ex: any) { setErr({ lat: ex?.code === 1 ? 'Location permission is blocked in this browser' : 'Could not read your location. Try again near a window.' }); }
    setBusy('');
  };
  const save = () => {
    const er: Record<string, string> = {};
    if (f.name.trim().length < 3) er.name = 'Give the site a name (3+ characters)';
    else if (e.geoSites.some((s) => s.name.toLowerCase() === f.name.trim().toLowerCase() && s.id !== f.id)) er.name = 'A site with this name already exists';
    if (!valid) er.lat = 'Set a valid location: search, use current location or enter latitude and longitude';
    if (f.radius < 50 || f.radius > 5000) er.radius = 'Radius must be between 50 m and 5 km';
    if (f.assign === 'depts' && !f.depts.length) er.assign = 'Pick at least one department';
    if (f.assign === 'people' && !f.people.length) er.assign = 'Pick at least one employee';
    setErr(er); if (Object.keys(er).length) return;
    const site: GeoSite = { id: f.id || `GS-${Date.now().toString(36)}`, name: f.name.trim(), address: f.address.trim(), lat: +lat.toFixed(6), lng: +lng.toFixed(6), radius: f.radius, active: f.active, forHR, assign: f.assign, depts: f.assign === 'depts' ? f.depts : [], people: f.assign === 'people' ? f.people : [] };
    e.set({ geoSites: f.id ? e.geoSites.map((s) => (s.id === f.id ? site : s)) : [...e.geoSites, site] });
    audit(f.id ? 'Edited geofence' : 'Added geofence', `${site.name} · ${fmtDist(site.radius)}${forHR ? ' · HR team' : ''}`);
    toast.success(f.id ? 'Geofence updated' : 'Geofence added', { description: 'Employees see the change on their next punch' }); onClose();
  };
  const chip = (on: boolean) => cn('rounded-xl border px-3 py-1.5 text-xs font-semibold transition', on ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-line text-body hover:border-brand-300');
  return (
    <Modal open={open} onClose={onClose} width={640} title={f.id ? 'Edit geofence' : forHR ? 'New HR team geofence' : 'New office geofence'} sub="Attendance from the app is allowed only inside this circle">
      <div className="max-h-[75vh] space-y-4 overflow-y-auto p-5 sm:p-6">
        <Field label="Site name" error={err.name}><Input value={f.name} onChange={(ev) => setF({ ...f, name: ev.target.value.slice(0, 60) })} placeholder="e.g. Noida HQ, Sector 62" /></Field>
        <Field label="Find the address" error={err.q} hint="Search, or stand in the office and use your current location">
          <div className="flex gap-2"><Input value={q} onChange={(ev) => setQ(ev.target.value)} onKeyDown={(ev) => ev.key === 'Enter' && (ev.preventDefault(), find())} placeholder="Building, street, area or landmark" /><Button kind="secondary" icon={busy === 'search' ? Loader2 : Search} onClick={find} disabled={!!busy}>Search</Button></div>
          {!!hits.length && <div className="mt-2 max-h-40 space-y-1 overflow-y-auto rounded-xl border border-line p-1">{hits.map((h) => <button key={h.n} onClick={() => { setF({ ...f, lat: h.lat.toFixed(6), lng: h.lng.toFixed(6), address: h.n, name: f.name || h.n.split(',')[0] }); setHits([]); }} className="flex w-full items-start gap-2 rounded-lg p-2 text-left text-xs hover:bg-soft"><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" />{h.n}</button>)}</div>}
        </Field>
        <Button kind="secondary" className="w-full" icon={busy === 'gps' ? Loader2 : Crosshair} onClick={here} disabled={!!busy}>Use my current location</Button>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Latitude" error={err.lat}><Input inputMode="decimal" value={f.lat} onChange={(ev) => setF({ ...f, lat: ev.target.value.replace(/[^\d.-]/g, '') })} placeholder="28.627300" /></Field>
          <Field label="Longitude"><Input inputMode="decimal" value={f.lng} onChange={(ev) => setF({ ...f, lng: ev.target.value.replace(/[^\d.-]/g, '') })} placeholder="77.372500" /></Field>
        </div>
        <Field label="Address shown to employees"><Input value={f.address} onChange={(ev) => setF({ ...f, address: ev.target.value.slice(0, 160) })} placeholder="Optional" /></Field>
        <Field label={`Allowed radius: ${fmtDist(f.radius)}`} error={err.radius} hint="Smaller is stricter. 150-300 m suits most offices.">
          <input type="range" min={50} max={2000} step={10} value={f.radius} onChange={(ev) => setF({ ...f, radius: +ev.target.value })} className="w-full accent-[#0f5a44]" aria-label="Radius in metres" />
          <div className="mt-2 flex flex-wrap gap-1.5">{[100, 200, 300, 500, 1000].map((r) => <button key={r} onClick={() => setF({ ...f, radius: r })} className={chip(f.radius === r)}>{fmtDist(r)}</button>)}</div>
        </Field>
        {valid && <MapPreview lat={lat} lng={lng} radius={f.radius} />}
        <Field label="Who punches here" error={err.assign}>
          <div className="flex flex-wrap gap-1.5">{([['all', forHR ? 'Whole HR team' : 'Everyone', Users], ['depts', 'Departments', Building2], ['people', 'Specific people', UserRound]] as const).filter(([k]) => !(forHR && k === 'depts')).map(([k, l, I]) => <button key={k} onClick={() => setF({ ...f, assign: k })} className={cn(chip(f.assign === k), 'flex items-center gap-1.5')}><I className="h-3.5 w-3.5" />{l}</button>)}</div>
          {f.assign === 'depts' && <div className="mt-3 flex flex-wrap gap-1.5">{depts.map((d) => <button key={d} onClick={() => setF({ ...f, depts: f.depts.includes(d) ? f.depts.filter((x) => x !== d) : [...f.depts, d] })} className={chip(f.depts.includes(d))}>{d}</button>)}</div>}
          {f.assign === 'people' && <div className="mt-3 rounded-xl border border-line">
            <div className="border-b border-line p-2"><Input value={pq} onChange={(ev) => setPq(ev.target.value)} placeholder="Search employees" /></div>
            <div className="max-h-48 overflow-y-auto p-1">{pool.filter((p) => p.name.toLowerCase().includes(pq.toLowerCase())).map((p) => { const on = f.people.includes(p.id); return <label key={p.id} className="flex cursor-pointer items-center gap-2.5 rounded-lg p-2 hover:bg-soft"><input type="checkbox" checked={on} onChange={() => setF({ ...f, people: on ? f.people.filter((x) => x !== p.id) : [...f.people, p.id] })} className="h-4 w-4 accent-[#0f5a44]" /><Avatar name={p.name} size={26} /><span className="flex-1 text-[13px] font-medium">{p.name}</span><span className="text-[11px] text-muted">{p.dept}</span></label>; })}</div>
            <div className="border-t border-line px-3 py-2 text-[11px] text-muted">{f.people.length} selected</div>
          </div>}
        </Field>
        <div className="flex items-center justify-between rounded-xl bg-soft p-3"><div><div className="text-[13px] font-semibold text-ink">Active</div><div className="text-xs text-muted">Turn off to pause this site without deleting it</div></div><Toggle on={f.active} onChange={(v) => setF({ ...f, active: v })} /></div>
      </div>
      <div className="flex justify-end gap-2 border-t border-line p-4"><Button kind="secondary" onClick={onClose}>Cancel</Button><Button onClick={save}>{f.id ? 'Save changes' : 'Add geofence'}</Button></div>
    </Modal>
  );
}

function SiteCard({ s, canEdit, onEdit, i }: { s: GeoSite; canEdit: boolean; onEdit: () => void; i: number }) {
  const e = useEngage(); const people = useApp((x) => x.people);
  const covered = people.filter((p) => p.status !== 'Inactive' && sitesFor(p, e.geoSites).some((g) => g.id === s.id));
  const day = todayKey();
  const today = covered.filter((p) => e.punches[p.id]?.[day]?.in?.place === s.name).length;
  const [del, setDel] = useState(false);
  return (
    <motion.div layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className={cn('min-w-0 overflow-hidden rounded-3xl border bg-white shadow-card', s.active ? 'border-line/80' : 'border-dashed border-line opacity-80')}>
      <MapPreview lat={s.lat} lng={s.lng} radius={s.radius} className="rounded-none border-0 border-b" />
      <div className="p-4">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1"><div className="truncate text-[15px] font-semibold text-ink">{s.name}</div><div className="truncate text-xs text-muted">{s.address || `${s.lat}, ${s.lng}`}</div></div>
          {canEdit ? <Toggle on={s.active} onChange={(v) => { e.set({ geoSites: e.geoSites.map((g) => (g.id === s.id ? { ...g, active: v } : g)) }); audit(v ? 'Activated geofence' : 'Paused geofence', s.name); toast(v ? `${s.name} is active` : `${s.name} paused`); }} /> : <Badge tone={s.active ? 'ok' : 'neu'}>{s.active ? 'Active' : 'Paused'}</Badge>}
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
          <Badge tone="info">{fmtDist(s.radius)}</Badge>
          <Badge tone="neu">{s.assign === 'all' ? (s.forHR ? 'Whole HR team' : 'Everyone') : s.assign === 'depts' ? s.depts.join(', ') : `${s.people.length} people`}</Badge>
          <Badge tone="ok">{covered.length} covered · {today} in today</Badge>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <a href={`https://maps.google.com/?q=${s.lat},${s.lng}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs font-semibold text-brand-700"><Navigation className="h-3.5 w-3.5" />Open in Maps</a>
          {canEdit && <div className="ml-auto flex gap-1.5">
            <Button size="sm" kind="secondary" icon={Pencil} onClick={onEdit}>Edit</Button>
            {del ? <Button size="sm" kind="danger" onClick={() => { e.set({ geoSites: e.geoSites.filter((g) => g.id !== s.id) }); audit('Deleted geofence', s.name); toast('Geofence deleted'); }}>Confirm delete</Button>
              : <button aria-label={`Delete ${s.name}`} onClick={() => { setDel(true); setTimeout(() => setDel(false), 4000); }} className="rounded-xl border border-line p-2 text-muted hover:border-red-200 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>}
          </div>}
        </div>
      </div>
    </motion.div>
  );
}

/** Geofence manager. scope 'hr' manages employee sites within the rights management gives HR; scope 'mgmt' manages everything, including the HR team's own sites and HR's rights. */
export function GeofenceManager({ scope }: { scope: 'hr' | 'mgmt' }) {
  const e = useEngage(); const people = useApp((s) => s.people.filter((p) => p.status !== 'Inactive'));
  const R = e.geoRights; const mg = scope === 'mgmt';
  const canEdit = mg || R.hrCanEdit; const canAdd = mg || R.hrCanAdd; const canTest = mg || R.hrCanTesting;
  const [modal, setModal] = useState<{ f: Form; hr: boolean } | null>(null);
  const emp = e.geoSites.filter((s) => !s.forHR); const hr = e.geoSites.filter((s) => s.forHR);
  const uncovered = useMemo(() => people.filter((p) => sitesFor(p, e.geoSites).length === 0), [people, e.geoSites]);
  const day = todayKey(); const punched = people.filter((p) => e.punches[p.id]?.[day]?.in).length;
  const edit = (s: GeoSite) => setModal({ hr: s.forHR, f: { id: s.id, name: s.name, address: s.address, lat: String(s.lat), lng: String(s.lng), radius: s.radius, active: s.active, assign: s.assign, depts: s.depts, people: s.people } });
  const setRight = (k: keyof typeof R, v: boolean) => { e.set({ geoRights: { ...R, [k]: v } }); audit('Changed HR geofence rights', `${k} = ${v ? 'on' : 'off'}`); toast.success('HR rights updated', { description: 'HR sees this immediately' }); };
  const section = (title: string, sub: string, list: GeoSite[], forHR: boolean, editable: boolean, addable: boolean) => (
    <section>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2"><div><h2 className="text-[16px] font-semibold text-ink">{title}</h2><p className="text-xs text-muted">{sub}</p></div>{addable && <Button icon={Plus} onClick={() => setModal({ hr: forHR, f: blank() })}>Add geofence</Button>}</div>
      {list.length ? <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3"><AnimatePresence>{list.map((s, i) => <SiteCard key={s.id} s={s} i={i} canEdit={editable} onEdit={() => edit(s)} />)}</AnimatePresence></div>
        : <div className="rounded-3xl border border-dashed border-line p-8 text-center text-sm text-muted">No geofence yet.{addable ? ' Add one so attendance is limited to the office.' : ''}</div>}
    </section>
  );
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat i={0} label="Active sites" value={e.geoSites.filter((s) => s.active).length} icon={MapPin} sub={`${e.geoSites.length} in total`} />
        <Stat i={1} label="Employees covered" value={`${people.length - uncovered.length}/${people.length}`} icon={Users} tone={uncovered.length ? 'warn' : 'ok'} sub={uncovered.length ? `${uncovered.length} without a site` : 'Everyone has a site'} />
        <Stat i={2} label="Punched in today" value={punched} icon={ShieldCheck} tone="info" sub="Selfie + GPS" />
        <Stat i={3} label="Testing mode" value={e.geo.anywhere ? 'On' : 'Off'} icon={FlaskConical} tone={e.geo.anywhere ? 'warn' : 'ok'} sub={e.geo.anywhere ? 'Punch allowed anywhere' : 'Geofence enforced'} />
      </div>

      {!mg && (!R.hrCanEdit || !R.hrCanAdd || !R.hrCanTesting) && <div className="flex items-start gap-3 rounded-2xl bg-soft p-4 text-[13px] text-body"><Lock className="mt-0.5 h-4 w-4 shrink-0 text-muted" />Management has limited what you can change here: {[!R.hrCanEdit && 'editing sites', !R.hrCanAdd && 'adding sites', !R.hrCanTesting && 'testing mode'].filter(Boolean).join(', ')}. Ask the CEO to change this under Management, Geofence.</div>}

      <Card className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <span className={cn('flex h-10 w-10 items-center justify-center rounded-xl', e.geo.anywhere ? 'bg-gold-soft text-gold' : 'bg-brand-50 text-brand-700')}><FlaskConical className="h-5 w-5" /></span>
          <div className="min-w-0 flex-1"><div className="text-[14px] font-semibold text-ink">Testing mode - allow punch from anywhere</div><div className="text-xs text-muted">Use it only while testing the app outside the office. Turn it off before go-live.</div></div>
          {canTest ? <Toggle on={e.geo.anywhere} onChange={(v) => { e.set({ geo: { ...e.geo, anywhere: v } }); audit(v ? 'Turned on geofence testing mode' : 'Turned off geofence testing mode', scope.toUpperCase()); toast[v ? 'warning' : 'success'](v ? 'Testing mode on - punches allowed anywhere' : 'Geofence enforced again'); }} /> : <Badge tone="neu"><Lock className="mr-1 inline h-3 w-3" />Locked</Badge>}
        </div>
      </Card>

      {!!uncovered.length && <div className="flex items-start gap-3 rounded-2xl bg-amber-50 p-4 text-[13px] text-amber-900 ring-1 ring-amber-100"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /><div><b>{uncovered.length} employee{uncovered.length > 1 ? 's have' : ' has'} no geofence</b> and can punch in from anywhere: {uncovered.slice(0, 6).map((p) => p.name).join(', ')}{uncovered.length > 6 ? ` and ${uncovered.length - 6} more` : ''}. Assign them to a site.</div></div>}

      {mg && (
        <Card title="What HR can do with geofences" sub="HR manages employees' attendance locations within these rights">
          <div className="grid gap-2 sm:grid-cols-3">{([['hrCanEdit', 'Edit sites', 'Change location, radius and who punches where'], ['hrCanAdd', 'Add or delete sites', 'Open new offices or warehouses'], ['hrCanTesting', 'Testing mode', 'Allow punches from anywhere for testing']] as const).map(([k, t, d]) => (
            <div key={k} className="flex items-start gap-3 rounded-2xl border border-line p-3"><div className="min-w-0 flex-1"><div className="text-[13px] font-semibold text-ink">{t}</div><div className="text-xs text-muted">{d}</div></div><Toggle on={R[k]} onChange={(v) => setRight(k, v)} /></div>))}</div>
        </Card>
      )}

      {mg && section('HR team geofence', 'Where HR staff must be to punch in. Only management can change this.', hr, true, true, true)}
      {section(mg ? 'Employee office sites' : 'Office geofences', mg ? 'Managed by HR day to day. You can change anything here too.' : 'Employees can punch in only inside these circles. Each site can cover everyone, chosen departments or specific people.', emp, false, canEdit, canAdd)}
      {!mg && hr.length > 0 && (
        <section><div className="mb-3"><h2 className="flex items-center gap-2 text-[16px] font-semibold text-ink"><Lock className="h-4 w-4 text-muted" />HR team geofence</h2><p className="text-xs text-muted">Your own team&apos;s punch location is set by management.</p></div>
          <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">{hr.map((s, i) => <SiteCard key={s.id} s={s} i={i} canEdit={false} onEdit={() => {}} />)}</div></section>
      )}
      {modal && <SiteModal open onClose={() => setModal(null)} initial={modal.f} forHR={modal.hr} />}
    </div>
  );
}
