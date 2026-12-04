'use client';
/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Camera, CheckCircle2, XCircle, Loader2, RefreshCw, ShieldCheck, X, Navigation, ImagePlus } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from './ui';
import { ABtn } from './app-ui';
import { useEngage, Punch, notifyHR } from '@/lib/engage';
import { fmtDist, getPosition, todayKey, nowTime, sitesFor, nearest } from '@/lib/geo';
import { useApp } from '@/lib/store';
import { audit } from '@/lib/audit';

type Loc = { lat: number; lng: number; acc: number; dist: number; site: string; radius: number };
const STEPS = ['Location', 'Selfie', 'Confirm'];

/** Full-screen punch flow: GPS geofence check, live selfie from the front camera, then confirmation. */
export function PunchFlow({ empId, name, mode, onClose, onDone }: { empId: string; name: string; mode: 'in' | 'out'; onClose?: () => void; onDone: (p: Punch) => void }) {
  const testing = useEngage((e) => e.geo.anywhere); const allSites = useEngage((e) => e.geoSites);
  const person = useApp((s) => s.people.find((p) => p.id === empId));
  const sites = sitesFor(person, allSites);
  const noSite = sites.length === 0;
  const geo = { name: sites[0]?.name || 'your office', radius: sites[0]?.radius || 0 }; void geo;
  const [step, setStep] = useState(0);
  const [loc, setLoc] = useState<Loc | null>(null);
  const [locErr, setLocErr] = useState<string>('');
  const [busy, setBusy] = useState(true);
  const [photo, setPhoto] = useState('');
  const [camErr, setCamErr] = useState('');
  const video = useRef<HTMLVideoElement | null>(null); const stream = useRef<MediaStream | null>(null); const fileIn = useRef<HTMLInputElement>(null);
  const inside = !!loc && (testing || noSite || loc.dist <= loc.radius);

  const locate = useCallback(async () => {
    setBusy(true); setLocErr(''); setLoc(null);
    try {
      const p = await getPosition();
      const l = { lat: p.coords.latitude, lng: p.coords.longitude, acc: Math.round(p.coords.accuracy) };
      const n = nearest(l, sites); setLoc({ ...l, dist: n ? n.dist : 0, site: n ? n.site.name : 'No office set', radius: n ? n.site.radius : 0 });
    } catch (e: any) {
      setLocErr(e?.code === 1 ? 'Location permission is off. Allow location for Budgetree HR in your phone settings, then try again.' : e?.code === 3 ? 'Could not get a GPS fix in time. Move near a window and try again.' : e?.message === 'unsupported' ? 'This device does not support location.' : 'Location is unavailable. Turn on GPS and try again.');
    } finally { setBusy(false); }
  }, [allSites, person?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { locate(); }, [locate]);

  const stopCam = () => { stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; };
  const startCam = useCallback(async () => {
    setCamErr(''); setPhoto('');
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 720 } }, audio: false });
      stream.current = s; if (video.current) { video.current.srcObject = s; await video.current.play().catch(() => {}); }
    } catch (e: any) {
      setCamErr(e?.name === 'NotAllowedError' ? 'Camera permission is off. Allow camera for Budgetree HR, then try again.' : e?.name === 'NotFoundError' ? 'No camera found on this device.' : 'Camera is not available right now.');
    }
  }, []);
  useEffect(() => { if (step === 1) startCam(); else stopCam(); return () => { if (step === 1) stopCam(); }; }, [step, startCam]);
  useEffect(() => () => stopCam(), []);

  const capture = () => {
    const v = video.current; if (!v || !v.videoWidth) return toast.error('Camera is still starting');
    const c = document.createElement('canvas'); const s = Math.min(v.videoWidth, v.videoHeight); c.width = 360; c.height = 360;
    const ctx = c.getContext('2d')!; ctx.translate(360, 0); ctx.scale(-1, 1);
    ctx.drawImage(v, (v.videoWidth - s) / 2, (v.videoHeight - s) / 2, s, s, 0, 0, 360, 360);
    setPhoto(c.toDataURL('image/jpeg', 0.7)); stopCam();
  };
  const fromFile = (f?: File) => {
    if (!f) return; if (!f.type.startsWith('image/')) return toast.error('Please take a photo');
    const r = new FileReader(); r.onload = () => { const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); const s = Math.min(img.width, img.height); c.width = 360; c.height = 360; c.getContext('2d')!.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 360, 360); setPhoto(c.toDataURL('image/jpeg', 0.7)); setCamErr(''); }; img.src = String(r.result); }; r.readAsDataURL(f);
  };
  const confirm = () => {
    if (!loc || !photo) return;
    const p: Punch = { t: nowTime(), photo, lat: +loc.lat.toFixed(6), lng: +loc.lng.toFixed(6), dist: loc.dist, acc: loc.acc, place: inside ? loc.site : `${fmtDist(loc.dist)} from ${loc.site}` };
    const st = useEngage.getState(); const day = todayKey();
    const mine = st.punches[empId] || {};
    st.set({ punches: { ...st.punches, [empId]: { ...mine, [day]: { ...(mine[day] || {}), [mode]: p } } } });
    audit(mode === 'in' ? 'Punched in' : 'Punched out', `${name} · ${p.t} · ${p.place}`);
    notifyHR({ who: name, text: `${name} punched ${mode}`, sub: `${p.t} · ${p.place} · selfie verified`, photo, kind: 'punch' });
    onDone(p);
  };

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-canvas">
      <div className="flex items-center gap-3 border-b border-line bg-white px-4 py-3">
        <div className="flex-1"><div className="text-[17px] font-bold text-ink">Punch {mode}</div><div className="text-xs text-muted">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</div></div>
        {onClose && <button onClick={() => { stopCam(); onClose(); }} aria-label="Close" className="rounded-xl border border-line p-2 text-muted"><X className="h-4 w-4" /></button>}
      </div>
      <div className="flex gap-2 px-4 pt-4">{STEPS.map((s, i) => (
        <div key={s} className="flex-1"><div className={cn('h-1.5 rounded-full transition-all', i <= step ? 'bg-brand-600' : 'bg-line')} /><div className={cn('mt-1.5 text-[11px] font-semibold', i <= step ? 'text-brand-700' : 'text-muted')}>{i + 1}. {s}</div></div>))}</div>
      <div className="flex-1 overflow-y-auto px-4 pb-6 pt-5">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div key="loc" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} className="space-y-4">
              <div className="rounded-2xl border border-line bg-white p-5 text-center">
                <div className="relative mx-auto flex h-28 w-28 items-center justify-center">
                  {busy && <motion.span className="absolute inset-0 rounded-full bg-brand-500/15" animate={{ scale: [0.6, 1.1], opacity: [0.8, 0] }} transition={{ repeat: Infinity, duration: 1.4 }} />}
                  <span className={cn('flex h-20 w-20 items-center justify-center rounded-full', busy ? 'bg-brand-50 text-brand-700' : locErr ? 'bg-red-50 text-red-600' : inside ? 'bg-brand-600 text-white' : 'bg-red-50 text-red-600')}>
                    {busy ? <Navigation className="h-8 w-8" /> : locErr ? <XCircle className="h-8 w-8" /> : inside ? <CheckCircle2 className="h-9 w-9" /> : <MapPin className="h-8 w-8" />}
                  </span>
                </div>
                <div className="mt-3 text-[16px] font-bold text-ink">{busy ? 'Checking your location…' : locErr ? 'Location needed' : inside ? 'You are at the office' : 'You are outside office premises'}</div>
                <div className="mt-1 text-[13px] text-body">{busy || (!loc && !locErr) ? 'Using GPS to confirm you are inside the office geofence' : locErr || (inside ? `${loc!.site} · ${fmtDist(loc!.dist)} from the office point${testing ? ' (testing mode)' : noSite ? ' (no office set yet)' : ''}` : `You are ${fmtDist(loc!.dist)} away from ${loc!.site}. Attendance can only be marked within ${loc!.radius} m.`)}</div>
                {loc && <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-soft px-3 py-1 text-[11px] text-muted"><MapPin className="h-3 w-3" />{loc.lat.toFixed(5)}, {loc.lng.toFixed(5)} · ±{loc.acc} m</div>}
              </div>
              {!busy && (inside ? <ABtn className="w-full" icon={Camera} onClick={() => setStep(1)}>Continue to selfie</ABtn> : <ABtn kind="light" className="w-full" icon={RefreshCw} onClick={locate}>Check location again</ABtn>)}
              <div className="flex items-start gap-2 rounded-xl bg-soft p-3 text-xs text-body"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />Your location is checked only when you punch in or out, and is shared with HR for attendance.</div>
            </motion.div>
          )}
          {step === 1 && (
            <motion.div key="cam" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} className="space-y-4">
              <div className="relative mx-auto aspect-square w-full max-w-[300px] overflow-hidden rounded-full border-4 border-white bg-[#101915] shadow-pop ring-2 ring-brand-500">
                {photo ? <img src={photo} alt="Your selfie" className="h-full w-full object-cover" /> : <video ref={(el) => { video.current = el; if (el && stream.current && el.srcObject !== stream.current) { el.srcObject = stream.current; el.play().catch(() => {}); } }} autoPlay playsInline muted className="h-full w-full -scale-x-100 object-cover" />}
                {!photo && !camErr && <motion.div className="absolute inset-x-6 h-0.5 bg-brand-400/80 shadow-[0_0_14px_rgba(52,211,153,.9)]" animate={{ top: ['18%', '82%', '18%'] }} transition={{ repeat: Infinity, duration: 2.4, ease: 'easeInOut' }} />}
                {camErr && !photo && <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center text-xs text-white/80"><Camera className="mb-2 h-8 w-8" />{camErr}</div>}
              </div>
              <div className="text-center text-[13px] text-body">{photo ? 'Looks good? Use this photo or retake.' : 'Centre your face in the circle with good light.'}</div>
              {photo ? (
                <div className="grid grid-cols-2 gap-3"><ABtn kind="light" icon={RefreshCw} onClick={startCam}>Retake</ABtn><ABtn icon={CheckCircle2} onClick={() => setStep(2)}>Use photo</ABtn></div>
              ) : camErr ? (
                <div className="grid grid-cols-2 gap-3"><ABtn kind="light" icon={RefreshCw} onClick={startCam}>Try again</ABtn><ABtn icon={ImagePlus} onClick={() => fileIn.current?.click()}>Open camera</ABtn></div>
              ) : <ABtn className="w-full" icon={Camera} onClick={capture}>Capture selfie</ABtn>}
              <input ref={fileIn} type="file" accept="image/*" capture="user" className="hidden" onChange={(ev) => fromFile(ev.target.files?.[0])} />
            </motion.div>
          )}
          {step === 2 && loc && (
            <motion.div key="ok" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <div className="rounded-2xl border border-line bg-white p-5">
                <div className="flex items-center gap-4"><img src={photo} alt="Selfie" className="h-20 w-20 rounded-2xl object-cover ring-2 ring-brand-500" /><div><div className="text-[13px] text-muted">Punch {mode} for</div><div className="text-[17px] font-bold text-ink">{name}</div><div className="font-mono text-2xl font-bold text-brand-700">{nowTime()}</div></div></div>
                <div className="mt-4 space-y-2 text-[13px]">
                  <div className="flex items-center gap-2 text-body"><MapPin className="h-4 w-4 text-brand-600" />{inside ? loc.site : `${fmtDist(loc.dist)} from ${loc.site}`} · ±{loc.acc} m</div>
                  <div className="flex items-center gap-2 text-body"><ShieldCheck className="h-4 w-4 text-brand-600" />Selfie and location will be shared with HR</div>
                </div>
              </div>
              <ABtn className="w-full" icon={CheckCircle2} onClick={confirm}>Confirm punch {mode}</ABtn>
              <button onClick={() => setStep(1)} className="w-full py-2 text-[13px] font-semibold text-muted">Retake selfie</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {busy && <Loader2 className="hidden" />}
    </div>
  );
}
