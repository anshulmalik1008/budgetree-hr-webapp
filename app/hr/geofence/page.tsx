'use client';
import { PageHeader } from '@/components/shell';
import { GeofenceManager } from '@/components/engage/geofence';

export default function HRGeofence() {
  return (<div><PageHeader title="Geofence" sub="Set where employees can mark attendance from the app: office location, allowed radius and who punches where." /><GeofenceManager scope="hr" /></div>);
}
