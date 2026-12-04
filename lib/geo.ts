/** Distance between two coordinates in metres (haversine). */
export function distance(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371000, rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}
export const fmtDist = (m: number) => (m < 1000 ? `${m} m` : `${(m / 1000).toFixed(1)} km`);
export const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const nowTime = () => new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

/** Parses "General 09:30 - 18:30" style shift strings into minutes from midnight. */
export function shiftWindow(shift: string) {
  const m = shift.match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
  if (!m) return { start: 9 * 60, end: 18 * 60 };
  let start = +m[1] * 60 + +m[2], end = +m[3] * 60 + +m[4];
  if (end <= start) end += 24 * 60; // night shift
  return { start, end };
}
export function getPosition(): Promise<GeolocationPosition> {
  return new Promise((res, rej) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return rej(new Error('unsupported'));
    navigator.geolocation.getCurrentPosition(res, rej, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
  });
}

/** An office geofence. HR manages employee sites; management manages sites marked forHR (the HR team's own). */
export type GeoSite = {
  id: string; name: string; address: string; lat: number; lng: number; radius: number; active: boolean;
  forHR: boolean; assign: 'all' | 'depts' | 'people'; depts: string[]; people: string[];
};
type Who = { id: string; dept: string };
/** Sites an employee may punch from. HR staff use HR sites when any exist. */
export function sitesFor(p: Who | undefined, sites: GeoSite[], hrDept = 'People') {
  const live = sites.filter((s) => s.active);
  const match = (s: GeoSite) => s.assign === 'all' || (s.assign === 'depts' && !!p && s.depts.includes(p.dept)) || (s.assign === 'people' && !!p && s.people.includes(p.id));
  if (p && p.dept === hrDept) { const hr = live.filter((s) => s.forHR && match(s)); if (hr.length) return hr; }
  return live.filter((s) => !s.forHR && match(s));
}
/** Nearest allowed site and how far the point is from it. */
export function nearest(loc: { lat: number; lng: number }, sites: GeoSite[]) {
  let best: { site: GeoSite; dist: number } | null = null;
  for (const s of sites) { const d = distance(loc, s); if (!best || d < best.dist) best = { site: s, dist: d }; }
  return best;
}
export const SEED_SITES: GeoSite[] = [
  { id: 'GS-1', name: 'Noida HQ, Sector 62', address: 'A-41, Sector 62, Noida, Uttar Pradesh 201309', lat: 28.6273, lng: 77.3725, radius: 200, active: true, forHR: false, assign: 'all', depts: [], people: [] },
  { id: 'GS-2', name: 'Greater Noida warehouse', address: 'Site 4, Kasna, Greater Noida 201310', lat: 28.4744, lng: 77.5040, radius: 300, active: true, forHR: false, assign: 'depts', depts: ['Operations'], people: [] },
  { id: 'GS-3', name: 'HR office, Noida HQ', address: 'A-41, Sector 62, Noida (2nd floor)', lat: 28.6273, lng: 77.3725, radius: 150, active: true, forHR: true, assign: 'all', depts: [], people: [] },
];
